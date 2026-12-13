// netlify/functions/visit.js
//
// Cookie-free visitor counter (Oct 2026). analytics.js sends one small beacon
// per page view and per shop step (story viewed, personalise steps, add to
// cart, checkout, purchase). It counts EVERY visitor, not only the ones who
// accept the cookie banner, because nothing here can identify a person:
//   - no cookies, nothing stored on the visitor's device
//   - the IP address is never saved: it is mixed with the browser string,
//     today's date and a server secret into a one-way hash, so the same
//     person counts once per day and cannot be followed across days
//   - only country (from Netlify), device type and where the visit came from
//
// Rows land in Supabase `site_events` (service-role only). The dashboard reads
// them through admin-visits.js. Never blocks or breaks a page: always 204.

const crypto = require('crypto');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const SECRET = process.env.VISIT_HASH_SECRET || SUPABASE_KEY || 'hikaya';

const EVENTS = new Set(['pageview', 'view_item', 'personalize_step', 'add_to_cart', 'view_cart', 'begin_checkout', 'add_payment_info', 'purchase', 'complimentary_order_complete', 'whatsapp_click', 'newsletter_signup',
  // Campaign attribution (Nov 2026): free cover preview funnel + seconds on screen per page.
  'cover_preview_started', 'cover_preview_ok', 'page_time',
  // Dec 2026: warm-shopper recovery (save-progress box on 3 steps, email-me-the-cover, welcome back mid-form).
  'save_progress_open', 'save_progress_sent', 'save_progress_resumed', 'cover_preview_emailed', 'welcome_back_view', 'welcome_back_click', 'draft_resumed',
  // 19 Nov 2026: confirmed paid order from a device that made a free cover (free cover → purchase rate).
  'cover_preview_to_purchase',
  // 30 Nov 2026: a device flagged by a one-off customer note (chrome.js) opened the site.
  'vip_return',
  // 10 Dec 2026: phone hero rotator, girl vs boy photo set (step = girl|boy): shown, all 4 photos seen, tapped.
  'hero_rot_view', 'hero_rot_done', 'hero_rot_tap']);
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|meta-externalagent|headless|lighthouse|pagespeed|python|curl|wget|httpclient|axios|node-fetch|go-http|java\/|scrapy|phantom|selenium|puppeteer|playwright/i;
const OWN_HOSTS = /(^|\.)maison-jaber\.com$|netlify\.app$/i;

const ORDER_RE = /^HK-\d{6,12}$/;
const CLICK_RE = /^[\w-]{10,200}$/;
const clickId = (v) => (v && CLICK_RE.test(String(v)) ? String(v) : null);
const CAMPAIGN_RE = /^\d{5,20}$/;
const campaignId = (v) => (v != null && CAMPAIGN_RE.test(String(v)) ? String(v) : null);

