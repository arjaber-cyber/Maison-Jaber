// ChatGPT Ads server tests (Dec 2026). Offline: every network call is mocked, nothing reaches OpenAI,
// Supabase, Ziina or email. Run from the repo root:  node tools/openai-ads/test-server.js
'use strict';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-service-key';
process.env.OPENAI_PIXEL_ID = 'pxl_TEST123';
process.env.OPENAI_CAPI_KEY = 'sk-capi-SECRET-test';
delete process.env.OPENAI_CAPI_LIVE;
process.env.OWNER_ALERTS_LIVE = '0';

const assert = require('assert');
const crypto = require('crypto');
const path = require('path');
const F = p => require(path.join(__dirname, '../../netlify/functions', p));

/* ---------- fetch mock ---------- */
const calls = [];
let ledger = {};
let ledgerTable = true;
let oaiResponse = { status: 200, body: '{"ok":true}' };
let subscribers = new Set();
global.fetch = async (url, opts = {}) => {
  url = String(url);
  const method = opts.method || 'GET';
  calls.push({ url, method, headers: opts.headers || {}, body: opts.body });
  const res = (status, body) => ({ ok: status >= 200 && status < 300, status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)), json: async () => (typeof body === 'string' ? JSON.parse(body) : body) });
  if (url.startsWith('https://bzr.openai.com/')) return res(oaiResponse.status, oaiResponse.body);
  if (url.includes('/rest/v1/openai_capi_events')) {
    if (!ledgerTable) return res(404, { message: 'relation does not exist' });
    if (method === 'POST') { const row = JSON.parse(opts.body); ledger[row.event_type + ':' + row.event_id] = Object.assign({}, ledger[row.event_type + ':' + row.event_id], row); return res(201, ''); }
    if (method === 'PATCH') return res(204, '');
    const t = (url.match(/event_type=eq\.([^&]+)/) || [])[1];
    if (/event_type=in\.\(lead_created,newsletter_signup\)/.test(url) && /status=eq\.failed/.test(url)) return res(200, Object.values(ledger).filter(r => ['lead_created', 'newsletter_signup'].includes(r.event_type) && r.status === 'failed' && r.retry_payload));
    const id = decodeURIComponent((url.match(/event_id=eq\.([^&]+)/) || [])[1] || '');
    if (t && id) return res(200, ledger[t + ':' + id] ? [ledger[t + ':' + id]] : []);
    const ins = (url.match(/event_id=in\.\(([^)]*)\)/) || [])[1];
    if (ins) { const ids = ins.split(',').map(decodeURIComponent); return res(200, Object.values(ledger).filter(r => r.event_type === 'order_created' && ids.includes(r.event_id))); }
    return res(200, []);
  }
  if (url.includes('/rest/v1/newsletter_subscribers')) {
    const em = decodeURIComponent((url.match(/email=eq\.([^&]+)/) || [])[1] || '');
    if (method === 'GET') return res(200, subscribers.has(em) ? [{ email: em }] : []);
    subscribers.add(JSON.parse(opts.body).email); return res(201, '');
  }
  if (url.includes('/rest/v1/orders') && method === 'GET') return res(200, sweepOrders);
  if (url.includes('/rest/v1/')) return res(200, []);
  return res(200, {}); // email providers, WhatsApp etc.
};
let sweepOrders = [];
const oaiCalls = () => calls.filter(c => c.url.startsWith('https://bzr.openai.com/'));
const reset = () => { calls.length = 0; ledger = {}; ledgerTable = true; oaiResponse = { status: 200, body: '{"ok":true}' }; };
const sha = v => crypto.createHash('sha256').update(v, 'utf8').digest('hex');

const O = F('_openai.js');
let passed = 0;
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

