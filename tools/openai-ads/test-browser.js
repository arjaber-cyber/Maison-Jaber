// ChatGPT Ads browser tests (Dec 2026): real pages in headless Chrome, served locally, with every outside call
// intercepted (a stand-in OpenAI SDK records the oaiq() calls; GA / Meta / TikTok / Clarity load as empty scripts;
// Netlify functions answer with canned replies). Nothing reaches OpenAI or any live system.
//
// Pages are served straight from this repo for https://maison-jaber.com/... (request interception).
//   NODE_PATH=<dir with puppeteer-core> node tools/openai-ads/test-browser.js
'use strict';
const puppeteer = require('puppeteer-core');
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const ORIGIN = 'https://maison-jaber.com';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain' };
function serveLocal(req) {
  let p = decodeURIComponent(new URL(req.url()).pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return req.respond({ status: 404, contentType: 'text/html', body: 'not found' });
  return req.respond({ status: 200, contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
}
const PIXEL = 'pxl_TEST123';
const ACCEPT = { essential: true, analytics: true, marketing: true, ts: 1 };
const REJECT = { essential: true, analytics: false, marketing: false, ts: 1 };

const FAKE_SDK = `(function(){var q=(window.oaiq&&window.oaiq.q)||[];window.__oai=window.__oai||{calls:[]};window.__oai.sdkLoads=(window.__oai.sdkLoads||0)+1;
function h(){var a=[].slice.call(arguments);window.__oai.calls.push(JSON.parse(JSON.stringify(a)));
 if(a[0]==='init'){var o=new URLSearchParams(location.search).get('oppref');window.__oai.initOppref=o;if(o)document.cookie='__oppref='+encodeURIComponent(o)+';path=/';if(!/__obref=/.test(document.cookie))document.cookie='__obref=ob_test_123;path=/';}
 if(a[0]==='consent'&&a[1]===false){document.cookie='__oppref=;Max-Age=0;path=/';document.cookie='__obref=;Max-Age=0;path=/';}}
window.oaiq=h;q.forEach(function(x){h.apply(null,[].slice.call(x));});})();`;

const results = [];
const check = (name, fn) => { try { fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message]); } };

async function newPage(browser, { consent, mobile, log, browserPixel = true, restore = true }) {
  const ctx = await browser.createBrowserContext(); // fresh storage / cookies per journey
  const page = await ctx.newPage();
  if (mobile) await page.emulate(puppeteer.KnownDevices['iPhone 13']);
  else await page.setViewport({ width: 1366, height: 900 });
  await page.evaluateOnNewDocument((consent, pixel, bp, rs) => {
    window.HIKAYA_OPENAI_PIXEL_ID = pixel; window.HIKAYA_OPENAI_BROWSER_PIXEL = bp; window.HIKAYA_OPENAI_OPPREF_RESTORE = rs;
    try { if (consent && !sessionStorage.getItem('__set')) { localStorage.setItem('hikaya_consent_v1', JSON.stringify(consent)); sessionStorage.setItem('__set', '1'); } } catch (e) {}
    try { localStorage.setItem('hikaya_nocount', '1'); } catch (e) {}
  }, consent || null, PIXEL, browserPixel, restore);
  await page.setRequestInterception(true);
  page.on('request', req => {
    const u = req.url();
    log.push({ url: u, method: req.method(), body: req.postData() || null });
    if (u.startsWith('https://bzrcdn.openai.com/')) return req.respond({ status: 200, contentType: 'application/javascript', body: FAKE_SDK });
    if (u.startsWith('https://bzr.openai.com/')) return req.respond({ status: 500, body: 'browser must never call the Conversions API' });
    if (/googletagmanager|google-analytics|facebook\.net|facebook\.com|tiktok|clarity\.ms|fonts\.g|gstatic|tabby|tamara|ziina|googleapis|instagram|supabase/.test(u)) {
      return req.respond({ status: 200, contentType: /\.css|fonts\.googleapis/.test(u) ? 'text/css' : 'application/javascript', body: '' });
    }
    if (u.includes('/.netlify/functions/')) {
      const fn = u.split('/.netlify/functions/')[1].split('?')[0];
      let body = {};
      try { body = JSON.parse(req.postData() || '{}'); } catch (e) {}
      if (fn === 'get-stories') return req.respond({ status: 404, body: '' });
      if (fn === 'contact-submit') return req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(body.oai && body.oai.marketing ? { success: true, oai_lead_id: body.oai.lead_id } : { success: true }) });
      if (fn === 'subscribe-newsletter') return req.respond({ status: 200, contentType: 'application/json', body: JSON.stringify(body.oai && body.oai.marketing ? { success: true, oai_lead_id: 'nl_0123456789abcdef0123456789abcdef' } : { success: true }) });
      return req.respond({ status: 200, contentType: 'application/json', body: '{}' });
    }
    if (!u.startsWith(ORIGIN)) return req.respond({ status: 200, body: '' });
    serveLocal(req);
  });
  page.on('pageerror', e => log.push({ pageerror: String(e && e.message) }));
  return page;
}
const oai = page => page.evaluate(() => (window.__oai ? window.__oai : { calls: [], sdkLoads: 0 }));
const measures = (o, name) => o.calls.filter(c => c[0] === 'measure' && (!name || c[1] === name));
const sdkRequests = log => log.filter(r => r.url && r.url.startsWith('https://bzrcdn.openai.com/')).length;
const wait = ms => new Promise(r => setTimeout(r, ms));
async function go(page, path) { await page.goto(ORIGIN + path, { waitUntil: 'domcontentloaded' }); await wait(1600); }