// Purchase beacons (Nov 2026): never trust the browser's amount. Look the order up and take the
// real AED amount, currency and payment status from it. Unknown or old order numbers are dropped.
async function orderFacts(orderNumber) {
  if (!ORDER_RE.test(String(orderNumber || ''))) return null;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/orders?order_number=eq.${encodeURIComponent(orderNumber)}&select=amount,currency,charged_aed,payment_status,order_type,created_at&limit=1`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
    });
    if (!r.ok) return null;
    const [o] = await r.json();
    if (!o || Date.now() - Date.parse(o.created_at) > 7 * 864e5) return null;
    const aed = o.charged_aed != null ? Number(o.charged_aed) : (String(o.currency || 'AED') === 'AED' ? Number(o.amount) : null);
    return { aed, currency: o.currency || 'AED', status: o.payment_status || null, type: o.order_type || 'sale' };
  } catch { return null; }
}

const clip = (v, n) => (v == null || v === '' ? null : String(v).slice(0, n));
const NO = { statusCode: 204, headers: { 'Cache-Control': 'no-store' }, body: '' };

function device(ua) {
  if (/ipad|tablet|kindle|silk|(android(?!.*mobile))/i.test(ua)) return 'Tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function country(headers) {
  try {
    const g = headers['x-nf-geo'];
    if (g) {
      const geo = JSON.parse(Buffer.from(g, 'base64').toString('utf8'));
      if (geo && geo.country && geo.country.code) return geo.country.code;
    }
  } catch (_) { /* fall through */ }
  return clip(headers['x-country'], 2);
}

// Where the visit came from, in plain words the dashboard can show as-is.
function sourceOf({ utmSource, utmMedium, refHost, ua }) {
  const s = (utmSource || '').toLowerCase();
  const m = (utmMedium || '').toLowerCase();
  const paid = /paid|cpc|ppc|ads?$/.test(m);
  const insta = s === 'ig' || s.includes('instagram') || /instagram/i.test(refHost || '') || /instagram/i.test(ua);
  const fb = s === 'fb' || s.includes('facebook') || /facebook|fb\.com/i.test(refHost || '') || /FBAN|FBAV/i.test(ua);
  if (insta) return paid ? 'Instagram ad' : 'Instagram';
  if (fb) return paid ? 'Facebook ad' : 'Facebook';
  if (s) return paid ? `${utmSource} (ad)` : utmSource;
  if (!refHost) return 'Direct';
  if (OWN_HOSTS.test(refHost)) return 'Internal';
  if (/google\./i.test(refHost)) return 'Google';
  if (/bing\.|duckduckgo|yahoo\./i.test(refHost)) return 'Other search';
  if (/whatsapp|wa\.me/i.test(refHost)) return 'WhatsApp';
  if (/tiktok/i.test(refHost)) return 'TikTok';
  if (/snapchat/i.test(refHost)) return 'Snapchat';
  if (/t\.co$|twitter|x\.com/i.test(refHost)) return 'X';
  return refHost.replace(/^www\./, '');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST' || !SUPABASE_KEY) return NO;
  const h = event.headers || {};
  const ua = h['user-agent'] || '';
  if (!ua || BOT.test(ua)) return NO;

  let p;
  try { p = JSON.parse(event.body || '{}'); } catch { return NO; }
  if (!p || !EVENTS.has(p.e)) return NO;

  let refHost = null;
  try { if (p.r) refHost = new URL(p.r).hostname.toLowerCase(); } catch (_) { refHost = null; }

  const ip = h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' });
  const visitor = crypto.createHash('sha256').update(`${SECRET}|${day}|${ip}|${ua}`).digest('hex').slice(0, 24);

  const row = {
    visitor,
    event: p.e,
    page: clip(p.p, 120),
    step: clip(p.s, 40),
    story: clip(p.st, 80),
    value: Number.isFinite(Number(p.v)) && p.v !== null && p.v !== '' ? Number(p.v) : null,
    utm_source: clip(p.us, 60),
    utm_medium: clip(p.um, 60),
    utm_campaign: clip(p.uc, 120),
    referrer_host: clip(refHost, 120),
    source: clip(sourceOf({ utmSource: p.us, utmMedium: p.um, refHost, ua }), 60),
    country: country(h),
    device: device(ua),
    lang: clip(p.l, 5),
    gclid: clickId(p.gc), gbraid: clickId(p.gb), wbraid: clickId(p.wb),
    gad_campaign_id: campaignId(p.gci),
  };
  if (p.e === 'page_time') {
    const secs = Number(p.v);
    if (!Number.isFinite(secs) || secs < 1) return NO;
    row.value = Math.min(Math.round(secs), 1800);
  }
  // The device's most recent ad / campaign touch (30 days), so every step keeps its campaign.
  const lt = p.lt && typeof p.lt === 'object' ? p.lt : null;
  if (lt) {
    row.lt_source = clip(lt.s, 60); row.lt_medium = clip(lt.m, 60); row.lt_campaign = clip(lt.c, 120);
    row.lt_click = ['meta', 'google', 'tiktok'].includes(lt.k) ? lt.k : null;
    row.lt_campaign_id = campaignId(lt.g);
  }
  // The device's saved first touch (analytics.js), so later events keep the original source.
  const ft = p.ft && typeof p.ft === 'object' ? p.ft : null;
  if (ft) {
    row.ft_source = clip(ft.s, 60); row.ft_medium = clip(ft.m, 60); row.ft_campaign = clip(ft.c, 120);
    row.ft_referrer = clip(ft.r, 120); row.ft_click = ['meta', 'google', 'tiktok'].includes(ft.k) ? ft.k : null;
    row.ft_campaign_id = campaignId(ft.g);
  }
  // Pay pressed and the order was created (Nov 2026): keeps the order number so the owner's
  // "checkout, no order" alert (owner-alerts.js) knows this shopper did place an order.
  if (p.e === 'add_payment_info' && ORDER_RE.test(String(p.o || ''))) row.order_number = String(p.o);
  if (p.e === 'purchase' || p.e === 'complimentary_order_complete') {
    const f = await orderFacts(p.o);
    if (!f || f.type === 'test') return NO; // only real, recent orders are counted
    row.order_number = String(p.o);
    row.value_aed = f.aed;
    row.currency = f.currency;
    row.payment_status = f.status;
    if (p.e === 'purchase') row.value = f.aed;
  }

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/site_events`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, Prefer: 'return=minimal' },
      body: JSON.stringify(row),
    });
    if (!res.ok) console.warn('visit: insert failed', res.status, await res.text());
  } catch (err) {
    console.warn('visit: insert error', err && err.message);
  }
  try { await instantAlert(row, p); } catch (e) { console.warn('visit: alert error', e && e.message); }
  return NO;
};

