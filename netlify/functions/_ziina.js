// netlify/functions/_ziina.js
//
// Shared by ziina-webhook.js (Ziina's server-to-server confirmation) and
// ziina-order-status.js (the customer's return to checkout). Whichever runs
// first marks the order; the other sees it's already done, so the
// confirmation email is sent exactly once.

const { sendEmail, emailShell, OWNER_INBOX } = require('./_email');
const { sendOrderAlert } = require('./_whatsapp');
const { sendMetaPurchase } = require('./_meta');
const { sendOrderCreated: sendOpenAIOrder } = require('./_openai');
const { orderConfirmed, paymentNotCompleted } = require('./_templates');
const { SUPABASE_URL, SUPABASE_KEY, settleDiscount } = require('./_pricing');

const H = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' };

async function getOrderByPaymentId(pi) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/orders?ziina_payment_id=eq.${encodeURIComponent(pi)}&select=*`, { headers: H });
  if (!res.ok) throw new Error('order lookup failed ' + res.status);
  const rows = await res.json();
  return rows[0] || null;
}

async function fetchZiinaIntent(pi) {
  const res = await fetch(`https://api-v2.ziina.com/api/payment_intent/${encodeURIComponent(pi)}`, {
    headers: { Authorization: `Bearer ${process.env.ZIINA_API_KEY}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('ziina lookup failed ' + res.status);
  return data;
}

// Conditional update: only flips an order that is still awaiting payment,
// so two callers racing can't both "win" and double-send the email.
async function transition(orderId, fromStatus, patch) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${orderId}&payment_status=eq.${fromStatus}`, {
    method: 'PATCH', headers: { ...H, Prefer: 'return=representation' }, body: JSON.stringify(patch),
  });
  if (!res.ok) throw new Error('order update failed ' + res.status);
  const rows = await res.json();
  return rows[0] || null; // null = someone else already moved it
}

// Ziina is the source of truth: we re-read the payment from Ziina before
// trusting any status, and check the amount matches what we asked for.
async function settleFromZiina(pi) {
  const order = await getOrderByPaymentId(pi);
  if (!order) return { found: false };
  if (order.payment_status === 'paid') return { found: true, paid: true, order };

  const intent = await fetchZiinaIntent(pi);
  const expectedFils = Math.round(Number(order.charged_aed) * 100);
  if (intent.status === 'completed') {
    if (Number(intent.amount) !== expectedFils || (intent.currency_code || 'AED') !== 'AED') {
      console.error('Ziina amount mismatch', pi, intent.amount, expectedFils);
      await transition(order.id, 'awaiting_payment', { payment_status: 'amount_mismatch', status_updated_at: new Date().toISOString() });
      return { found: true, paid: false, status: 'review', order };
    }
    const updated = await transition(order.id, 'awaiting_payment', {
      payment_status: 'paid', order_status: 'received', status_updated_at: new Date().toISOString(),
    });
    if (updated) {
      if (updated.promo_code) await settleDiscount(updated.id, true);
      await sendConfirmation(updated).catch(e => console.error('confirmation email failed', e));
    }
    return { found: true, paid: true, order: updated || order };
  }
  if (intent.status === 'failed' || intent.status === 'canceled') {
    const moved = await transition(order.id, 'awaiting_payment', { payment_status: intent.status, status_updated_at: new Date().toISOString() });
    if (moved && moved.promo_code) await settleDiscount(moved.id, false);
    // Let the customer know they weren't charged and their book is saved (sent once: only the caller that moved the order sends it).
    if (moved && moved.email) {
      const m = paymentNotCompleted(moved);
      await sendEmail({ to: moved.email, subject: m.subject, html: m.html }).catch(e => console.error('payment-not-completed email failed', e));
    }
    return { found: true, paid: false, status: intent.status, order };
  }
  return { found: true, paid: false, status: intent.status || 'pending', order };
}

