// netlify/functions/owner-watch.js
//
// Owner-only WhatsApp watch list (Dec 2026). Scheduled every 15 minutes (netlify.toml).
// Messages ONLY the owner, through _ownerNotify.js (each alert is sent once, never twice).
//
//   1. Daily brief (8am Dubai): yesterday's paid orders, revenue, free orders, visitors,
//      add-to-carts, checkouts and (when filled in) ad spend, each vs the same day last week,
//      plus how many orders are open in each stage.
//   2. Orders needing action:
//        - "add the photo later" book still without a photo 2 days after the order
//        - Completely Customised Story ordered without a story brief
//        - an order sitting in one stage too long (see STAGE_DAYS)
//   3. Tamara: an authorised Tamara order 18+ days old and not captured yet
//      (Tamara captures it by itself at 21 days, so cancel first if the book isn't going out).
//
// Instant alerts that live next to their own code instead: admin lockout (_admin-check.js),
// payment notification rejected (ziina/tabby/tamara-webhook.js), low feedback score (feedback.js),
// contact-form message (contact-submit.js), first-order code tried again (_pricing.js).

const { notify, dubaiDay } = require('./_ownerNotify');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const H = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}` });

const BRIEF_HOUR = 8;                 // Dubai time
const PHOTO_LATER_DAYS = 2;
const TAMARA_WARN_DAYS = 18;
const LOOKBACK_DAYS = 45;             // never look at orders older than this
// Days an order may sit in a stage before you hear about it.
const STAGE_DAYS = { received: 2, ai_production: 3, printing: 4, back_from_printing: 2, with_courier: 7 };
const STAGE_NAME = { received: 'Received', ai_production: 'AI production', printing: 'Printing', back_from_printing: 'Back from printing', with_courier: 'With delivery company' };
const CUSTOM_SLUGS = ['completely-customised-story', 'your-story-your-way'];
const DAY = 864e5;

async function sb(path) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: H() });
  if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
  return r.json();
}
// All rows of a query, 1000 at a time (Supabase returns at most 1000 per request).
async function sbAll(path, max = 20000) {
  const out = [];
  for (let from = 0; from < max; from += 1000) {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: Object.assign(H(), { Range: `${from}-${from + 999}`, 'Range-Unit': 'items' }) });
    if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
    const rows = await r.json();
    out.push(...rows);
    if (rows.length < 1000) break;
  }
  return out;
}
const enc = v => encodeURIComponent(v);
const items = o => { try { const v = typeof o.items === 'string' ? JSON.parse(o.items) : o.items; return Array.isArray(v) ? v : []; } catch { return []; } };
const daysSince = t => (Date.now() - Date.parse(t)) / DAY;
const who = o => [o.full_name || 'No name', o.phone, o.country].filter(Boolean).join(' · ');
const aed = n => `AED ${Math.round(Number(n) || 0).toLocaleString('en-US')}`;

const ORDER_COLS = 'order_number,full_name,phone,email,country,payment_method,payment_status,order_status,status_updated_at,created_at,paid_at,items,admin_notes,order_type';

async function liveOrders() {
  const since = new Date(Date.now() - LOOKBACK_DAYS * DAY).toISOString();
  return sbAll(`orders?select=${ORDER_COLS}&created_at=gte.${enc(since)}&payment_status=in.(paid,waived,pending)&order_status=not.in.(cancelled,delivered)&order_type=neq.test&order=created_at.asc`);
}

/* ---------- 1. Daily brief ---------- */
async function dayStats(dayStr) {
  const from = new Date(`${dayStr}T00:00:00+04:00`).toISOString();
  const to = new Date(Date.parse(from) + DAY).toISOString();
  const w = `gte.${enc(from)}&created_at=lt.${enc(to)}`;
  const [paid, free, views, funnel, ads] = await Promise.all([
    sbAll(`orders?select=charged_aed&payment_status=eq.paid&order_type=neq.test&paid_at=gte.${enc(from)}&paid_at=lt.${enc(to)}`),
    sbAll(`orders?select=order_number&payment_status=eq.waived&order_type=neq.test&created_at=${w}`),
    sbAll(`site_events?select=visitor&event=eq.pageview&created_at=${w}`),
    sbAll(`site_events?select=visitor,event&event=in.(add_to_cart,begin_checkout)&created_at=${w}`),
    sb(`ads_daily?select=cost_aed&d=eq.${dayStr}`).catch(() => []),
  ]);
  const uniq = ev => new Set(funnel.filter(e => e.event === ev).map(e => e.visitor)).size;
  return {
    orders: paid.length,
    revenue: paid.reduce((s, o) => s + (Number(o.charged_aed) || 0), 0),
    free: free.length,
    visitors: new Set(views.map(v => v.visitor)).size,
    carts: uniq('add_to_cart'),
    checkouts: uniq('begin_checkout'),
    ads: ads.length ? ads.reduce((s, a) => s + (Number(a.cost_aed) || 0), 0) : null,
  };
}

async function dailyBrief(orders) {
  const now = new Date();
  const hour = Number(now.toLocaleString('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', hour12: false }));
  if (hour !== BRIEF_HOUR) return;
  const today = dubaiDay(now);
  const y = dubaiDay(new Date(Date.parse(`${today}T12:00:00+04:00`) - DAY));
  const lw = dubaiDay(new Date(Date.parse(`${today}T12:00:00+04:00`) - 8 * DAY));
  const [a, b] = await Promise.all([dayStats(y), dayStats(lw)]);
  const vs = (x, z, f = String) => `${f(x)} (last wk ${f(z)})`;
  const weekday = new Date(`${y}T12:00:00+04:00`).toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'Asia/Dubai' });
  const open = {};
  orders.forEach(o => { if (STAGE_NAME[o.order_status]) open[o.order_status] = (open[o.order_status] || 0) + 1; });
  const openLine = Object.keys(STAGE_NAME).filter(k => open[k]).map(k => `${STAGE_NAME[k]} ${open[k]}`).join(', ');
  await notify(`brief:${today}`, 'daily_brief', `☀️ DAILY BRIEF for ${weekday} ${y} (vs same day last week)`, [
    `Paid orders ${vs(a.orders, b.orders)} · Revenue ${vs(a.revenue, b.revenue, aed)}${a.free || b.free ? ` · Free orders ${vs(a.free, b.free)}` : ''}`,
    `Visitors ${vs(a.visitors, b.visitors)} · Add to cart ${vs(a.carts, b.carts)} · Checkout ${vs(a.checkouts, b.checkouts)}`,
    `${a.ads != null ? `Google Ads spend ${aed(a.ads)}${b.ads != null ? ` (last wk ${aed(b.ads)})` : ''} · ` : ''}Open orders: ${openLine || 'none'}`,
  ]);
}

/* ---------- 2. Orders needing action ---------- */
async function ordersNeedingAction(orders) {
  for (const o of orders) {
    const list = items(o);
    // a) Photo promised for later, still missing.
    if (daysSince(o.created_at) >= PHOTO_LATER_DAYS) {
      for (const [i, it] of list.entries()) {
        const has = Array.isArray(it.photoPaths) && it.photoPaths.length;
        if (it.photoLater && !has && !it.photoAddedAt) {
          await notify(`photo-late:${o.order_number}:${i}`, 'photo_missing', `📷 PHOTO STILL MISSING ${o.order_number}`, [
            `${it.story || 'Book'}${it.childName ? ' for ' + it.childName : ''}: "add the photo later" was chosen ${Math.floor(daysSince(o.created_at))} days ago`,
            who(o),
            'The customer has the add-photo link in their confirmation email',
          ]);
        }
      }
    }
    // b) Customised Story without a brief, while the order is still at "Received" (before production).
    for (const [i, it] of list.entries()) {
      if (o.order_status === 'received' && CUSTOM_SLUGS.includes(it.slug) && !String(it.storyBrief || '').trim()) {
        await notify(`no-brief:${o.order_number}:${i}`, 'custom_no_brief', `✍️ CUSTOMISED STORY WITHOUT A BRIEF ${o.order_number}`, [
          `${it.childName ? 'For ' + it.childName + ' · ' : ''}${it.storyStyle === 'cartoon3d' ? '3D cartoon' : it.storyStyle === 'real' ? 'Real photo look' : 'Look not chosen'}`,
          who(o),
          'Contact the customer for the story details',
        ]);
      }
    }
    // c) Stuck in a stage.
    const limit = STAGE_DAYS[o.order_status];
    const since = o.status_updated_at || o.paid_at || o.created_at;
    if (limit && since && daysSince(since) >= limit && o.payment_status !== 'pending') {
      await notify(`stage:${o.order_number}:${o.order_status}`, 'order_stuck', `⏳ ORDER WAITING ${o.order_number}`, [
        `In "${STAGE_NAME[o.order_status]}" for ${Math.floor(daysSince(since))} days (you asked to hear after ${limit})`,
        who(o),
        list.map(it => it.story).filter(Boolean).join(', ') || '-',
      ]);
    }
  }
}

/* ---------- 3. Tamara capture deadline ---------- */
async function tamaraDeadline(orders) {
  for (const o of orders) {
    if (o.payment_method !== 'tamara' || o.payment_status !== 'paid') continue;
    const since = o.paid_at || o.created_at;
    if (daysSince(since) < TAMARA_WARN_DAYS) continue;
    if (/Tamara capture .* done/i.test(String(o.admin_notes || ''))) continue;
    const left = Math.max(0, 21 - Math.floor(daysSince(since)));
    await notify(`tamara21:${o.order_number}`, 'tamara_capture_due', `💳 TAMARA ORDER NOT CAPTURED ${o.order_number}`, [
      `Authorised ${Math.floor(daysSince(since))} days ago · Tamara captures it by itself in about ${left} day${left === 1 ? '' : 's'}`,
      who(o),
      'Hand it to the delivery company (captures it), or cancel it in the admin if the book is not going out',
    ]);
  }
}

exports.handler = async () => {
  if (!KEY) return { statusCode: 200, body: 'no key' };
  let orders = [];
  try { orders = await liveOrders(); } catch (e) { console.error('owner-watch orders', e && e.message); }
  for (const [name, fn] of [['brief', dailyBrief], ['action', ordersNeedingAction], ['tamara', tamaraDeadline]]) {
    try { await fn(orders); } catch (e) { console.error('owner-watch', name, e && e.message); }
  }
  return { statusCode: 200, body: 'ok' };
};

exports._dayStats = dayStats;
