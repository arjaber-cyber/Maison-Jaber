// netlify/functions/ziina-webhook.js
//
// Ziina calls this server-to-server whenever a payment or refund changes
// status. This is the source of truth for "paid" -- a customer can close
// the tab before the success page loads, but this still arrives.
//
// Security: only Ziina's published IPs, and the HMAC-SHA256 signature of
// the raw body must match ZIINA_WEBHOOK_SECRET.
// Env: ZIINA_WEBHOOK_SECRET

const crypto = require('crypto');
const { settleFromZiina } = require('./_ziina');

const ZIINA_IPS = ['3.29.184.186', '3.29.190.95', '20.233.47.127', '13.202.161.181'];

const { notify, dubaiDay } = require('./_ownerNotify');
// Owner WhatsApp when a payment notification is refused (once per reason per day): a real one being refused
// means orders could stay "unpaid" after the customer paid. (Dec 2026)
const alertRejected = (why, extra) => notify(`webhook:ziina:${why}:${dubaiDay()}`, 'webhook_rejected', '🚨 ZIINA PAYMENT NOTIFICATION REFUSED', [
  why === 'ip' ? 'Came from an address that is not on the Ziina list (could just be a random bot)' : 'The security check failed (secret / token does not match)',
  extra || '-',
  'Check paid Ziina orders in the admin; if one shows unpaid, the notification settings need fixing',
]);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };

  const ip = event.headers['x-nf-client-connection-ip'];
  if (!ZIINA_IPS.includes(ip)) {
    console.warn('Ziina webhook rejected: unknown IP', ip);
    // Only alert when it looks like a genuine payment notice (bots send junk to this address).
    if (/"(event|status|payment|id)"/.test(String(event.body || '').slice(0, 2000)) && /(completed|captured|authori[sz]ed|closed|paid|payment)/i.test(String(event.body || '').slice(0, 4000))) {
      await alertRejected('ip', 'From ' + (ip || 'unknown'));
    }
    return { statusCode: 403, body: 'Forbidden' };
  }

  const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : (event.body || '');
  const secret = process.env.ZIINA_WEBHOOK_SECRET || '';
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const got = String(event.headers['x-hmac-signature'] || '');
  const ok = secret && got.length === expected.length &&
    crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected));
  if (!ok) {
    console.warn('Ziina webhook rejected: bad signature');
    await alertRejected('signature');
    return { statusCode: 401, body: 'Bad signature' };
  }

  let payload;
  try { payload = JSON.parse(raw); } catch { return { statusCode: 400, body: 'Bad JSON' }; }
  const { event: name, data = {} } = payload;

  if (name === 'payment_intent.status.updated') {
    console.log(`ZIINA PAYMENT ${data.status}`, data.id, data.amount, data.currency_code);
    // Re-read the payment from Ziina and settle the matching order (marks it
    // paid + sends the confirmation email once; ignores test pings with no order).
    if (data.id) {
      try { await settleFromZiina(String(data.id)); }
      catch (e) { console.error('ziina settle failed', e.message); return { statusCode: 500, body: 'retry' }; }
    }
  } else if (name === 'refund.status.updated') {
    console.log('ZIINA REFUND', data.id, data.status);
  }

  return { statusCode: 200, body: 'ok' };
};