async function sendConfirmation(order) {
  // Tell Meta about the sale (server side). Only real paid sales with marketing consent; never blocks the emails.
  await sendMetaPurchase(order);
  // ChatGPT Ads (OpenAI Conversions API): same rules (real paid sale + marketing consent), order number as the
  // event id shared with the browser Pixel. Runs here only, so once per order; never throws, at most ~4s; failures are retried by openai-capi-sweep.
  await sendOpenAIOrder(order);
  let items = [];
  try { items = JSON.parse(order.items || '[]'); } catch {}
  const waived = order.payment_status === 'waived';
  const localLine = !waived && order.currency && order.currency !== 'AED' ? ` (${order.amount} ${order.currency})` : '';
  // Story covers (and Arabic titles for Arabic emails) from the catalogue, best effort.
  let arTitles = null, covers = null;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/stories?select=slug,title_ar,cover_image_url,cover_image_url_ar`, { headers: H });
    if (r.ok) {
      const rows = await r.json();
      arTitles = Object.fromEntries(rows.filter(x => x.slug && x.title_ar).map(x => [x.slug, x.title_ar]));
      covers = Object.fromEntries(rows.filter(x => x.slug && x.cover_image_url).map(x => [x.slug, x.cover_image_url]));
      // Arabic books show the Arabic cover (key "slug:ar"), when one is uploaded.
      rows.filter(x => x.slug && x.cover_image_url_ar).forEach(x => { covers[x.slug + ':ar'] = x.cover_image_url_ar; });
    }
  } catch {}
  const mail = orderConfirmed(order, arTitles, covers);
  await sendEmail({ to: order.email, subject: mail.subject, html: mail.html });
  /* New-order alert on WhatsApp (best effort, never blocks). */
  await sendOrderAlert(order, items);
  /* New-order alert for the team (info@). */
  const books = items.map(i => `<li>${esc(i.story)}${i.childName ? ' for ' + esc(i.childName) : ''}${i.ageEdition ? ' · ages ' + esc(i.ageEdition) : ''}${i.bookLanguage ? ' (' + require('./_bookLangs').bookLangName(i.bookLanguage, 'en') + ' book)' : ''}${i.dedication ? '<br><em>Dedication:</em> ' + esc(i.dedication) : ''}</li>`).join('');
  await sendEmail({
    to: OWNER_INBOX,
    replyTo: order.email,
    subject: waived ? `New free order ${order.order_number} · code ${order.promo_code || ''}` : `New paid order ${order.order_number} · AED ${Number(order.charged_aed).toFixed(2)}`,
    html: emailShell(`
      <h2 style="font-family:Georgia,serif; font-size:20px; margin:0 0 12px;">New order: ${esc(order.order_number)}</h2>
      <p style="font-size:14px; color:#5b4a3d;"><strong>${esc(order.full_name)}</strong> · ${esc(order.email)}${order.phone ? ' · ' + esc(order.phone) : ''}<br>${esc(order.address)}, ${esc(order.city)}${order.country ? ', ' + esc(order.country) : ''}</p>
      <ul style="font-size:14px; line-height:1.8; color:#5b4a3d; padding-left:18px;">${books}</ul>
      <p style="font-size:14px; color:#5b4a3d;">${waived ? `Free order (${esc(order.order_type || 'gift')}) via code <strong>${esc(order.promo_code || '')}</strong> · not counted as revenue` : `Paid: <strong>AED ${Number(order.charged_aed).toFixed(2)}</strong>${localLine}`}${order.promo_code && !waived ? ' · code ' + esc(order.promo_code) : ''}${order.is_gift ? ' · Sent as a gift' : ''}</p>
      ${order.attribution && order.attribution.source ? `<p style="font-size:14px; color:#5b4a3d;"><strong>Came from:</strong> ${esc(order.attribution.source)}${order.attribution.detail ? ' · ' + esc(order.attribution.detail) : ''}</p>` : ''}
      ${order.is_gift && order.gift_message ? `<p style="font-size:14px; color:#5b4a3d;"><strong>Gift message:</strong> ${esc(order.gift_message)}</p>` : ''}
      <p><a href="https://maison-jaber.com/hikaya/admin.html" style="color:#8A5638; font-weight:700;">Open the dashboard →</a></p>`),
  });
}

function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

module.exports = { settleFromZiina, getOrderByPaymentId, transition, sendConfirmation };
