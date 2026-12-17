// netlify/functions/_openai.js
//
// OpenAI (ChatGPT Ads) Conversions API, Dec 2026.
// Docs: https://developers.openai.com/ads/conversions-api
//       https://developers.openai.com/ads/supported-events
//
// Server-side half of the ChatGPT Ads measurement. The browser Measurement Pixel (analytics.js) sends the
// same events with the same event id, so OpenAI keeps one per (Pixel ID, event name, id).
//
// What goes from here:
//   order_created  once per CONFIRMED PAID sale, from sendConfirmation() in _ziina.js (Ziina, Tabby and
//                  Tamara all end there, and only the caller that flipped the order to 'paid' runs it).
//                  id = the order number (same as the browser's event_id).
//   lead_created   a contact-form ENQUIRY (the only event sent as a lead).
//   custom newsletter_signup
//                  a NEW newsletter / welcome-offer subscriber. Deliberately a custom event, never lead_created or
//                  order_created, so subscriptions can't be counted as purchases or sales enquiries.
// The three stay apart in OpenAI (event names) and in our log (event_type: order_created / lead_created /
// newsletter_signup).
// Customer matching data (hashed email / phone, IP, browser, obref) is attached only to events from a visitor who
// accepted Marketing cookies; without that consent no event is sent at all.
//
// Never sent: test / sandbox / gift / influencer / free-code / complimentary / manual orders, unpaid or
// failed orders, or anything from a visitor who did not accept marketing cookies.
// Never included: children's names, photos, story text, dedications, addresses, card details, the
// customer's name. Email and phone go only as SHA-256 hashes (as the docs require).
//
// Environment (Netlify > Site configuration > Environment variables, Functions scope):
//   OPENAI_PIXEL_ID     the Pixel ID from ChatGPT Ads Manager > Conversions (same value as
//                       OPENAI_PIXEL_ID in /analytics.js, which the browser uses)
//   OPENAI_CAPI_KEY     the dedicated Conversions API key. Server only: never in any page or script.
//   OPENAI_CAPI_LIVE=1  send for real. Anything else = validate_only dry run (OpenAI checks each payload
//                       and saves nothing). Leave unset until the check endpoint and test orders pass.
//
// Never throws, never blocks an order or an email.

const crypto = require('crypto');

const ENDPOINT = 'https://bzr.openai.com/v1/events';
const SITE = process.env.SITE_URL || 'https://maison-jaber.com';
const INTEGRATION_SOURCE = 'hikaya-netlify';
const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const LEDGER = 'openai_capi_events';
const TIMEOUT_MS = 3500;

// ISO 4217 minor units for every currency the shop sells in (GCC).
const MINOR_UNITS = { AED: 2, SAR: 2, QAR: 2, KWD: 3, BHD: 3, OMR: 3, USD: 2, EUR: 2 };
const COUNTRY = { UAE: 'ae', Saudi: 'sa', Qatar: 'qa', Kuwait: 'kw', Bahrain: 'bh', Oman: 'om' };

const pixelId = () => String(process.env.OPENAI_PIXEL_ID || '').trim();
const apiKey = () => String(process.env.OPENAI_CAPI_KEY || '').trim();
const enabled = () => Boolean(pixelId() && apiKey());
const isLive = () => process.env.OPENAI_CAPI_LIVE === '1';

/* ---------- money ---------- */

// 169 AED -> 16900; 14.25 KWD -> 14250; 17.75 OMR -> 17750. Exact decimal handling (no float drift).
function toMinor(value, currency) {
  const cur = String(currency || '').toUpperCase();
  const digits = MINOR_UNITS[cur];
  const n = Number(value);
  if (digits == null || !Number.isFinite(n) || n < 0) return null;
  const [whole, frac = ''] = n.toFixed(digits).split('.');
  return parseInt(whole + frac.padEnd(digits, '0'), 10);
}

/* ---------- user data (hashed exactly as the docs describe) ---------- */

const sha = v => crypto.createHash('sha256').update(String(v), 'utf8').digest('hex');
function hashEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? sha(e) : null;
}
// Keep the country code; strip spaces, (), ., -; drop a leading + and leading zeros; 8-15 digits.
function hashPhone(phone) {
  let p = String(phone || '').replace(/[\s().-]/g, '').replace(/^\+/, '').replace(/^0+/, '');
  if (!/^\d{8,15}$/.test(p)) return null;
  return sha(p);
}

