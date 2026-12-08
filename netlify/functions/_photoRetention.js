// netlify/functions/_photoRetention.js
//
// One rule for how long customer photos are kept (Dec 2026), shared by
// purge-child-photos.js (order photos) and purge-cover-previews.js (characters
// chosen for a Customised Story order):
//
//   - Photo on an order that has been delivered → deleted 15 days after the delivery date.
//   - Photo on an order that is still in progress → kept (the team still needs it),
//     with a safety net: deleted 60 days after upload even if the order is never marked delivered.
//   - Photo on a cancelled or never-paid order, or not on any order (abandoned upload) → deleted 15 days after upload.
//
// The delivery date is the last "delivered" entry in the order's stage_history, or
// status_updated_at when the order is marked delivered without a history entry.

const DAY = 24 * 3600 * 1000;
const AFTER_DELIVERY_DAYS = 15;
const UNUSED_DAYS = 15;
const MAX_DAYS = 60;

function parseItems(items) {
  if (Array.isArray(items)) return items;
  if (typeof items === 'string') { try { const v = JSON.parse(items); return Array.isArray(v) ? v : []; } catch (_) { return []; } }
  return [];
}

function deliveredAt(order) {
  let at = null;
  let hist = order.stage_history;
  if (typeof hist === 'string') { try { hist = JSON.parse(hist); } catch (_) { hist = null; } }
  for (const e of (Array.isArray(hist) ? hist : [])) {
    if (e && e.stage === 'delivered' && e.at) { const t = Date.parse(e.at); if (!isNaN(t) && (at === null || t > at)) at = t; }
  }
  if (at === null && order.order_status === 'delivered' && order.status_updated_at) {
    const t = Date.parse(order.status_updated_at); if (!isNaN(t)) at = t;
  }
  return at;
}

// When a photo uploaded at `uploadedMs` may be deleted, given the orders that use it ([] when none).
function deleteAfter(uploadedMs, orders) {
  // An online checkout that was never paid (awaiting / failed / cancelled at the payment provider) counts as
  // "no order", so its photos go 15 days after upload as the privacy policy says (QA 8 Dec 2026). Manual
  // WhatsApp orders (payment "pending") and free/waived orders stay live.
  const UNPAID = ['awaiting_payment', 'failed', 'canceled', 'cancelled', 'expired'];
  const live = (orders || []).filter(o => o && o.order_status !== 'cancelled' && !UNPAID.includes(String(o.payment_status || '')));
  if (!live.length) return uploadedMs + UNUSED_DAYS * DAY;
  let latest = -Infinity;
  for (const o of live) {
    const d = deliveredAt(o);
    if (d === null) return uploadedMs + MAX_DAYS * DAY; // still in progress: keep, up to the safety net
    latest = Math.max(latest, d + AFTER_DELIVERY_DAYS * DAY);
  }
  return Math.min(latest, uploadedMs + MAX_DAYS * DAY);
}

module.exports = { AFTER_DELIVERY_DAYS, UNUSED_DAYS, MAX_DAYS, parseItems, deliveredAt, deleteAfter };