/* ---------- money ---------- */
test('minor units for every GCC currency', () => {
  assert.strictEqual(O.toMinor(169, 'AED'), 16900);
  assert.strictEqual(O.toMinor(169, 'SAR'), 16900);
  assert.strictEqual(O.toMinor(169, 'QAR'), 16900);
  assert.strictEqual(O.toMinor(14.25, 'KWD'), 14250);
  assert.strictEqual(O.toMinor(17.25, 'BHD'), 17250);
  assert.strictEqual(O.toMinor(17.75, 'OMR'), 17750);
  assert.strictEqual(O.toMinor(304.2, 'AED'), 30420);   // 0.1 + 0.2 style float drift
  assert.strictEqual(O.toMinor(25.65, 'KWD'), 25650);
  assert.strictEqual(O.toMinor(45.2625, 'OMR'), 45263);
  assert.strictEqual(O.toMinor(0.07, 'SAR'), 7);
  assert.strictEqual(O.toMinor(10, 'XYZ'), null);
  assert.strictEqual(O.toMinor(-1, 'AED'), null);
});

/* ---------- hashing ---------- */
test('email / phone normalised and hashed as documented', () => {
  assert.strictEqual(O.hashEmail('  Parent@Example.COM '), sha('parent@example.com'));
  assert.strictEqual(O.hashPhone('+971 (50) 801-1769'), sha('971508011769'));
  assert.strictEqual(O.hashPhone('00971508011769'), sha('971508011769'));
  assert.strictEqual(O.hashPhone('123'), null);
  assert.strictEqual(O.hashEmail('not-an-email'), null);
  assert.match(O.hashEmail('a@b.co'), /^[0-9a-f]{64}$/);
});

/* ---------- order payload ---------- */
const baseOrder = (over = {}) => Object.assign({
  order_number: 'HK-87654321', payment_status: 'paid', order_type: 'sale', payment_method: 'ziina',
  amount: 304.2, currency: 'AED', charged_aed: 304.2, country: 'UAE', paid_at: new Date(Date.now() - 60000).toISOString(),
  email: 'Parent@Example.com', phone: '+971 50 123 4567', full_name: 'Sara Parent', address: 'Villa 12, Street 4', city: 'Dubai',
  items: JSON.stringify([
    { story: 'The Door of a Thousand Stars', slug: 'door-of-a-thousand-stars', childName: 'Hadi', ageEdition: '4-6', bookLanguage: 'ar', dedication: 'To my brave Hadi', photoUrl: 'https://x/child.jpg' },
    { story: 'Safari with Grandpa', slug: 'safari-with-grandpa', childName: 'Lina', bookLanguage: 'en', dedication: 'Love, Mum' },
  ]),
  attribution: { marketing: true, oai: { oppref: 'opp.REF-123~abc', obref: 'ob_xyz789', ip: '94.200.1.2', ua: 'Mozilla/5.0 Test' }, meta: { ip: '94.200.1.2', ua: 'Mozilla/5.0 Test' } },
}, over);

test('order_created payload: value, currency, ids, oppref, no child / personal data', () => {
  const ev = O.orderCreatedEvent(baseOrder());
  assert.strictEqual(ev.id, 'HK-87654321');
  assert.strictEqual(ev.type, 'order_created');
  assert.strictEqual(ev.action_source, 'web');
  assert.strictEqual(ev.source_url, 'https://maison-jaber.com/hikaya/checkout.html');
  assert.deepStrictEqual(ev.data.type, 'contents');
  assert.strictEqual(ev.data.amount, 30420);
  assert.strictEqual(ev.data.currency, 'AED');
  assert.strictEqual(ev.data.contents.length, 2);
  assert.strictEqual(ev.data.contents[0].amount, 15210);
  assert.strictEqual(ev.data.contents[0].quantity, 1);
  assert.deepStrictEqual(ev.data.contents[0].variant_dict, { book_language: 'ar' });
  assert.strictEqual(ev.oppref, 'opp.REF-123~abc');               // unmodified
  assert.strictEqual(ev.user.obref, 'ob_xyz789');
  assert.deepStrictEqual(ev.user.emails_sha256, [sha('parent@example.com')]);
  assert.deepStrictEqual(ev.user.phone_numbers_sha256, [sha('971501234567')]);
  assert.deepStrictEqual(ev.user.countries, ['ae']);
  assert.ok(Number.isInteger(ev.timestamp_ms));
  const raw = JSON.stringify(ev);
  for (const banned of ['Hadi', 'Lina', 'dedication', 'brave', 'Love, Mum', 'child.jpg', 'Sara', 'Parent@', 'Villa', 'Street', '+971', 'photo', 'ageEdition', '4-6'])
    assert.ok(!raw.includes(banned), 'payload must not contain ' + banned);
});

