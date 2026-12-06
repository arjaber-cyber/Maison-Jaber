// netlify/functions/cover-preview-email.js
//
// "Email me {name}'s cover" under a finished free cover preview (Dec 2026).
// Since the preview stopped needing a sign-in (Nov 2026), no cover try left an email behind, so warm
// parents who left could not be reached. This gives them a reason to leave one: the cover, by email.
//
//   POST { request_id, guest_token?, email, opt_in, lang, story_title, amount }
//        (signed-in customers send their Supabase JWT as Authorization instead of guest_token)
//   -> { sent:true }
//
// Rules:
//  - Only the person who made the preview can ask for it: the row must belong to the same guest token
//    (same hash as cover-preview-live) or the same signed-in user.
//  - One address per preview: once an email is on the row, a different address is refused, so the
//    form can't be used to send covers to strangers. The same address can ask again (lost email).
//  - The watermarked preview is attached; the child's original photo is never sent.
//  - Offers only with the parent's own tick (opt_in): the address joins newsletter_subscribers
//    (source cover_preview) and the email shows the first-order code (never for the Completely
//    Customised Story, which takes no codes).
//  - The owner gets a WhatsApp note with the email, story and age (never the photo), so he can follow up.

const crypto = require('crypto');
const R = require('./_recovery');
const { sendEmail, SITE_URL } = require('./_email');
const { coverPreview } = require('./_templates');
const { sendOwnerAlert } = require('./_whatsapp');

const BUCKET = 'cover-previews';
const GUEST_RE = /^[A-Za-z0-9-]{32,64}$/;
const RID_RE = /^[A-Za-z0-9_-]{8,80}$/;
const NO_CODE = ['completely-customised-story'];
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }, body: JSON.stringify(body) });
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

function guestId(token) {
  const h = crypto.createHash('sha256').update('cp-guest|' + token).digest('hex').slice(0, 32);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

async function signedInUser(event) {
  const jwt = String((event.headers && (event.headers.authorization || event.headers.Authorization)) || '').replace(/^Bearer\s+/i, '');
  if (!jwt || jwt.split('.').length !== 3) return null;
  try {
    const r = await fetch(`${R.SUPABASE_URL}/auth/v1/user`, { headers: { apikey: R.SERVICE_KEY, Authorization: `Bearer ${jwt}` } });
    if (!r.ok) return null;
    const u = await r.json();
    return u && u.id && !u.is_anonymous ? u : null;
  } catch (_) { return null; }
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!R.SERVICE_KEY) { console.error('cover-preview-email: SUPABASE_SERVICE_ROLE_KEY missing'); return json(503, { error: 'unavailable' }); }
  let p;
  try { p = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'bad_request' }); }

  const email = R.normEmail(p.email);
  if (!R.validEmail(email)) return json(400, { error: 'email' });
  const rid = String(p.request_id || '');
  if (!RID_RE.test(rid)) return json(400, { error: 'bad_request' });
  const lang = p.lang === 'ar' ? 'ar' : 'en';
  const optIn = p.opt_in === true;

  // Who is asking: a guest (token kept on their device) or a signed-in customer.
  const owners = [];
  const g = String(p.guest_token || '');
  if (GUEST_RE.test(g)) owners.push(guestId(g));
  const u = await signedInUser(event);
  if (u) owners.push(u.id);
  if (!owners.length) return json(403, { error: 'not_yours' });

  try {
    const q = `cover_previews?request_id=eq.${encodeURIComponent(rid)}&user_id=in.(${owners.map(encodeURIComponent).join(',')})&select=id,email,status,preview_path,story_slug,child_name,child_age,child_gender,lang&limit=1`;
    const r = await R.sb(q);
    const row = r.ok ? (await r.json())[0] : null;
    if (!row) return json(404, { error: 'not_found' });
    if (row.status !== 'ok' || !row.preview_path) return json(409, { error: 'not_ready' });
    if (row.email && R.normEmail(row.email) !== email) return json(409, { error: 'other_email' });

    // The watermarked preview, attached (preview files are deleted after 2 days, so no link to it).
    const img = await fetch(`${R.SUPABASE_URL}/storage/v1/object/${BUCKET}/${row.preview_path.split('/').map(encodeURIComponent).join('/')}`,
      { headers: { apikey: R.SERVICE_KEY, Authorization: `Bearer ${R.SERVICE_KEY}` } });
    if (!img.ok) { console.error('cover-preview-email: preview download failed', img.status); return json(410, { error: 'gone' }); }
    const content = Buffer.from(await img.arrayBuffer()).toString('base64');

    if (!row.email) await R.sb(`cover_previews?id=eq.${row.id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ email }) });

    const slug = String(row.story_slug || '');
    const showCode = optIn && !NO_CODE.includes(slug);
    const amount = /^[A-Z]{3} \d{1,4}(\.\d{1,2})?$/.test(String(p.amount || '')) ? String(p.amount) : 'AED 20';
    const qs = new URLSearchParams();
    if (slug) qs.set('story', slug);
    if (lang === 'ar') qs.set('lang', 'ar');
    const url = `${SITE_URL}personalize.html${qs.toString() ? '?' + qs.toString() : ''}`;
    const mail = coverPreview({ lang, childName: str(row.child_name, 60), storyTitle: str(p.story_title, 120), url, code: showCode ? 'FIRSTORDER' : '', amount });
    const safeName = (str(row.child_name, 40).replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'hikaya').replace(/\s+/g, '-');
    const sent = await sendEmail({ to: email, subject: mail.subject, html: mail.html, attachments: [{ filename: `${safeName}-hikaya-cover.jpg`, content }] });
    if (!sent || !sent.sent) { console.error('cover-preview-email: email failed', sent && sent.reason); return json(502, { error: 'email_send' }); }

    if (optIn) {
      try {
        const chk = await R.sb(`newsletter_subscribers?email=eq.${encodeURIComponent(email)}&select=email`);
        const isNew = chk.ok ? (await chk.json()).length === 0 : true;
        if (isNew) await R.sb('newsletter_subscribers?on_conflict=email', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ email, lang, subscribed_at: new Date().toISOString(), source: 'cover_preview' }) });
      } catch (e) { console.warn('cover-preview-email: opt-in save failed', e.message); }
    }

    try {
      await sendOwnerAlert('A cover-preview parent left their email',
        `${email} · ${slug || 'story unknown'}${row.child_age ? ' · age ' + row.child_age : ''}${row.child_gender ? ' · ' + row.child_gender : ''} · ${lang === 'ar' ? 'Arabic' : 'English'} · offers: ${optIn ? 'yes' : 'no'}. Not ordered yet.`);
    } catch (_) { /* never blocks the email */ }

    return json(200, { sent: true });
  } catch (err) {
    console.error('cover-preview-email:', err.message);
    return json(500, { error: 'server' });
  }
};
