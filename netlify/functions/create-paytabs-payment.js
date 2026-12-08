// netlify/functions/create-paytabs-payment.js
//
// RETIRED (QA 8 Dec 2026). The old PayTabs card path took the order total from the
// browser instead of pricing it on the server. PayTabs was never switched on for the
// GCC launch (cards go through Ziina, priced in create-ziina-payment.js), so the path
// is closed rather than left waiting to be turned on with a trusted-total bug.
// If PayTabs is ever added, rebuild it on _pricing.js priceOrder() like the Ziina,
// Tabby and Tamara functions.

exports.handler = async () => ({
  statusCode: 400,
  headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  body: JSON.stringify({ error: 'Please choose "Pay by card" at checkout.' }),
});
