// netlify/functions/contact-submit.js
//
// Handles the Contact Us form: emails the message to the business owner
// and sends the visitor a short confirmation. Degrades gracefully if
// RESEND_API_KEY isn't set yet (see _email.js) -- the visitor still sees
// a friendly confirmation, and the message just isn't emailed anywhere
// until that's configured.

const { sendEmail, emailShell, OWNER_INBOX } = require('./_email');
const { contactReceived } = require('./_templates');
const { overLimit } = require('./_rateLimit');
const { notify, dubaiDay } = require('./_ownerNotify');
const { sendCustomerEvent, cleanClientLeadId, cleanOaiContext } = require('./_openai');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4emxhcmxwb2N0cG5ubnZ6Y2VkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NTIwODUsImV4cCI6MjEwNDAyODA4NX0.NURv-OB9GIU23fsMAlsMFD59oxuKqc1hDHNuoUHQ21E';
// Server-side key (set SUPABASE_SERVICE_ROLE_KEY in Netlify env). The tables are locked with RLS,
// so the public anon key alone can only read public storefront data.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  // Public form that sends emails: at most 5 messages an hour per connection (Dec 2026).
  if (await overLimit('contact_form', event, 5, 60)) {
    return { statusCode: 429, body: JSON.stringify({ error: 'Too many messages. Please try again later, or message us on WhatsApp.' }) };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request.' }) };
  }

  const { name, email, orderNumber, message } = payload;
  const lang = payload.lang === 'ar' ? 'ar' : 'en';
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!name || !emailRe.test(email || '') || !message || message.trim().length < 5) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Please fill in your name, a valid email, and a message.' }) };
  }

  const ownerEmail = OWNER_INBOX; // info@maison-jaber.com unless CONTACT_INBOX_EMAIL overrides it

  // Log it in Supabase regardless of whether email sending is configured,
  // so nothing is lost if RESEND_API_KEY isn't set yet.
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/contact_messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      body: JSON.stringify({ name, email, order_number: orderNumber || null, message, created_at: new Date().toISOString() }),
    });
  } catch (err) {
    console.warn('contact_messages insert failed (table may not exist yet):', err);
  }

  // Owner WhatsApp, at most once per sender per day (Dec 2026).
  await notify(`contact:${String(email).toLowerCase().slice(0, 120)}:${dubaiDay()}`, 'contact_message', '✉️ NEW CONTACT MESSAGE', [
    `${String(name).slice(0, 80)} · ${email}${orderNumber ? ' · Order ' + String(orderNumber).slice(0, 30) : ''}${lang === 'ar' ? ' · Arabic' : ''}`,
    `"${String(message).trim().slice(0, 240)}${String(message).trim().length > 240 ? '…' : ''}"`,
    'Full message in your info@ inbox; reply there',
  ]);

  if (ownerEmail) {
    await sendEmail({
      to: ownerEmail,
      replyTo: email, // hit Reply in Zoho and it goes straight to the customer
      subject: `New contact message from ${String(name).slice(0, 80)}${orderNumber ? ' (Order ' + String(orderNumber).slice(0, 30) + ')' : ''}${lang === 'ar' ? ' · Arabic' : ''}`,
      html: emailShell(`
        <h2 style="font-family:Georgia,serif; font-size:20px; margin:0 0 12px;">New message from your site</h2>
        <p style="font-size:14px; color:#5b4a3d;"><strong>From:</strong> ${esc(name)} (${esc(email)})</p>
        ${orderNumber ? `<p style="font-size:14px; color:#5b4a3d;"><strong>Order:</strong> ${esc(orderNumber)}</p>` : ''}
        <div style="background:#F3E8D8; border-radius:10px; padding:14px 16px; margin:14px 0; font-size:14px; white-space:pre-wrap;">${esc(message)}</div>
      `)
    });
  }

  const reply = contactReceived({ name, message, orderNumber, lang });
  await sendEmail({ to: email, subject: reply.subject, html: reply.html });

  // ChatGPT Ads (Dec 2026): a submitted enquiry is a lead_created conversion, only with marketing consent.
  // The id comes from the browser (one per message, reused if the same message is resent), so the Pixel's
  // lead_created with the same id is counted once. Only the hashed email goes; never the name or message.
  const oai = cleanOaiContext(payload.oai);
  const leadId = cleanClientLeadId(payload.oai && payload.oai.lead_id, 'ct');
  let oaiLeadId = null;
  if (oai.marketing && leadId) {
    await sendCustomerEvent({ id: leadId, kind: 'contact', sourcePath: '/hikaya/contact.html', email, oai, event });
    oaiLeadId = leadId;
  }

  return { statusCode: 200, body: JSON.stringify(oaiLeadId ? { success: true, oai_lead_id: oaiLeadId } : { success: true }) };
};