// oppref is passed through unmodified. Only refuse values that cannot be a URL token.
const OPPREF_RE = /^[\x21-\x7e]{1,1024}$/;
const OBREF_RE = /^[\x21-\x7e]{1,256}$/;
const cleanOppref = v => (typeof v === 'string' && OPPREF_RE.test(v) ? v : null);
const cleanObref = v => (typeof v === 'string' && OBREF_RE.test(v) ? v : null);
const clip = (v, n) => (v == null || v === '' ? null : String(v).slice(0, n));

// The OpenAI part of an order's saved attribution (see _attribution.js): only present with marketing consent.
function oaiFromAttribution(a) {
  if (!a || a.marketing !== true || !a.oai) return null;
  return a.oai;
}

function userBlock({ email, phone, country, oai, ip, ua }) {
  const u = {};
  const em = hashEmail(email); if (em) u.emails_sha256 = [em];
  const ph = hashPhone(phone); if (ph) u.phone_numbers_sha256 = [ph];
  if (COUNTRY[country]) u.countries = [COUNTRY[country]];
  const ob = cleanObref(oai && oai.obref); if (ob) u.obref = ob;
  const ipv = clip(ip || (oai && oai.ip), 64); if (ipv && /^[0-9a-fA-F:.]{3,64}$/.test(ipv)) u.ip_address = ipv;
  const uav = clip(ua || (oai && oai.ua), 400); if (uav) u.user_agent = uav;
  return Object.keys(u).length ? u : undefined;
}

/* ---------- events ---------- */

function parseItems(raw) {
  try { const v = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(v) ? v : []; } catch { return []; }
}

// Same rule as _gaSummary.js / _meta.js: a real paid sale only.
function orderEligible(order) {
  if (!order) return { ok: false, why: 'no_order' };
  if (order.payment_status !== 'paid') return { ok: false, why: 'not_paid' };
  if ((order.order_type || 'sale') !== 'sale') return { ok: false, why: 'not_sale' };
  if (order.payment_method === 'free' || order.payment_method === 'whatsapp' || order.payment_method === 'manual') return { ok: false, why: 'not_online_payment' };
  if (!(Number(order.amount) > 0) || !(Number(order.charged_aed) > 0)) return { ok: false, why: 'zero_value' };
  if (!/^HK-\d{6,12}$/.test(String(order.order_number || ''))) return { ok: false, why: 'bad_order_number' };
  if (!order.attribution || order.attribution.marketing !== true) return { ok: false, why: 'no_marketing_consent' };
  return { ok: true };
}

// The value and currency the customer ordered in (the same figures the browser purchase uses, from
// _gaSummary.js: order.amount in order.currency). The gateway settles the AED equivalent (charged_aed).
function orderMoney(order) {
  const currency = String(order.currency || 'AED').toUpperCase();
  const amount = toMinor(order.amount, currency);
  return amount == null ? null : { amount, currency };
}

function orderCreatedEvent(order, opts = {}) {
  const money = orderMoney(order);
  if (!money) return null;
  const items = parseItems(order.items);
  const n = items.length || 1;
  // Each book's share of the paid total, in minor units; the remainder (delivery, rounding) stays on the event amount.
  const each = Math.floor(money.amount / n);
  const contents = items.slice(0, 50).map(i => {
    const c = { id: clip(i.slug || 'story', 100), name: clip(i.story || i.slug || 'Personalised storybook', 100), content_type: 'product', quantity: 1, amount: each, currency: money.currency };
    // Book language only. Never the child's name, age, photo, dedication or story text.
    if (i.bookLanguage && /^[a-z]{2}$/.test(i.bookLanguage)) c.variant_dict = { book_language: i.bookLanguage };
    return c;
  });
  const oai = oaiFromAttribution(order.attribution) || {};
  const paidAt = Date.parse(order.paid_at || '') || null;
  const ts = Number.isFinite(opts.timestampMs) ? opts.timestampMs : Math.min(Date.now(), paidAt || Date.now());
  const ev = {
    id: String(order.order_number),
    type: 'order_created',
    timestamp_ms: ts,
    action_source: 'web',
    source_url: `${SITE}/hikaya/checkout.html`,
    data: { type: 'contents', amount: money.amount, currency: money.currency, contents },
  };
  const opp = cleanOppref(oai.oppref);
  if (opp) ev.oppref = opp;
  // Customer matching data only with Marketing consent. (The admin check validates payloads of orders without
  // consent too: those carry no email, phone, IP, browser or oppref at all.)
  const consented = Boolean(order.attribution && order.attribution.marketing === true);
  const meta = (consented && order.attribution.meta) || {};
  const user = consented ? userBlock({ email: order.email, phone: order.phone, country: order.country, oai, ip: oai.ip || meta.ip, ua: oai.ua || meta.ua }) : null;
  if (user) ev.user = user;
  return ev;
}