test('order_created in KWD / OMR uses 3-decimal minor units', () => {
  assert.strictEqual(O.orderCreatedEvent(baseOrder({ amount: 28.5, currency: 'KWD', country: 'Kuwait' })).data.amount, 28500);
  assert.strictEqual(O.orderCreatedEvent(baseOrder({ amount: 20.75, currency: 'OMR', country: 'Oman' })).data.amount, 20750);
  assert.strictEqual(O.orderCreatedEvent(baseOrder({ amount: 199, currency: 'SAR', country: 'Saudi' })).data.currency, 'SAR');
});

test('eligibility: only real paid sales with marketing consent', () => {
  assert.ok(O.orderEligible(baseOrder()).ok);
  assert.strictEqual(O.orderEligible(baseOrder({ order_type: 'test' })).why, 'not_sale');
  assert.strictEqual(O.orderEligible(baseOrder({ order_type: 'gift' })).why, 'not_sale');
  assert.strictEqual(O.orderEligible(baseOrder({ payment_status: 'awaiting_payment' })).why, 'not_paid');
  assert.strictEqual(O.orderEligible(baseOrder({ payment_status: 'waived' })).why, 'not_paid');
  assert.strictEqual(O.orderEligible(baseOrder({ payment_method: 'free' })).why, 'not_online_payment');
  assert.strictEqual(O.orderEligible(baseOrder({ amount: 0, charged_aed: 0 })).why, 'zero_value');
  assert.strictEqual(O.orderEligible(baseOrder({ attribution: { marketing: false } })).why, 'no_marketing_consent');
  assert.strictEqual(O.orderEligible(baseOrder({ attribution: null })).why, 'no_marketing_consent');
});

/* ---------- transport + ledger ---------- */
test('sendOrderCreated: dry run uses validate_only, key only in the header, once per order', async () => {
  reset();
  const st = await O.sendOrderCreated(baseOrder());
  assert.strictEqual(st, 'validated');
  const c = oaiCalls();
  assert.strictEqual(c.length, 1);
  assert.strictEqual(c[0].url, 'https://bzr.openai.com/v1/events?pid=pxl_TEST123');
  assert.strictEqual(c[0].headers.Authorization, 'Bearer sk-capi-SECRET-test');
  const body = JSON.parse(c[0].body);
  assert.strictEqual(body.validate_only, true);
  assert.strictEqual(body.integration_source, 'hikaya-netlify');
  assert.ok(!c[0].body.includes('sk-capi'), 'API key never in the body');
  assert.strictEqual(ledger['order_created:HK-87654321'].status, 'validated');
  // A second confirmation path (refresh / webhook + return / retry) sends nothing more.
  assert.strictEqual(await O.sendOrderCreated(baseOrder()), 'already:validated');
  assert.strictEqual(oaiCalls().length, 1);
});

test('sendOrderCreated: live mode saves (validate_only false) and never twice', async () => {
  reset(); process.env.OPENAI_CAPI_LIVE = '1';
  try {
    assert.strictEqual(await O.sendOrderCreated(baseOrder()), 'sent');
    assert.strictEqual(JSON.parse(oaiCalls()[0].body).validate_only, false);
    assert.strictEqual(await O.sendOrderCreated(baseOrder()), 'already:sent');
    assert.strictEqual(oaiCalls().length, 1);
  } finally { delete process.env.OPENAI_CAPI_LIVE; }
});

test('sendOrderCreated: skipped orders never call OpenAI', async () => {
  reset();
  for (const o of [baseOrder({ order_type: 'test' }), baseOrder({ attribution: { marketing: false } }), baseOrder({ payment_status: 'failed' }), baseOrder({ payment_method: 'free', amount: 0 })])
    assert.match(await O.sendOrderCreated(o), /^skipped:/);
  assert.strictEqual(oaiCalls().length, 0);
});

