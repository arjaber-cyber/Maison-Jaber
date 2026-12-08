// netlify/functions/process-payment.js
//
// RETIRED (8 Dec 2026, security fix). This was the old pre-launch order path
// (cash on delivery, Sham Cash, Apple/Google Pay placeholders). Its cash-on-delivery
// branch was still reachable for any country outside the GCC: it saved an order
// using the browser's own total and emailed a branded "order confirmed" message
// (with unescaped customer text) to any address. Hikaya is paid upfront only
// (card via Ziina, Tabby or Tamara), all priced on the server in
// create-ziina-payment.js / create-tabby-payment.js / create-tamara-payment.js.
//
// The endpoint is kept so the old checkout fallback gets a clear message instead
// of a 404, but it never saves an order and never sends an email.

exports.handler = async () => ({
  statusCode: 400,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify({ error: 'Please pay online at checkout.' }),
});
