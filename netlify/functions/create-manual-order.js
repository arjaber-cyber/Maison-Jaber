// netlify/functions/create-manual-order.js
//
// Admin-only (Dec 2026): add an order by hand from the dashboard, for customers
// who order on WhatsApp (or Instagram DM, a phone call, in person...).
//
// POST (x-admin-password) {
//   customer: { fullName, phone, email, country, city, address, unitNumber },
//   books:    [{ slug, childName, childAge, ageEdition, gender, bookLanguage, dedication, photoPaths, photoLater }],
//   totalAed, paymentStatus: 'pending'|'paid'|'waived', paymentMethod, orderType, channel, adminNotes,
//   emailCustomer: true|false
// } -> { order }
//
// The order lands in the normal pipeline at "Received", with its private
// tracking_token (database default), so the existing tracking link, invoice
// and "add photo" link all work for it. Never sends WhatsApp messages to the
// customer. "pending" payment is NOT one of the statuses owner-alerts chases.
// Env: ADMIN_PASSWORD, SUPABASE_SERVICE_ROLE_KEY (+ email env if emailing).

const { isAdminRequest } = require('./_admin-check');
const { SUPABASE_URL, SUPABASE_KEY } = require('./_pricing');
const { normBookLang } = require('./_bookLangs');
const { sendEmail } = require('./_email');
const { orderConfirmed } = require('./_templates');

const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
const H = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' };
const clip = (v, n) => { const s = v == null ? '' : String(v).trim().slice(0, n); return s || null; };