// Enquiries vs newsletter sign-ups: which OpenAI event each one becomes.
const CUSTOMER_EVENTS = {
  contact:       { logType: 'lead_created',      idPrefix: 'lead_ct_', event: () => ({ type: 'lead_created', data: { type: 'customer_action' } }) },
  newsletter:    { logType: 'newsletter_signup', idPrefix: 'nl_',      event: () => ({ type: 'custom', custom_event_name: 'newsletter_signup', data: { type: 'custom' } }) },
  welcome_popup: { logType: 'newsletter_signup', idPrefix: 'nl_',      event: () => ({ type: 'custom', custom_event_name: 'newsletter_signup', data: { type: 'custom' } }) },
};

function customerEvent({ kind, id, sourcePath, email, phone, oai, ip, ua, timestampMs }) {
  const def = CUSTOMER_EVENTS[kind];
  if (!def) return null;
  const e = def.event();
  const ev = {
    id: String(id),
    type: e.type,
    timestamp_ms: Number.isFinite(timestampMs) ? timestampMs : Date.now(),
    action_source: 'web',
    source_url: `${SITE}${sourcePath || '/hikaya/'}`,
    data: e.data,
  };
  if (e.custom_event_name) ev.custom_event_name = e.custom_event_name;
  // Matching data only with Marketing consent (the caller already refuses to send without it: belt and braces).
  if (oai && oai.marketing === true) {
    const opp = cleanOppref(oai.oppref);
    if (opp) ev.oppref = opp;
    const user = userBlock({ email, phone, oai, ip, ua });
    if (user) ev.user = user;
  }
  return ev;
}
const leadCreatedEvent = (args) => customerEvent(Object.assign({ kind: 'contact' }, args));

/* ---------- transport ---------- */

// Posts one batch. Returns { ok, status, error, validateOnly }. With retry, tries once more on network / 5xx / 429
// with the SAME event ids (OpenAI keeps the first and ignores the repeat). The checkout path doesn't retry inline
// (a customer is waiting); the hourly sweep (openai-capi-sweep.js) retries failed orders instead.
async function post(events, { validateOnly, retry = false } = {}) {
  const vo = validateOnly == null ? !isLive() : !!validateOnly;
  if (!enabled()) return { ok: false, status: 0, error: 'not_configured', validateOnly: vo };
  const body = JSON.stringify({ validate_only: vo, integration_source: INTEGRATION_SOURCE, events });
  let last = { ok: false, status: 0, error: 'not_sent', validateOnly: vo };
  for (let attempt = 1; attempt <= (retry ? 2 : 1); attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(`${ENDPOINT}?pid=${encodeURIComponent(pixelId())}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey()}`, 'Content-Type': 'application/json' },
        body, signal: ctrl.signal,
      });
      const text = await r.text().catch(() => '');
      if (r.ok) return { ok: true, status: r.status, error: null, validateOnly: vo, response: safeSnippet(text) };
      last = { ok: false, status: r.status, error: errCode(r.status, text), validateOnly: vo, response: safeSnippet(text) };
      if (r.status < 500 && r.status !== 429) break; // a payload problem: retrying won't help
    } catch (e) {
      last = { ok: false, status: 0, error: e && e.name === 'AbortError' ? 'timeout' : 'network', validateOnly: vo };
    } finally { clearTimeout(t); }
    if (retry && attempt === 1) await new Promise(res => setTimeout(res, 600));
  }
  return last;
}

// Short, data-free error text for logs (status + OpenAI's error code/message, ids and long tokens masked).
function errCode(status, text) {
  let s = `http_${status}`;
  try {
    const j = JSON.parse(text);
    const e = j && (j.error || j);
    const code = e && (e.code || e.type);
    const msg = e && e.message;
    if (code) s += `:${code}`;
    if (msg) s += `:${String(msg)}`;
  } catch { /* plain code */ }
  return s.replace(/[A-Fa-f0-9]{32,}/g, '…').replace(/[A-Za-z0-9_-]{40,}/g, '…').slice(0, 240);
}
const safeSnippet = t => String(t || '').replace(/[A-Fa-f0-9]{32,}/g, '…').replace(/[A-Za-z0-9_-]{40,}/g, '…').slice(0, 300);