test('failures are logged as failed (sweep retries) / rejected (payload problem), never throw', async () => {
  reset(); oaiResponse = { status: 503, body: '{"error":{"code":"unavailable"}}' };
  assert.strictEqual(await O.sendOrderCreated(baseOrder()), 'failed');
  assert.strictEqual(ledger['order_created:HK-87654321'].attempts, 1);
  oaiResponse = { status: 400, body: '{"error":{"code":"invalid_event","message":"bad currency"}}' };
  assert.strictEqual(await O.sendOrderCreated(baseOrder({ order_number: 'HK-11112222' })), 'rejected');
  assert.match(ledger['order_created:HK-11112222'].last_error, /http_400:invalid_event/);
  // Not configured -> nothing.
  const k = process.env.OPENAI_CAPI_KEY; delete process.env.OPENAI_CAPI_KEY;
  assert.strictEqual(await O.sendOrderCreated(baseOrder({ order_number: 'HK-33334444' })), 'not_configured');
  process.env.OPENAI_CAPI_KEY = k;
});

test('works without the ledger table (migration not applied yet)', async () => {
  reset(); ledgerTable = false;
  assert.strictEqual(await O.sendOrderCreated(baseOrder()), 'validated');
});

test('sweep retries failed orders only, with the same event id', async () => {
  reset();
  const paidAt = new Date(Date.now() - 3600e3).toISOString();
  sweepOrders = [baseOrder({ order_number: 'HK-10000001', paid_at: paidAt }), baseOrder({ order_number: 'HK-10000002', paid_at: paidAt }), baseOrder({ order_number: 'HK-10000003', paid_at: paidAt }), baseOrder({ order_number: 'HK-10000004', paid_at: paidAt, attribution: { marketing: false } })];
  ledger['order_created:HK-10000001'] = { event_type: 'order_created', event_id: 'HK-10000001', status: 'failed', attempts: 1 };
  ledger['order_created:HK-10000002'] = { event_type: 'order_created', event_id: 'HK-10000002', status: 'sent', attempts: 1 };
  // HK-10000003 has no row (function stopped before the call) -> sent; HK-10000004 has no consent -> never.
  const out = await F('openai-capi-sweep.js')._run();
  assert.strictEqual(out.due, 2);
  const ids = oaiCalls().map(c => JSON.parse(c.body).events[0].id).sort();
  assert.deepStrictEqual(ids, ['HK-10000001', 'HK-10000003']);
  ledgerTable = false; calls.length = 0;
  assert.deepStrictEqual(await F('openai-capi-sweep.js')._run(), { skipped: 'no_log_table' });
});

/* ---------- confirmation hook (Ziina / Tabby / Tamara all use _ziina.sendConfirmation) ---------- */
test('sendConfirmation sends order_created once per call, before the emails', async () => {
  reset();
  await F('_ziina.js').sendConfirmation(baseOrder());
  const idx = calls.findIndex(c => c.url.startsWith('https://bzr.openai.com/'));
  assert.ok(idx >= 0, 'OpenAI called');
  assert.strictEqual(oaiCalls().length, 1);
  assert.strictEqual(JSON.parse(oaiCalls()[0].body).events[0].id, 'HK-87654321');
});

/* ---------- attribution ---------- */
test('attribution keeps oppref / obref only with marketing consent', async () => {
  const { buildAttribution } = F('_attribution.js');
  const ev = { headers: { 'user-agent': 'UA', 'x-nf-client-connection-ip': '1.2.3.4' } };
  const touch = { src: 'chatgpt', med: 'cpc', clk: 'openai', lp: '/hikaya/', ts: Date.now() - 1000 };
  const yes = await buildAttribution({ first: touch, last: touch, marketing: true, oai: { marketing: true, oppref: 'opp-1', oppref_ts: Date.now(), obref: 'ob-1' } }, ev);
  assert.deepStrictEqual(yes.oai, { oppref: 'opp-1', obref: 'ob-1', ip: '1.2.3.4', ua: 'UA' });
  assert.strictEqual(yes.last.clk, 'openai');
  const no = await buildAttribution({ first: touch, last: touch, marketing: false, oai: { marketing: true, oppref: 'opp-1' } }, ev);
  assert.strictEqual(no.oai, undefined);
  const stale = await buildAttribution({ first: touch, last: touch, marketing: true, oai: { marketing: true, oppref: 'opp-old', oppref_ts: Date.now() - 31 * 864e5 } }, ev);
  assert.strictEqual(stale.oai, undefined);
});