/* ---------- Instant owner WhatsApp alerts (30 Nov 2026) ----------
   Sent the moment the event lands (no 5-minute wait). Only ever messages the owner (OWNER_WHATSAPP).
   Each alert is claimed in `owner_alerts` first, so it is never sent twice:
     add_to_cart     once per shopper per story per day
     begin_checkout  once per shopper per hour
     page_time       once per shopper per day, when their active (on-screen) time today passes 30 min
     vip_return      once per day per flagged customer note (chrome.js)
   Uses the approved "hikaya_new_order" template (4 fields) until "hikaya_owner_alert" is approved. */
const { sendTemplate, sendOwnerAlert } = require('./_whatsapp');
const SBH = () => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' });
async function claimAlert(key, kind) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/owner_alerts?on_conflict=key`, {
    method: 'POST', headers: Object.assign(SBH(), { Prefer: 'resolution=ignore-duplicates,return=representation' }),
    body: JSON.stringify({ key, kind }),
  });
  if (!r.ok) return false;
  return (await r.json()).length > 0;
}
async function sbGet(path) { const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: SBH() }); return r.ok ? r.json() : []; }
const VIP = { cs1: 'Qatar Customised Story customer (scottmacdonald501) is back on the site' };
async function instantAlert(row, p) {
  const ev = row.event;
  if (!['add_to_cart', 'begin_checkout', 'page_time', 'vip_return'].includes(ev)) return;
  if (process.env.OWNER_ALERTS_LIVE === '0') return;
  const now = new Date();
  const day = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' });
  const time = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' });
  const who = `${row.device || '?'}, ${row.country || '?'}, ${row.lang === 'ar' ? 'Arabic' : 'English'} site, from ${row.lt_source || row.source || 'Direct'}`;
  let key, kind, l1, l2, l4 = '-';
  if (ev === 'vip_return') {
    const tag = String(p.vip || '');
    if (!VIP[tag]) return;
    key = `vip:${tag}:${day}`; kind = 'vip_return';
    l1 = `👋 BACK ON SITE (not an order, ${time}): ${VIP[tag]}`;
    l2 = `now on ${row.page || '/'}`;
  } else if (ev === 'add_to_cart') {
    key = `iatc:${row.visitor}:${row.story || '-'}`; kind = 'instant_add_to_cart';
    l1 = `🛒 ADDED TO CART (not an order yet, ${time})`;
    l2 = row.value != null ? `cart value ${row.value}` : '-';
    l4 = row.story || '-';
  } else if (ev === 'begin_checkout') {
    key = `ico:${row.visitor}:${now.toISOString().slice(0, 13)}`; kind = 'instant_checkout';
    l1 = `💳 AT CHECKOUT NOW (not an order yet, ${time})`;
    l2 = row.value != null ? `cart value ${row.value}` : '-';
    const carts = await sbGet(`site_events?select=story&visitor=eq.${row.visitor}&event=eq.add_to_cart&order=created_at.desc&limit=5`);
    l4 = [...new Set(carts.map(c => c.story).filter(Boolean))].join(', ') || '-';
  } else {
    const rows = await sbGet(`site_events?select=value&visitor=eq.${row.visitor}&event=eq.page_time&limit=500`);
    const secs = rows.reduce((t, r) => t + (Number(r.value) || 0), 0);
    if (secs < 1800) return;
    key = `active30:${row.visitor}`; kind = 'instant_active30';
    l1 = `⏱️ 30+ MIN ACTIVE ON SITE (not an order, ${time})`;
    l2 = `${Math.round(secs / 60)} min on screen today, now on ${row.page || '/'}`;
    const st = await sbGet(`site_events?select=story&visitor=eq.${row.visitor}&story=not.is.null&order=created_at.desc&limit=20`);
    l4 = [...new Set(st.map(c => c.story))].slice(0, 5).join(', ') || '-';
  }
  if (!(await claimAlert(key, kind))) return;
  const flag = (await sbGet('app_flags?key=eq.owner_alert_template&select=value'))[0];
  let ready = false; try { ready = JSON.parse(flag.value).status === 'APPROVED'; } catch (_) {}
  const out = ready ? await sendOwnerAlert(l1, [l2, who, l4].join(' | '))
    : await sendTemplate(process.env.WHATSAPP_ORDER_TEMPLATE || 'hikaya_new_order', [l1, l2, who, l4]);
  await fetch(`${SUPABASE_URL}/rest/v1/owner_alerts?key=eq.${encodeURIComponent(key)}`, {
    method: 'PATCH', headers: SBH(), body: JSON.stringify({ result: out.sent ? 'sent' : `failed ${out.code || ''} ${out.error || ''}`.slice(0, 300) }),
  }).catch(() => {});
}

// Exposed for the local test only.
exports._sourceOf = sourceOf;
exports._device = device;