/* ---------- ledger (supabase/2026-12-openai-capi.sql) ---------- */
// One row per (event type, id). Lets the sweep retry failures and shows what was sent in which mode.
// If the table doesn't exist yet everything still works; only the retry safety net is missing.

const sbH = () => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' });

async function ledgerGet(eventType, id) {
  if (!SUPABASE_KEY) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${LEDGER}?event_type=eq.${encodeURIComponent(eventType)}&event_id=eq.${encodeURIComponent(id)}&select=*`, { headers: sbH() });
    if (!r.ok) return null;
    return (await r.json())[0] || null;
  } catch { return null; }
}

async function ledgerWrite(row) {
  if (!SUPABASE_KEY) return false;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${LEDGER}?on_conflict=event_type,event_id`, {
      method: 'POST', headers: { ...sbH(), Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ ...row, updated_at: new Date().toISOString() }),
    });
    if (!r.ok) console.warn('openai ledger write failed', r.status);
    return r.ok;
  } catch { return false; }
}

/* ---------- public ---------- */

// Called once per confirmed paid order (sendConfirmation). Never throws. Returns a short status.
async function sendOrderCreated(order, { force = false, retry = false } = {}) {
  try {
    if (!enabled()) return 'not_configured';
    const el = orderEligible(order);
    if (!el.ok) return 'skipped:' + el.why;
    const prev = await ledgerGet('order_created', order.order_number);
    if (prev && !force && (prev.status === 'sent' || (prev.status === 'validated' && !isLive()))) return 'already:' + prev.status;
    const ev = orderCreatedEvent(order, { timestampMs: prev && prev.event_ts ? Date.parse(prev.event_ts) : undefined });
    if (!ev) return 'skipped:bad_money';
    if (Date.now() - ev.timestamp_ms > 7 * 864e5 - 60e3) return 'skipped:older_than_7_days';
    const res = await post([ev], { retry });
    const status = res.ok ? (res.validateOnly ? 'validated' : 'sent') : (res.status >= 400 && res.status < 500 && res.status !== 429 ? 'rejected' : 'failed');
    await ledgerWrite({
      event_type: 'order_created', event_id: ev.id, order_number: ev.id, status,
      attempts: (prev && prev.attempts ? prev.attempts : 0) + 1, validate_only: res.validateOnly,
      http_status: res.status || null, last_error: res.ok ? null : res.error,
      amount_minor: ev.data.amount, currency: ev.data.currency, has_oppref: Boolean(ev.oppref),
      event_ts: new Date(ev.timestamp_ms).toISOString(), sent_at: res.ok ? new Date().toISOString() : null,
    });
    if (!res.ok) console.warn('OpenAI CAPI order_created', ev.id, status, res.error);
    return status;
  } catch (e) {
    console.warn('OpenAI CAPI error', e && e.message);
    return 'error';
  }
}