/* ---------- leads ---------- */
const httpEvent = (body) => ({ httpMethod: 'POST', body: JSON.stringify(body), headers: { 'user-agent': 'UA test', 'x-nf-client-connection-ip': '5.6.7.8' } });
test('contact form: lead_created with the browser id, consent only, no name / message', async () => {
  reset();
  const h = F('contact-submit.js').handler;
  const r = await h(httpEvent({ name: 'Sara', email: 'sara@example.com', message: 'Hello, a question about my order', oai: { marketing: true, oppref: 'opp-9', page: '/hikaya/contact.html', lead_id: 'lead_ct_abc123def456' } }));
  assert.strictEqual(JSON.parse(r.body).oai_lead_id, 'lead_ct_abc123def456');
  const c = oaiCalls(); assert.strictEqual(c.length, 1);
  const ev = JSON.parse(c[0].body).events[0];
  assert.strictEqual(ev.type, 'lead_created'); assert.strictEqual(ev.id, 'lead_ct_abc123def456'); assert.strictEqual(ev.oppref, 'opp-9');
  assert.deepStrictEqual(ev.data, { type: 'customer_action' });
  assert.ok(!c[0].body.includes('Sara') && !c[0].body.includes('question'));
  reset();
  const r2 = await h(httpEvent({ name: 'Sara', email: 'sara@example.com', message: 'Hello, a question about my order', oai: { marketing: false } }));
  assert.strictEqual(JSON.parse(r2.body).oai_lead_id, undefined);
  assert.strictEqual(oaiCalls().length, 0);
});

test('newsletter / welcome offer: custom newsletter_signup (never a lead / purchase), NEW subscribers only', async () => {
  reset(); subscribers = new Set();
  const h = F('subscribe-newsletter.js').handler;
  const r = await h(httpEvent({ email: 'New@Example.com', source: 'welcome_popup', oai: { marketing: true, page: '/hikaya/' } }));
  const id = JSON.parse(r.body).oai_lead_id;
  assert.match(id, /^nl_[0-9a-f]{32}$/);
  assert.strictEqual(id, O.newsletterEventId('new@example.com'));
  assert.strictEqual(oaiCalls().length, 1);
  const ev = JSON.parse(oaiCalls()[0].body).events[0];
  assert.strictEqual(ev.type, 'custom'); assert.strictEqual(ev.custom_event_name, 'newsletter_signup'); assert.deepStrictEqual(ev.data, { type: 'custom' });
  assert.strictEqual(ledger['newsletter_signup:' + id].event_type, 'newsletter_signup');
  assert.strictEqual(ledger['lead_created:' + id], undefined);
  calls.length = 0;
  const again = await h(httpEvent({ email: 'new@example.com', oai: { marketing: true } }));
  assert.strictEqual(JSON.parse(again.body).oai_lead_id, undefined);
  assert.strictEqual(oaiCalls().length, 0);
});

test('failed lead: kept for retry, resent unchanged by the sweep, then cleared; never twice', async () => {
  reset(); subscribers = new Set();
  oaiResponse = { status: 502, body: 'bad gateway' };
  const st = await O.sendLeadCreated({ id: 'lead_ct_retry0001abc', kind: 'contact', email: 'a@b.co', oai: { marketing: true, oppref: 'opp-L' }, event: { headers: {} } });
  assert.strictEqual(st, 'failed');
  const row = ledger['lead_created:lead_ct_retry0001abc'];
  assert.strictEqual(row.retry_payload.id, 'lead_ct_retry0001abc');
  assert.ok(!JSON.stringify(row.retry_payload).includes('a@b.co'), 'only the hashed email is stored');
  const firstBody = JSON.parse(oaiCalls()[0].body).events[0];
  oaiResponse = { status: 200, body: '{}' }; calls.length = 0; sweepOrders = [];
  const out = await F('openai-capi-sweep.js')._run();
  assert.strictEqual(out.leads['lead_ct_retry0001abc'], 'validated');
  const resent = JSON.parse(oaiCalls()[0].body).events[0];
  assert.deepStrictEqual(resent, firstBody, 'same id, same timestamp, same data');
  assert.strictEqual(ledger['lead_created:lead_ct_retry0001abc'].retry_payload, null);
  calls.length = 0;
  assert.strictEqual(await O.sendLeadCreated({ id: 'lead_ct_retry0001abc', kind: 'contact', email: 'a@b.co', oai: { marketing: true }, event: { headers: {} } }), 'already:validated');
  assert.strictEqual(oaiCalls().length, 0);
});