(async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: true,
    args: ['--no-sandbox'],
  });

  /* 1. EN desktop: ChatGPT ad landing, no choice yet -> nothing; accept on a later page -> Pixel with the oppref */
  {
    const log = []; const page = await newPage(browser, { log });
    await go(page, '/hikaya/?oppref=opp.TEST-1~a&utm_source=chatgpt&utm_medium=cpc&utm_campaign=xmas');
    const st = await page.evaluate(() => ({ url: location.href, oai: localStorage.getItem('hikaya_oai_v1'), attr: JSON.parse(localStorage.getItem('hikaya_attr_v1') || 'null') }));
    check('EN landing: no consent -> SDK not requested', () => assert.strictEqual(sdkRequests(log), 0));
    check('EN landing: oppref saved on the device, unmodified', () => assert.strictEqual(JSON.parse(st.oai).opr, 'opp.TEST-1~a'));
    check('EN landing: tags removed from the address bar', () => assert.ok(!/oppref|utm_/.test(st.url), st.url));
    check('EN landing: UTM tracking preserved (attribution touch)', () => { assert.strictEqual(st.attr.last.src, 'chatgpt'); assert.strictEqual(st.attr.last.cmp, 'xmas'); });
    check('EN landing: ChatGPT click recognised (clk openai)', () => assert.strictEqual(st.attr.last.clk, 'openai'));
    await go(page, '/hikaya/stories.html');
    check('Navigation: still nothing before consent', () => assert.strictEqual(sdkRequests(log), 0));
    // Accept in the banner (desktop shows it straight away).
    await page.waitForSelector('#hikaya-consent-accept', { timeout: 5000 });
    await page.click('#hikaya-consent-accept'); await wait(1600);
    const o = await oai(page);
    const urlAfter = await page.evaluate(() => location.href);
    check('Accept later: SDK loaded once', () => assert.strictEqual(sdkRequests(log), 1));
    check('Accept later: init once with the Pixel ID', () => { const i = o.calls.filter(c => c[0] === 'init'); assert.strictEqual(i.length, 1); assert.strictEqual(i[0][1].pixelId, PIXEL); });
    check('Accept later: consent(true) before init', () => { const ci = o.calls.findIndex(c => c[0] === 'consent' && c[1] === true), ii = o.calls.findIndex(c => c[0] === 'init'); assert.ok(ci >= 0 && ci < ii); });
    check('Accept later: Pixel saw the saved oppref', () => assert.strictEqual(o.initOppref, 'opp.TEST-1~a'));
    check('Accept later: oppref removed from the address bar again', () => assert.ok(!/oppref/.test(urlAfter), urlAfter));
    check('Accept later: page_viewed sent', () => assert.strictEqual(measures(o, 'page_viewed').length, 1));
    // Duplicate consent events must not re-initialise.
    await page.evaluate(() => { document.dispatchEvent(new CustomEvent('hikaya:consentchange')); document.dispatchEvent(new CustomEvent('hikaya:consentchange')); });
    await wait(300);
    const o2 = await oai(page);
    check('No duplicate initialisation', () => { assert.strictEqual(o2.calls.filter(c => c[0] === 'init').length, 1); assert.strictEqual(measures(o2, 'page_viewed').length, 1); assert.strictEqual(sdkRequests(log), 1); });
    // Regression: GA / Meta still load with consent.
    check('GA4 still loads', () => assert.ok(log.some(r => /googletagmanager\.com\/gtag\/js\?id=G-5L1750Y0YL/.test(r.url))));
    check('Meta Pixel still loads', () => assert.ok(log.some(r => /connect\.facebook\.net\/en_US\/fbevents\.js/.test(r.url))));
    check('Browser never calls the Conversions API', () => assert.ok(!log.some(r => r.url && r.url.startsWith('https://bzr.openai.com/'))));
    check('No page errors (EN flow)', () => assert.deepStrictEqual(log.filter(r => r.pageerror).map(r => r.pageerror), []));

    /* Lead: contact form, same id browser + server */
    await go(page, '/hikaya/contact.html');
    const ids = await page.evaluate(() => Array.from(document.querySelectorAll('#contact-form input, #contact-form textarea, form input, form textarea')).map(e => e.id || e.name));
    await page.evaluate(() => {
      const f = document.getElementById('cform');
      const set = (sel, v) => { const el = f.querySelector(sel); if (el) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('#contact-name', 'Test Parent'); set('#contact-email', 'parent@example.com'); set('#contact-message', 'Hello, I have a question about delivery to Riyadh');
      f.requestSubmit ? f.requestSubmit() : f.submit();
    });
    await wait(1500);
    const req = log.filter(r => r.url && r.url.includes('/contact-submit')).pop();
    const sent = req ? JSON.parse(req.body) : null;
    const o3 = await oai(page);
    const lead = measures(o3, 'lead_created')[0];
    check('Contact: form sends the OpenAI context with a lead id', () => { assert.ok(sent, 'no request; fields ' + ids); assert.strictEqual(sent.oai.marketing, true); assert.match(sent.oai.lead_id, /^lead_ct_/); assert.strictEqual(sent.oai.oppref, 'opp.TEST-1~a'); assert.strictEqual(sent.oai.obref, 'ob_test_123'); });
    check('Contact: Pixel lead_created uses the same id as the server', () => { assert.ok(lead); assert.strictEqual(lead[3].event_id, sent.oai.lead_id); assert.deepStrictEqual(lead[2], { type: 'customer_action' }); });

    /* Withdraw consent: Pixel told, cookies + saved oppref removed */
    await page.evaluate(() => { localStorage.setItem('hikaya_consent_v1', JSON.stringify({ essential: true, analytics: true, marketing: false, ts: 2 })); document.dispatchEvent(new CustomEvent('hikaya:consentchange')); });
    await wait(300);
    const o4 = await oai(page);
    const after = await page.evaluate(() => ({ c: document.cookie, s: localStorage.getItem('hikaya_oai_v1') }));
    check('Withdraw: oaiq("consent", false) called', () => assert.ok(o4.calls.some(c => c[0] === 'consent' && c[1] === false)));
    check('Withdraw: __oppref / __obref cookies and saved oppref gone', () => { assert.ok(!/__oppref|__obref/.test(after.c), after.c); assert.strictEqual(after.s, null); });
    await page.evaluate(() => window.hikayaTrackEvent('view_item', { currency: 'AED', value: 169, items: [{ item_id: 'x', item_name: 'X', price: 169, quantity: 1 }] }));
    await wait(200);
    check('Withdraw: no further events', () => assert.strictEqual(measures(o4, 'contents_viewed').length, 0));
    await page.close();
  }

  /* 2. AR mobile: consent already given; story view, WhatsApp, add to cart (private page), checkout, purchase */
  {
    const log = []; const page = await newPage(browser, { consent: ACCEPT, mobile: true, log });
    await go(page, '/hikaya/?lang=ar&oppref=opp-AR-2');
    let o = await oai(page);
    const st = await page.evaluate(() => ({ lang: document.documentElement.lang, url: location.href }));
    check('AR mobile: page in Arabic', () => assert.strictEqual(st.lang, 'ar'));
    check('AR mobile: Pixel read oppref straight from the landing URL', () => assert.strictEqual(o.initOppref, 'opp-AR-2'));
    check('AR mobile: oppref removed after the Pixel read it', () => assert.ok(!/oppref/.test(st.url), st.url));
    check('AR mobile: page_viewed', () => assert.strictEqual(measures(o, 'page_viewed').length, 1));

    await go(page, '/hikaya/story.html?s=christmas-tree-door&lang=ar');
    await wait(800);
    o = await oai(page);
    const cv = measures(o, 'contents_viewed')[0];
    check('AR mobile: contents_viewed on the story page, amount in minor units', () => { assert.ok(cv, JSON.stringify(o.calls)); assert.strictEqual(cv[2].type, 'contents'); assert.ok(Number.isInteger(cv[2].amount) && cv[2].amount > 0); assert.match(cv[2].currency, /^[A-Z]{3}$/); assert.strictEqual(cv[2].contents[0].id, 'christmas-tree-door'); assert.ok(cv[3].event_id); });
    check('AR mobile: no init on a second page beyond one per page', () => assert.strictEqual(o.calls.filter(c => c[0] === 'init').length, 1));

    // WhatsApp: any real wa.me link (a link added the way the site's own links are).
    await page.evaluate(() => { const a = document.createElement('a'); a.href = 'https://wa.me/971508011769?text=hi'; a.id = 'wa-test'; a.target = '_blank'; a.textContent = 'wa'; a.addEventListener('click', e => e.preventDefault()); document.body.appendChild(a); });
    await page.evaluate(() => document.getElementById('wa-test').click()); await wait(200);
    // The "Ask us" opener (data-wa-bound) only opens our sheet: not a WhatsApp click.
    await page.evaluate(() => { const a = document.createElement('a'); a.href = 'https://wa.me/971508011769'; a.id = 'wa-opener'; a.dataset.waBound = '1'; a.textContent = 'ask'; a.addEventListener('click', e => e.preventDefault()); document.body.appendChild(a); });
    await page.evaluate(() => document.getElementById('wa-opener').click()); await wait(200);
    o = await oai(page);
    const wa = measures(o, 'custom');
    check('WhatsApp: one custom whatsapp_click per real WhatsApp tap', () => { assert.strictEqual(wa.length, 1); assert.deepStrictEqual(wa[0][2], { type: 'custom' }); assert.strictEqual(wa[0][3].custom_event_name, 'whatsapp_click'); assert.ok(wa[0][3].event_id); });

    // Add to cart happens on personalize.html (child name / photo page): no Pixel there; sent from the next page.
    await go(page, '/hikaya/personalize.html?s=christmas-tree-door&lang=ar');
    await page.evaluate(() => { try { window.hikayaCart.addToCart({ id: 'it1', story: 'The Christmas Tree Door', slug: 'christmas-tree-door', childName: 'Hadi', ageEdition: '4-6', bookLanguage: 'ar' }); } catch (e) {} });
    await page.evaluate(() => window.hikayaTrackEvent('add_to_cart', { story: 'christmas-tree-door', currency: 'SAR', value: 169, items: [{ item_id: 'christmas-tree-door', item_name: 'The Christmas Tree Door', price: 169, quantity: 1 }] }));
    const onPersonalize = await oai(page);
    const sdkOnPersonalize = log.filter(r => r.url && r.url.startsWith('https://bzrcdn.openai.com/') ).length;
    check('Private page (personalize): Pixel not loaded there', () => assert.strictEqual(onPersonalize.sdkLoads || 0, 0));
    await go(page, '/hikaya/book-added.html?lang=ar');
    o = await oai(page);
    const ia = measures(o, 'items_added')[0];
    check('items_added sent from the next page, SAR minor units', () => { assert.ok(ia, JSON.stringify(o.calls)); assert.strictEqual(ia[2].amount, 16900); assert.strictEqual(ia[2].currency, 'SAR'); assert.strictEqual(ia[2].contents[0].amount, 16900); });
    check('items_added carries no child data', () => assert.ok(!/childName|photo|dedication/i.test(JSON.stringify(ia))));

    // checkout_started: fired as the shopper leaves for checkout, sent on checkout.html.
    await page.evaluate(() => window.hikayaTrackEvent('begin_checkout', { currency: 'KWD', value: 28.5, items: [{ item_id: 'a', item_name: 'A', price: 14.25, quantity: 2 }] }));
    await go(page, '/hikaya/checkout.html?lang=ar');
    o = await oai(page);
    const cs = measures(o, 'checkout_started')[0];
    check('checkout_started on checkout page, KWD 3-decimal minor units', () => { assert.ok(cs, JSON.stringify(o.calls)); assert.strictEqual(cs[2].amount, 28500); assert.strictEqual(cs[2].contents[0].amount, 14250); assert.strictEqual(cs[2].contents[0].quantity, 2); });

    // Purchase: only from a server-confirmed summary; refresh / repeat never duplicates.
    const summary = { confirmed: true, kind: 'purchase', transaction_id: 'HK-55556666', value: 338, currency: 'SAR', coupon: null, shipping: 30, items: [{ item_id: 'christmas-tree-door', item_name: 'The Christmas Tree Door', price: 154, quantity: 1 }, { item_id: 'to-the-rescue', item_name: 'To the Rescue', price: 154, quantity: 1 }], oai: { amount_minor: 33800, currency: 'SAR' } };
    await page.evaluate(s => window.hikayaTrackPurchase(s), summary); await wait(300);
    await page.evaluate(s => window.hikayaTrackPurchase(s), summary); await wait(300);
    o = await oai(page);
    const oc = measures(o, 'order_created');
    check('order_created once, order number as event_id, exact server total', () => { assert.strictEqual(oc.length, 1); assert.strictEqual(oc[0][3].event_id, 'HK-55556666'); assert.strictEqual(oc[0][2].amount, 33800); assert.strictEqual(oc[0][2].currency, 'SAR'); assert.strictEqual(oc[0][2].contents.length, 2); });
    const others = await page.evaluate(() => ({
      fb: (window.fbq && window.fbq.queue || []).map(a => Array.from(a)).filter(a => a[0] === 'track' && a[1] === 'Purchase'),
      ga: (window.dataLayer || []).map(a => Array.from(a)).filter(a => a[0] === 'event' && a[1] === 'purchase'),
    }));
    check('Regression: Meta Purchase still sent once with the order number as eventID', () => { assert.strictEqual(others.fb.length, 1); assert.strictEqual(others.fb[0][3].eventID, 'HK-55556666'); });
    check('Regression: GA4 purchase still sent with transaction_id', () => { assert.ok(others.ga.length >= 1); assert.strictEqual(others.ga[0][2].transaction_id, 'HK-55556666'); assert.strictEqual(others.ga[0][2].value, 338); });
    await page.reload({ waitUntil: 'domcontentloaded' }); await wait(1500);
    await page.evaluate(s => window.hikayaTrackPurchase(s), summary); await wait(300);
    o = await oai(page);
    check('Refresh / payment-return revisit: no second order_created', () => assert.strictEqual(measures(o, 'order_created').length, 0));
    // A non-confirmed / test / complimentary order never becomes order_created.
    await page.evaluate(() => { window.hikayaTrackPurchase({ confirmed: false, kind: 'purchase', transaction_id: 'HK-70000001', value: 169, currency: 'AED', items: [] }); window.hikayaTrackPurchase({ confirmed: true, kind: 'none', transaction_id: 'HK-70000002', value: 169, currency: 'AED', items: [] }); window.hikayaTrackPurchase({ confirmed: true, kind: 'complimentary', transaction_id: 'HK-70000003', value: 0, currency: 'AED', items: [] }); });
    await wait(300);
    o = await oai(page);
    check('Unconfirmed / test / free orders: no order_created', () => assert.strictEqual(measures(o, 'order_created').length, 0));
    check('No page errors (AR mobile flow)', () => assert.deepStrictEqual(log.filter(r => r.pageerror).map(r => r.pageerror), []));
    await page.close();
  }

  /* 3. Refused cookies: nothing loads, oppref is not kept */
  {
    const log = []; const page = await newPage(browser, { consent: REJECT, log });
    await go(page, '/hikaya/?oppref=opp-NO');
    const st = await page.evaluate(() => ({ s: localStorage.getItem('hikaya_oai_v1'), ctx: window.hikayaOaiContext('ct'), url: location.href }));
    await page.evaluate(() => window.hikayaTrackEvent('view_item', { currency: 'AED', value: 169, items: [] }));
    check('Refused: SDK never requested', () => assert.strictEqual(sdkRequests(log), 0));
    check('Refused: oppref not stored, removed from URL', () => { assert.strictEqual(st.s, null); assert.ok(!/oppref/.test(st.url)); });
    check('Refused: lead context says no marketing consent', () => assert.deepStrictEqual(st.ctx, { marketing: false }));
    const q = await page.evaluate(() => sessionStorage.getItem('hk_oai_q_v1'));
    check('Refused: nothing queued for later', () => assert.strictEqual(q, null));
    await page.close();
  }

  /* 4. EN mobile newsletter (footer) lead + adults landing page WhatsApp, Pixel ID unset = fully off */
  {
    const log = []; const page = await newPage(browser, { consent: ACCEPT, mobile: true, log });
    await go(page, '/hikaya/personalised-storybooks-for-adults.html?oppref=opp-ADULT');
    let o = await oai(page);
    check('Adults page: Pixel loads (page_viewed)', () => assert.strictEqual(measures(o, 'page_viewed').length, 1));
    const wa = await page.$('a[href*="wa.me"]');
    if (wa) { await page.evaluate(a => a.addEventListener('click', e => e.preventDefault()), wa); await wa.click(); await wait(200); }
    o = await oai(page);
    check('Adults page: WhatsApp start tracked', () => assert.strictEqual(measures(o, 'custom').length, 1));
    await go(page, '/hikaya/');
    const hasForm = await page.$('#foot-news');
    if (hasForm) {
      await page.evaluate(() => { const f = document.querySelector('#foot-news'); f.querySelector('input[type=email]').value = 'new@example.com'; f.requestSubmit(); });
      await wait(1000);
      o = await oai(page);
      const ld = measures(o, 'custom').filter(c => c[3].custom_event_name === 'newsletter_signup')[0];
      const req = log.filter(r => r.url && r.url.includes('/subscribe-newsletter')).pop();
      check('Newsletter: custom newsletter_signup with the server id, never lead_created', () => { assert.strictEqual(JSON.parse(req.body).oai.marketing, true); assert.ok(ld); assert.strictEqual(ld[3].event_id, 'nl_0123456789abcdef0123456789abcdef'); assert.strictEqual(measures(o, 'lead_created').length, 0); });
    } else results.push(['SKIP', 'Newsletter footer form not on this page']);
    await page.close();

    const log2 = []; const p2 = await (await browser.createBrowserContext()).newPage();
    await p2.setRequestInterception(true);
    p2.on('request', req => { log2.push({ url: req.url() }); if (!req.url().startsWith(ORIGIN)) return req.respond({ status: 200, body: '' }); if (req.url().includes('/.netlify/functions/')) return req.respond({ status: 200, body: '{}' }); serveLocal(req); });
    await p2.evaluateOnNewDocument(c => localStorage.setItem('hikaya_consent_v1', JSON.stringify(c)), ACCEPT);
    await p2.goto(ORIGIN + '/hikaya/?oppref=opp-OFF', { waitUntil: 'domcontentloaded' }); await wait(1500);
    check('Shipped config (Pixel ID set, browser Pixel OFF): OpenAI SDK never requested', () => assert.strictEqual(sdkRequests(log2), 0));
    const shipped = await p2.evaluate(() => window.HIKAYA_ANALYTICS_CONFIG.OPENAI_PIXEL_ID);
    check('Shipped config: OPENAI_PIXEL_ID is the Ads Manager Pixel ID, no API key anywhere in analytics.js', () => { assert.strictEqual(shipped, '1xX52JDsuebzbyBzbLWnfv'); const src = fs.readFileSync(path.join(__dirname, '../../analytics.js'), 'utf8'); assert.ok(!/OPENAI_CAPI_KEY\s*[:=]\s*['"][^'"]+/.test(src)); assert.ok(!/\bsk-[A-Za-z0-9_-]{16,}/.test(src)); });
    const flags = await p2.evaluate(() => [window.HIKAYA_ANALYTICS_CONFIG.OPENAI_BROWSER_PIXEL, window.HIKAYA_ANALYTICS_CONFIG.OPENAI_OPPREF_RESTORE]);
    check('Shipped config: browser Pixel and oppref restore both OFF', () => assert.deepStrictEqual(flags, [false, false]));
    await p2.close();
  }

  /* 6. As configured now: Pixel ID set, browser Pixel OFF (server-only mode) */
  {
    const log = []; const page = await newPage(browser, { consent: ACCEPT, log, browserPixel: false, restore: false });
    await go(page, '/hikaya/?oppref=opp-SRV');
    await page.evaluate(() => window.hikayaTrackEvent('view_item', { currency: 'AED', value: 169, items: [] }));
    const st = await page.evaluate(() => ({ url: location.href, ctx: window.hikayaOaiContext('ct'), attr: window.hikayaAttribution(), q: sessionStorage.getItem('hk_oai_q_v1') }));
    check('Server-only: no OpenAI script, nothing queued', () => { assert.strictEqual(sdkRequests(log), 0); assert.strictEqual(st.q, null); });
    check('Server-only: oppref still removed from URL and kept for the server', () => { assert.ok(!/oppref/.test(st.url)); assert.strictEqual(st.ctx.oppref, 'opp-SRV'); assert.strictEqual(st.attr.oai.oppref, 'opp-SRV'); assert.strictEqual(st.ctx.marketing, true); });
    check('Server-only: lead id still generated for the server', () => assert.match(st.ctx.lead_id, /^lead_ct_/));
    await page.close();
  }

  /* 7. Browser Pixel ON but oppref restore OFF: a later accept never edits the address bar */
  {
    const log = []; const page = await newPage(browser, { log, restore: false });
    await go(page, '/hikaya/?oppref=opp-NORESTORE'); await go(page, '/hikaya/stories.html');
    await page.waitForSelector('#hikaya-consent-accept', { timeout: 5000 });
    const urls = [];
    await page.exposeFunction('__u', u => urls.push(u));
    await page.evaluate(() => { const r = history.replaceState; history.replaceState = function (s, t, u) { window.__u(String(u)); return r.apply(this, arguments); }; });
    await page.click('#hikaya-consent-accept'); await wait(1600);
    const o = await oai(page);
    check('Restore off: Pixel loads without oppref put back in the URL', () => { assert.strictEqual(measures(o, 'page_viewed').length, 1); assert.strictEqual(o.initOppref, null); assert.ok(!urls.some(u => /oppref/.test(u)), urls.join(' ')); });
    await page.close();
  }

  /* 5. Front door forwards oppref + UTMs to the shop */
  {
    const log = []; const page = await newPage(browser, { log });
    await page.goto(ORIGIN + '/?oppref=opp-ROOT&utm_source=chatgpt', { waitUntil: 'domcontentloaded' });
    const hrefs = await page.$$eval('a.enter, a.ar-link', as => as.map(a => a.getAttribute('href')));
    check('Root page: Enter links carry oppref + utm', () => { assert.ok(hrefs.every(h => /oppref=opp-ROOT/.test(h) && /utm_source=chatgpt/.test(h)), hrefs.join(' ')); assert.ok(hrefs.some(h => /lang=ar/.test(h))); });
    await page.close();
  }

  await browser.close();
  for (const r of results) console.log(r.join('  '));
  const fails = results.filter(r => r[0] === 'FAIL').length;
  console.log(`\n${results.filter(r => r[0] === 'PASS').length} passed, ${fails} failed, ${results.filter(r => r[0] === 'SKIP').length} skipped`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