const COUNTRIES = ['UAE', 'Saudi', 'Qatar', 'Kuwait', 'Bahrain', 'Oman'];
const PAY_STATUS = ['pending', 'paid', 'waived'];
const PAY_METHOD = ['ziina_link', 'bank_transfer', 'cash', 'tabby', 'tamara', 'other', 'free'];
const ORDER_TYPES = ['sale', 'gift', 'influencer', 'replacement', 'test'];
const CHANNELS = ['WhatsApp', 'Instagram DM', 'TikTok DM', 'Phone call', 'In person', 'Other'];
const AGE_BANDS = ['2-4', '4-6', '6-8'];
const okPath = p => typeof p === 'string' && /^\d{4}-\d{2}-\d{2}\/[a-f0-9]{32}\.(jpg|png|webp)$/.test(p);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!(await isAdminRequest(event))) return json(401, { error: 'Not authorized.' });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return json(503, { error: 'SUPABASE_SERVICE_ROLE_KEY is not set in Netlify.' });

  let b;
  try { b = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
  const c = b.customer || {};

  // --- Customer ---
  const digits = String(c.phone || '').replace(/\D/g, '').replace(/^00/, '');
  if (!/^[1-9]\d{7,14}$/.test(digits)) return json(400, { error: 'Enter the customer’s WhatsApp / phone number with country code (e.g. +971 50 123 4567).' });
  const email = clip(c.email, 160);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { error: 'That email address doesn’t look right.' });
  const country = COUNTRIES.includes(c.country) ? c.country : 'UAE';
  const unit = clip(c.unitNumber, 40);
  const picked = clip(c.address, 400);
  const address = unit && picked ? `${unit}, ${picked}` : (picked || unit);

  // --- Books ---
  const raw = Array.isArray(b.books) ? b.books.slice(0, 10) : [];
  if (!raw.length) return json(400, { error: 'Add at least one book.' });
  let catalogue = [];
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/stories?select=slug,title,title_ar,active,custom_story`, { headers: H });
    catalogue = r.ok ? await r.json() : [];
  } catch {}
  const bySlug = Object.fromEntries(catalogue.map(s => [s.slug, s]));
  const items = [];
  for (const [n, i] of raw.entries()) {
    const st = bySlug[String(i.slug || '')];
    if (!st) return json(400, { error: `Book ${n + 1}: pick a story from the list.` });
    const childName = clip(i.childName, 60);
    if (!childName) return json(400, { error: `Book ${n + 1}: enter the child’s name.` });
    const paths = (Array.isArray(i.photoPaths) ? i.photoPaths : []).filter(okPath).slice(0, 3);
    const lang = normBookLang(i.bookLanguage);
    items.push({
      story: st.title, slug: st.slug, childName, childNameTyped: childName,
      childAge: clip(i.childAge, 3), ageEdition: AGE_BANDS.includes(i.ageEdition) ? i.ageEdition : '',
      gender: ['boy', 'girl'].includes(i.gender) ? i.gender : '',
      dedication: String(i.dedication || '').trim().slice(0, 600),
      bookLanguage: lang, siteLang: lang === 'ar' ? 'ar' : 'en',
      photoPaths: paths, photoConsent: paths.length > 0, photoConsentAt: paths.length ? new Date().toISOString() : null,
      // No photo yet: the customer can add it later from their private add-photo link.
      photoLater: !paths.length && i.photoLater !== false,
      storyBrief: st.custom_story ? clip(i.storyBrief, 2000) : null,
      storyStyle: st.custom_story ? (i.storyStyle === 'cartoon3d' ? 'cartoon3d' : 'real') : null, // Customised Story look (3 Dec 2026)
      source: 'manual',
    });
  }

  // --- Money & type ---
  const orderType = ORDER_TYPES.includes(b.orderType) ? b.orderType : 'sale';
  let paymentStatus = PAY_STATUS.includes(b.paymentStatus) ? b.paymentStatus : 'pending';
  let total = Number(b.totalAed);
  if (orderType !== 'sale') { paymentStatus = 'waived'; total = 0; }
  if (paymentStatus === 'waived') total = 0;
  if (!Number.isFinite(total) || total < 0 || total > 20000) return json(400, { error: 'Enter the order total in AED.' });
  total = Math.round(total * 100) / 100;
  if (orderType === 'sale' && paymentStatus !== 'waived' && total === 0) return json(400, { error: 'A sale needs a total. For a free book, set the order type to Gift or Influencer.' });
  const paymentMethod = paymentStatus === 'waived' ? 'free' : (PAY_METHOD.includes(b.paymentMethod) ? b.paymentMethod : 'other');
  const listValue = Number(b.listValueAed);
  const channel = CHANNELS.includes(b.channel) ? b.channel : 'WhatsApp';

  const now = new Date().toISOString();
  const orderNumber = `HK-${Date.now().toString().slice(-8)}`;
  const stamp = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
  const note = clip(b.adminNotes, 3000);

  const row = {
    order_number: orderNumber,
    full_name: clip(c.fullName, 120), email: email ? email.toLowerCase() : null, phone: '+' + digits,
    address, city: clip(c.city, 80), country, unit_number: unit,
    payment_method: paymentMethod, payment_status: paymentStatus,
    amount: total, currency: 'AED', charged_aed: total,
    list_value_aed: Number.isFinite(listValue) && listValue > 0 ? Math.round(listValue * 100) / 100 : null,
    order_type: orderType, order_type_note: `Manual order (${channel})`,
    order_status: 'received', stage_history: [{ stage: 'received', at: now }],
    items: JSON.stringify(items), is_gift: false, marketing_opt_in: false,
    attribution: { source: channel, detail: 'Added by hand in the dashboard', manual: true },
    admin_notes: `[${stamp}] Added by hand from ${channel}${note ? '\n' + note : ''}`,
    created_at: now, status_updated_at: now,
  };

  const save = await fetch(`${SUPABASE_URL}/rest/v1/orders`, { method: 'POST', headers: { ...H, Prefer: 'return=representation' }, body: JSON.stringify(row) });
  if (!save.ok) {
    const txt = await save.text().catch(() => '');
    console.error('manual order save failed', save.status, txt.slice(0, 300));
    return json(500, { error: 'Could not save the order. ' + ((txt.match(/"message":"([^"]+)"/) || [])[1] || '') });
  }
  const [saved] = await save.json();

  // Optional order-confirmation email (same email the website sends), only when asked and paid/free.
  let emailed = false;
  if (b.emailCustomer === true && saved.email && ['paid', 'waived'].includes(saved.payment_status)) {
    try {
      const arTitles = Object.fromEntries(catalogue.filter(x => x.slug && x.title_ar).map(x => [x.slug, x.title_ar]));
      const m = orderConfirmed(saved, arTitles, null);
      const r = await sendEmail({ to: saved.email, subject: m.subject, html: m.html });
      emailed = !!(r && r.sent !== false);
    } catch (e) { console.error('manual order email failed', e); }
  }

  const { items: _i, ...order } = saved;
  return json(200, { order: { ...order, items: saved.items }, emailed });
};