test('a rejected lead (payload problem) keeps no payload and is not retried', async () => {
  reset(); oaiResponse = { status: 400, body: '{"error":{"code":"invalid"}}' };
  assert.strictEqual(await O.sendLeadCreated({ id: 'lead_ct_reject0001ab', kind: 'contact', email: 'a@b.co', oai: { marketing: true }, event: { headers: {} } }), 'rejected');
  assert.strictEqual(ledger['lead_created:lead_ct_reject0001ab'].retry_payload, null);
});

test('three event kinds stay distinct; ids cannot cross over', async () => {
  reset();
  assert.strictEqual(O.customerEvent({ kind: 'contact', id: 'lead_ct_abcdefgh12', oai: { marketing: true } }).type, 'lead_created');
  assert.strictEqual(O.customerEvent({ kind: 'newsletter', id: 'nl_abcdefgh12', oai: { marketing: true } }).custom_event_name, 'newsletter_signup');
  assert.strictEqual(O.orderCreatedEvent(baseOrder()).type, 'order_created');
  // A newsletter id can't be sent as an enquiry, nor an enquiry id as a newsletter sign-up.
  assert.strictEqual(await O.sendCustomerEvent({ id: 'nl_abcdefgh12', kind: 'contact', oai: { marketing: true }, event: { headers: {} } }), 'skipped:bad_id');
  assert.strictEqual(await O.sendCustomerEvent({ id: 'lead_ct_abcdefgh12', kind: 'newsletter', oai: { marketing: true }, event: { headers: {} } }), 'skipped:bad_id');
  assert.strictEqual(oaiCalls().length, 0);
});

test('matching data only with marketing consent', () => {
  const withC = O.customerEvent({ kind: 'contact', id: 'lead_ct_abcdefgh12', email: 'a@b.co', oai: { marketing: true, oppref: 'o1' }, ip: '1.2.3.4', ua: 'UA' });
  assert.ok(withC.user && withC.user.emails_sha256 && withC.oppref);
  const without = O.customerEvent({ kind: 'contact', id: 'lead_ct_abcdefgh12', email: 'a@b.co', oai: { marketing: false, oppref: 'o1' }, ip: '1.2.3.4', ua: 'UA' });
  assert.strictEqual(without.user, undefined); assert.strictEqual(without.oppref, undefined);
  const ord = O.orderCreatedEvent(baseOrder({ attribution: { marketing: false, oai: { oppref: 'x' }, meta: { ip: '1.1.1.1' } } }));
  assert.strictEqual(ord.oppref, undefined);
  assert.strictEqual(ord.user, undefined, 'no hashed email / phone / IP without consent');
});

/* ---------- go links ---------- */
test('/go/ links carry oppref to the landing page', async () => {
  const k = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const r = await F('go.js').handler({ queryStringParameters: { c: 'bad code!', oppref: 'opp-77' }, headers: {} });
  assert.strictEqual(r.headers.Location, '/hikaya/?oppref=opp-77');
  process.env.SUPABASE_SERVICE_ROLE_KEY = k;
});

test('ga summary carries the exact minor-unit total for the browser', () => {
  const { gaSummary } = F('_gaSummary.js');
  const g = gaSummary(baseOrder({ amount: 28.5, currency: 'KWD', country: 'Kuwait' }));
  assert.deepStrictEqual(g.oai, { amount_minor: 28500, currency: 'KWD' });
  assert.strictEqual(gaSummary(baseOrder({ order_type: 'test' })).oai, null);
});

(async () => {
  const origWarn = console.warn, origLog = console.log; console.warn = () => {}; console.log = () => {};
  const fails = [];
  for (const [name, fn] of tests) {
    try { await fn(); passed++; } catch (e) { fails.push([name, e]); }
  }
  console.warn = origWarn; console.log = origLog;
  for (const [name, e] of fails) console.log('FAIL', name, '\n  ', e && e.message);
  console.log(`${passed}/${tests.length} server tests passed`);
  process.exit(fails.length ? 1 : 0);
})();
