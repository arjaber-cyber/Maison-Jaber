// netlify/functions/openai-capi-check.js
//
// Admin-only ChatGPT Ads check (Dec 2026). Needs the x-admin-password header (same as the dashboard).
//
// GET  -> configuration status (no secrets): Pixel ID set (masked), API key set (yes/no), live or dry run,
//         browser Pixel ID in /analytics.js matches the server's, log table present, last 25 log rows.
// POST { action: 'validate' }
//      -> sends validate_only = true requests (OpenAI checks them and SAVES NOTHING, whatever
//         OPENAI_CAPI_LIVE says): the order_created payload of up to 5 recent real paid orders, and one
//         lead_created (enquiry) and one custom newsletter_signup payload with fixed check ids. Nothing is
//         recorded as a conversion.

const { isAdminRequest } = require('./_admin-check');
const O = require('./_openai');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const H = () => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` });
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body, null, 2) });
const mask = v => (v ? String(v).slice(0, 4) + '…' + String(v).slice(-3) : null);

async function browserPixelId() {
  try {
    const r = await fetch(`${process.env.SITE_URL || 'https://maison-jaber.com'}/analytics.js`, { headers: { 'Cache-Control': 'no-cache' } });
    const m = (await r.text()).match(/OPENAI_PIXEL_ID:\s*'([^']*)'/);
    return m ? m[1] : null;
  } catch { return null; }
}

async function status() {
  const out = {
    pixel_id: mask(O.pixelId()), api_key_set: Boolean(process.env.OPENAI_CAPI_KEY), enabled: O.enabled(),
    mode: O.isLive() ? 'LIVE (events are saved)' : 'DRY RUN (validate_only, nothing saved)',
  };
  const b = await browserPixelId();
  out.browser_pixel_id = mask(b) || '(empty: browser Pixel off)';
  out.browser_matches_server = Boolean(b && b === O.pixelId());
  if (SUPABASE_KEY) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/openai_capi_events?select=event_type,event_id,status,validate_only,attempts,http_status,last_error,amount_minor,currency,has_oppref,lead_kind,event_ts,sent_at&order=updated_at.desc&limit=25`, { headers: H() });
    out.log_table = r.ok ? 'present' : `missing (run supabase/2026-12-openai-capi.sql) [${r.status}]`;
    if (r.ok) out.recent = await r.json();
  }
  return out;
}

async function validate() {
  if (!O.enabled()) return { error: 'Set OPENAI_PIXEL_ID and OPENAI_CAPI_KEY first.' };
  const results = [];
  // Real recent paid sales (last 30 days), checked with today's timestamp because the API only accepts 7 days.
  if (SUPABASE_KEY) {
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const cols = 'order_number,payment_status,order_type,payment_method,amount,currency,charged_aed,items,email,phone,country,attribution,paid_at';
    const r = await fetch(`${SUPABASE_URL}/rest/v1/orders?payment_status=eq.paid&order_type=eq.sale&paid_at=gte.${encodeURIComponent(since)}&select=${cols}&order=paid_at.desc&limit=30`, { headers: H() });
    const rows = r.ok ? await r.json() : [];
    // Check payloads even without marketing consent (validate_only saves nothing); flag which ones would really be sent.
    for (const o of rows.filter(x => Number(x.amount) > 0).slice(0, 5)) {
      const el = O.orderEligible(o);
      const ev = O.orderCreatedEvent(Object.assign({}, o, { attribution: el.ok ? o.attribution : null }), { timestampMs: Date.now() });
      if (!ev) { results.push({ event: 'order_created', id: o.order_number, ok: false, error: 'bad_money' }); continue; }
      const res = await O.post([ev], { validateOnly: true });
      results.push({ event: 'order_created', id: ev.id, amount_minor: ev.data.amount, currency: ev.data.currency, items: ev.data.contents.length, has_oppref: Boolean(ev.oppref), has_user: Boolean(ev.user), would_send: el.ok ? 'yes' : 'no (' + el.why + ')', ok: res.ok, http: res.status, error: res.error, response: res.response });
    }
  }
  const lead = O.leadCreatedEvent({ id: 'lead_ct_validation-check-0001', sourcePath: '/hikaya/contact.html', oai: { marketing: true } });
  const lr = await O.post([lead], { validateOnly: true });
  results.push({ event: 'lead_created', id: lead.id, note: 'fixed check id, validate_only', ok: lr.ok, http: lr.status, error: lr.error, response: lr.response });
  const nl = O.customerEvent({ kind: 'newsletter', id: 'nl_validation-check-0001', sourcePath: '/hikaya/', oai: { marketing: true } });
  const nr = await O.post([nl], { validateOnly: true });
  results.push({ event: 'custom:newsletter_signup', id: nl.id, note: 'fixed check id, validate_only', ok: nr.ok, http: nr.status, error: nr.error, response: nr.response });
  return { validate_only: true, saved_by_openai: false, results };
}

exports.handler = async (event) => {
  if (!(await isAdminRequest(event))) return json(401, { error: 'Not authorized.' });
  try {
    if (event.httpMethod === 'GET') return json(200, await status());
    if (event.httpMethod === 'POST') {
      let b = {}; try { b = JSON.parse(event.body || '{}'); } catch {}
      if (b.action === 'validate') return json(200, await validate());
      return json(400, { error: 'Unknown action.' });
    }
    return json(405, { error: 'Method not allowed' });
  } catch (e) {
    return json(500, { error: 'check_failed', detail: String(e && e.message).slice(0, 200) });
  }
};