// lead: { id, kind: 'contact'|'newsletter'|'welcome_popup', sourcePath, email, phone, oai, event }
// contact -> lead_created; newsletter / welcome_popup -> custom newsletter_signup (never a lead or a purchase).
// oai comes from the browser (window.hikayaOaiContext) and must say marketing: true.
async function sendCustomerEvent(lead) {
  try {
    if (!enabled()) return 'not_configured';
    if (!lead || !lead.oai || lead.oai.marketing !== true) return 'skipped:no_marketing_consent';
    const def = CUSTOMER_EVENTS[lead.kind];
    if (!def) return 'skipped:unknown_kind';
    const idRe = new RegExp('^' + def.idPrefix + '[A-Za-z0-9_-]{8,64}$');
    if (!idRe.test(String(lead.id || ''))) return 'skipped:bad_id';
    const h = (lead.event && lead.event.headers) || {};
    const ip = h['x-nf-client-connection-ip'] || String(h['x-forwarded-for'] || '').split(',')[0].trim();
    const ev = customerEvent({ kind: lead.kind, id: lead.id, sourcePath: lead.sourcePath, email: lead.email, phone: lead.phone, oai: lead.oai, ip, ua: h['user-agent'] });
    const logType = def.logType;
    const prev = await ledgerGet(logType, ev.id);
    if (prev && (prev.status === 'sent' || (prev.status === 'validated' && !isLive()))) return 'already:' + prev.status;
    const res = await post([ev]);
    const status = res.ok ? (res.validateOnly ? 'validated' : 'sent') : (res.status >= 400 && res.status < 500 && res.status !== 429 ? 'rejected' : 'failed');
    await ledgerWrite({
      event_type: logType, event_id: ev.id, order_number: null, status, attempts: (prev && prev.attempts ? prev.attempts : 0) + 1, validate_only: res.validateOnly,
      http_status: res.status || null, last_error: res.ok ? null : res.error, amount_minor: null, currency: null,
      has_oppref: Boolean(ev.oppref), lead_kind: clip(lead.kind, 30), event_ts: new Date(ev.timestamp_ms).toISOString(),
      sent_at: res.ok ? new Date().toISOString() : null,
      // Only a temporary failure keeps the exact event (same id + timestamp) for openai-capi-sweep to resend.
      retry_payload: status === 'failed' ? ev : null,
    });
    if (!res.ok) console.warn('OpenAI CAPI ' + logType, status, res.error);
    return status;
  } catch (e) {
    console.warn('OpenAI CAPI lead error', e && e.message);
    return 'error';
  }
}

// Stable lead ids. Contact: the browser's per-submission id (a resend of the same message reuses it).
// Newsletter: one per email address, ever, so re-subscribing is never a second lead.
function newsletterEventId(email) { return 'nl_' + sha('hikaya-nl:' + String(email).trim().toLowerCase()).slice(0, 32); }
function cleanClientLeadId(id, prefix) {
  const s = String(id || '');
  return new RegExp(`^lead_${prefix}_[A-Za-z0-9_-]{8,64}$`).test(s) ? s : null;
}
// The OpenAI context the browser sent (window.hikayaOaiContext()).
function cleanOaiContext(o) {
  if (!o || typeof o !== 'object' || o.marketing !== true) return { marketing: false };
  const ts = Number(o.oppref_ts);
  const fresh = !Number.isFinite(ts) || Date.now() - ts < 30 * 864e5;
  const page = typeof o.page === 'string' && /^\/[A-Za-z0-9_\-./]{0,120}$/.test(o.page) ? o.page : null;
  return { marketing: true, oppref: fresh ? cleanOppref(o.oppref) : null, obref: cleanObref(o.obref), page };
}

// Sweep: resend a stored lead event as is (same id and timestamp), then log the outcome.
async function retryLead(row) {
  try {
    const ev = row && row.retry_payload;
    const logType = row && row.event_type;
    const okType = (logType === 'lead_created' && ev && ev.type === 'lead_created') || (logType === 'newsletter_signup' && ev && ev.type === 'custom' && ev.custom_event_name === 'newsletter_signup');
    if (!ev || !okType || ev.id !== row.event_id) return 'skipped:no_payload';
    if (Date.now() - Number(ev.timestamp_ms) > 7 * 864e5 - 60e3) {
      await ledgerWrite({ event_type: logType, event_id: row.event_id, retry_payload: null, last_error: 'expired_7_days' });
      return 'skipped:older_than_7_days';
    }
    const res = await post([ev], { retry: true });
    const status = res.ok ? (res.validateOnly ? 'validated' : 'sent') : (res.status >= 400 && res.status < 500 && res.status !== 429 ? 'rejected' : 'failed');
    await ledgerWrite({
      event_type: logType, event_id: row.event_id, status, attempts: (row.attempts || 0) + 1, validate_only: res.validateOnly,
      http_status: res.status || null, last_error: res.ok ? null : res.error, sent_at: res.ok ? new Date().toISOString() : null,
      retry_payload: status === 'failed' ? ev : null,
    });
    return status;
  } catch (e) { return 'error'; }
}

module.exports = {
  retryLead,
  enabled, isLive, pixelId, toMinor, hashEmail, hashPhone, orderEligible, orderCreatedEvent, leadCreatedEvent,
  sendOrderCreated, sendCustomerEvent, sendLeadCreated: sendCustomerEvent, customerEvent, post, newsletterEventId, cleanClientLeadId, cleanOaiContext, cleanOppref, cleanObref,
  MINOR_UNITS, _ledgerGet: ledgerGet,
};
