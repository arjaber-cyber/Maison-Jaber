/* Hikaya by Maison Jaber — shared analytics loader.
   Include with: <script src="/analytics.js" defer></script>
   Load consent.js BEFORE this file on every page.

   SETUP (one-time):
     1. GA4 property "Hikaya - maison-jaber.com" (account: Maison Jaber).
        Microsoft Clarity project "Hikaya - maison-jaber.com" (heatmaps +
        session recordings). Both IDs are set below.
     2. Create a Meta Pixel at business.facebook.com/events_manager, get
        your Pixel ID (a plain number).
     3. Replace the two placeholder IDs below with your real ones.
     4. That's it — every page that includes this file will start tracking
        page views automatically, plus the key conversion events already
        wired up on Personalize and Checkout (see trackEvent() calls in
        those pages).

   Until you replace the placeholders, this file loads but sends nothing
   (it checks for the literal placeholder strings and skips loading the
   real GA/Pixel scripts), so there's no broken network requests or errors
   in the meantime.

   CONSENT (Google Consent Mode v2, advanced, Nov 2026): Google's tag loads on every page, but
   until the visitor accepts it runs with all Google consent set to "denied": no cookies are
   written or read, and Google only receives cookieless signals it uses for modelled reporting
   and modelled Google Ads conversions. "Analytics" in the banner grants analytics_storage;
   "Marketing" grants ad_storage, ad_user_data and ad_personalization. A choice made later in
   the visit is passed to Google immediately. Clarity and the Meta Pixel still load only after
   their category is accepted.
*/

window.HIKAYA_ANALYTICS_CONFIG = {
  GA_MEASUREMENT_ID: 'G-5L1750Y0YL',   // GA4: Hikaya - maison-jaber.com
  CLARITY_PROJECT_ID: 'yu5qjkitji',    // Microsoft Clarity: Hikaya - maison-jaber.com
  META_PIXEL_ID: '1930982764729279',   // Meta Pixel: dataset "Hikaya Website Pixel" (hikaya.mj portfolio, linked to ad account 1122959500180477)
  TIKTOK_PIXEL_ID: '',                 // <-- TikTok Pixel ID (Events Manager); empty = TikTok Pixel off
  // ChatGPT Ads Measurement Pixel (Dec 2026): Pixel ID from ChatGPT Ads Manager > Conversions. Public value; it must
  // equal the server's OPENAI_PIXEL_ID env var (Netlify), which the Conversions API uses. Empty = OpenAI Pixel off.
  // The Conversions API key is NEVER put here or in any page: it only lives in Netlify as OPENAI_CAPI_KEY.
  OPENAI_PIXEL_ID: '1xX52JDsuebzbyBzbLWnfv',
  // Browser Pixel switch (Dec 2026). OFF = server-only mode: the Conversions API still reports confirmed orders and
  // leads (with the saved oppref, marketing consent only), but no OpenAI script loads in the browser. Kept OFF because
  // the Pixel's automatic advanced matching has no documented way to turn it off: turn ON only once that is approved.
  OPENAI_BROWSER_PIXEL: false,
  // Put a saved oppref back in the address bar for the Pixel when cookies were accepted on a later page. Not a
  // documented Pixel feature: leave OFF unless it is confirmed in an Ads Manager Pixel test session.
  OPENAI_OPPREF_RESTORE: false,
};

(function () {
  /* Privacy (Nov 2026): a saved-order link (cart.html?resume=<private token>) must never reach
     Google Analytics, Clarity or Meta. Move the token out of the address bar into this tab's
     sessionStorage before anything reads the URL; recovery.js picks it up from there. */
  try {
    const u = new URL(location.href);
    const tok = u.searchParams.get('resume');
    if (tok) {
      try { sessionStorage.setItem('hk_resume_pending', tok); } catch (e) {}
      u.searchParams.delete('resume');
      history.replaceState(history.state, '', u.pathname + (u.search || '') + u.hash);
    }
  } catch (e) {}
  const cfg = window.HIKAYA_ANALYTICS_CONFIG;
  const gaConfigured = cfg.GA_MEASUREMENT_ID && cfg.GA_MEASUREMENT_ID !== 'G-XXXXXXXXXX';
  const pixelConfigured = cfg.META_PIXEL_ID && cfg.META_PIXEL_ID !== '000000000000000';
  const clarityConfigured = !!cfg.CLARITY_PROJECT_ID;
  let gaLoaded = false;
  const earlyEvents = []; // GA events fired before consent, replayed if GA loads later
  let pixelLoaded = false;
  // TikTok Pixel (Nov 2026): same rules as the Meta Pixel (marketing consent only, same shop events).
  const ttConfigured = !!(cfg.TIKTOK_PIXEL_ID && /^[A-Z0-9]{10,}$/i.test(cfg.TIKTOK_PIXEL_ID));
  let ttLoaded = false;
  const TT_EVENTS = { view_item: 'ViewContent', add_to_cart: 'AddToCart', begin_checkout: 'InitiateCheckout', add_payment_info: 'AddPaymentInfo', sign_up: 'CompleteRegistration' };
  function ttParams(p) {
    p = p || {};
    const items = Array.isArray(p.items) ? p.items : [];
    const out = { currency: p.currency, value: p.value, content_type: 'product' };
    if (items.length) out.contents = items.map(function (i) { return { content_id: i.item_id, content_name: i.item_name, quantity: i.quantity || 1, price: i.price }; });
    return out;
  }
  let clarityLoaded = false;
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  // Internal / personal-document pages are never tracked.
  const untracked = /^(admin|invoice)(\.html)?$/.test(page); // also /hikaya/admin without .html

  /* ---------- ChatGPT Ads: OpenAI Measurement Pixel (Dec 2026) ----------
     Docs: developers.openai.com/ads/measurement-pixel, /ads/supported-events, /ads/conversion-tracking
     - Loads only when OPENAI_PIXEL_ID is set AND the visitor accepted Marketing cookies (same as the Meta Pixel).
       Before that nothing is loaded and nothing is sent; a refusal or withdrawal calls oaiq('consent', false),
       which removes the Pixel's __oppref / __obref cookies, and we also forget the saved oppref.
     - Initialised once per page (guard on window.__hkOaiInit), whatever calls loadOpenAI().
     - Not loaded on pages where a child's name / photo or account details are typed or shown (OAI_PRIVATE), so
       the Pixel's automatic matching can never see them. Events that happen there (add to cart) are kept for this
       tab and sent from the next page, with the same event id.
     - Events: page_viewed, contents_viewed (story page), items_added, checkout_started, lead_created (contact-form
       enquiries only), custom newsletter_signup (newsletter / welcome offer; never a lead), both with the server's id, order_created (server-confirmed paid orders only, order
       number as event_id = the Conversions API id), custom whatsapp_click (any real WhatsApp link).
     - Amounts are integers in the currency's minor unit (AED/SAR/QAR 2 decimals, KWD/BHD/OMR 3).
     - oppref: saved on landing on this device (30 days, like the Pixel's own cookie) so a ChatGPT ad click is kept
       through navigation, payment redirects and checkout; sent to OpenAI only with marketing consent.
     - Debug: open any page with ?oai_debug=1 (this tab only) to turn on the Pixel's console logging. */
  var OAI_KEY = 'hikaya_oai_v1', OAI_Q = 'hk_oai_q_v1', OAI_SENT = 'hk_oai_sent_orders';
  var OAI_PRIVATE = /^(personalize|cover-preview|free-cover-preview|add-photo|account|login|track-order|feedback|invoice|admin|data-deletion)(\.html)?$/;
  var OAI_MINOR = { AED: 2, SAR: 2, QAR: 2, KWD: 3, BHD: 3, OMR: 3, USD: 2, EUR: 2 };
  var OAI_TOKEN = /^[\x21-\x7e]{1,1024}$/;
  var oaiLoaded = false, oaiScriptReady = false, oaiConsentOff = false;
  function oaiPixelId() { var id = String(window.HIKAYA_OPENAI_PIXEL_ID || (cfg && cfg.OPENAI_PIXEL_ID) || '').trim(); return /^[A-Za-z0-9_-]{4,80}$/.test(id) ? id : ''; }
  function oaiConfigured() { return !!oaiPixelId(); }
  // The browser Pixel itself: needs the Pixel ID AND the explicit switch (automatic advanced matching approved).
  function oaiBrowserOn() { return oaiConfigured() && (window.HIKAYA_OPENAI_BROWSER_PIXEL === true || cfg.OPENAI_BROWSER_PIXEL === true); }
  function oaiRestoreOn() { return window.HIKAYA_OPENAI_OPPREF_RESTORE === true || cfg.OPENAI_OPPREF_RESTORE === true; }
  function oaiPrivatePage() { return OAI_PRIVATE.test(page); }
  function oaiWillLoadHere() { return !untracked && oaiBrowserOn() && !oaiPrivatePage() && hasConsent('marketing'); }
  // The SDK script has really loaded (or failed / timed out): only then are queued events handed over, so a page
  // change right after can't lose them in the loader's in-page queue.
  function oaiReady() { return oaiLoaded && oaiScriptReady && typeof window.oaiq === 'function'; }
  function oaiDone(e) { return !!(e.oa || e.ev !== 'purchase' || !oaiBrowserOn()); }
  function oaiRefused() { try { var c = window.hikayaConsent && window.hikayaConsent(); return !!(c && c.marketing === false); } catch (e) { return false; } }
  function oaiId(prefix) {
    var a = new Uint8Array(12), s = '';
    try { (window.crypto || window.msCrypto).getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); }
    for (var j = 0; j < a.length; j++) s += ('0' + a[j].toString(16)).slice(-2);
    return prefix + '_' + Date.now().toString(36) + s;
  }
  function oaiMinor(value, currency) {
    var cur = String(currency || '').toUpperCase(), d = OAI_MINOR[cur], n = Number(value);
    if (d == null || !isFinite(n) || n < 0) return null;
    var parts = n.toFixed(d).split('.');
    return parseInt(parts[0] + (parts[1] || ''), 10);
  }
  function oaiSaved() {
    try { var v = JSON.parse(localStorage.getItem(OAI_KEY) || 'null'); if (v && v.opr && Date.now() - (v.ts || 0) < 30 * 864e5) return v; } catch (e) {}
    return null;
  }
  // Landing with ?oppref=...: remember it on this device (unless Marketing cookies were refused).
  function oaiCaptureOppref() {
    try {
      var q = new URLSearchParams(location.search);
      if (q.get('oai_debug') === '1') sessionStorage.setItem('hk_oai_debug', '1');
      var v = q.get('oppref');
      if (untracked || !v || !OAI_TOKEN.test(v) || oaiRefused()) return;
      localStorage.setItem(OAI_KEY, JSON.stringify({ opr: v, ts: Date.now() }));
    } catch (e) {}
  }
  function oaiForget() {
    try { localStorage.removeItem(OAI_KEY); sessionStorage.removeItem(OAI_Q); } catch (e) {}
    ['__oppref', '__obref'].forEach(function (n) {
      var host = location.hostname, base = host.split('.').slice(-2).join('.');
      [host, '.' + host, base, '.' + base].forEach(function (d) { document.cookie = n + '=; Max-Age=0; path=/; domain=' + d + '; SameSite=Lax'; });
      document.cookie = n + '=; Max-Age=0; path=/; SameSite=Lax';
    });
  }
  function oaiConsentChanged() {
    if (hasConsent('marketing')) {
      if (oaiReady() && oaiConsentOff) { window.oaiq('consent', true); oaiConsentOff = false; }
      return;
    }
    if (oaiReady() && !oaiConsentOff) { window.oaiq('consent', false); oaiConsentOff = true; }
    oaiForget();
  }
  // The Pixel reads oppref from the landing URL. If cookies were accepted on a later page (the tag is gone from the
  // address bar), put the saved value back for the moment the Pixel starts, then remove it again.
  function oaiExposeOppref() {
    try {
      var u = new URL(location.href), saved = oaiSaved();
      if (!oaiRestoreOn() || u.searchParams.get('oppref') || !saved || cookie('__oppref')) return;
      u.searchParams.set('oppref', saved.opr);
      history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (e) {}
  }
  function oaiHideOppref() { stripTags(['oppref']); }
  function loadOpenAI() {
    if (untracked || oaiLoaded || !oaiBrowserOn() || oaiPrivatePage() || !hasConsent('marketing')) return;
    oaiLoaded = true;
    oaiExposeOppref();
    var done = function () {
      if (oaiScriptReady) return; oaiScriptReady = true;
      setTimeout(oaiHideOppref, 1000);
      oaiFlushQueue();   // events kept from earlier pages / before the script was ready
      flushPurchases();  // a confirmed order waiting for the Pixel
    };
    if (typeof window.oaiq !== 'function') {
      /* Official loader stub (queue on oaiq.q, async script before the first <script>). */
      (function (w, d, s, u) {
        if (w.oaiq) return;
        var q = function () { q.q.push(arguments); };
        q.q = []; w.oaiq = q;
        var js = d.createElement(s); js.async = true; js.src = u;
        js.onload = done; js.onerror = function () { done(); };
        var f = d.getElementsByTagName(s)[0]; f.parentNode.insertBefore(js, f);
      })(window, document, 'script', 'https://bzrcdn.openai.com/sdk/oaiq.min.js');
    } else { done(); } // already on the page (another snippet): reuse it, never a second copy
    setTimeout(done, 10000); // the script is blocked or slow: don't leave oppref in the address bar
    if (window.__hkOaiInit !== oaiPixelId()) {
      window.__hkOaiInit = oaiPixelId();
      var init = { pixelId: oaiPixelId() };
      try { if (sessionStorage.getItem('hk_oai_debug') === '1') init.debug = true; } catch (e) {}
      window.oaiq('consent', true); // the visitor accepted Marketing cookies in our banner
      window.oaiq('init', init);
    }
    window.oaiq('measure', 'page_viewed', { type: 'contents' }, { event_id: oaiId('pv') });
  }
  // Events from pages without the Pixel (or right before leaving a page) wait here, this tab only, 30 minutes.
  function oaiReadQueue() { try { var l = JSON.parse(sessionStorage.getItem(OAI_Q) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function oaiQueue(name, data, opts) {
    try {
      var l = oaiReadQueue().filter(function (x) { return Date.now() - (x.t || 0) < 30 * 60e3 && !(x.o && opts && x.o.event_id === opts.event_id && x.n === name); });
      l.push({ n: name, d: data, o: opts, t: Date.now() });
      sessionStorage.setItem(OAI_Q, JSON.stringify(l.slice(-25)));
    } catch (e) {}
  }
  function oaiFlushQueue() {
    if (!oaiReady() || !hasConsent('marketing')) return;
    var l = oaiReadQueue();
    try { sessionStorage.removeItem(OAI_Q); } catch (e) {}
    l.forEach(function (x) { if (Date.now() - (x.t || 0) < 30 * 60e3) window.oaiq('measure', x.n, x.d, x.o); });
  }
  // One entry point. Nothing at all without marketing consent (events are never replayed after a later "yes").
  function oaiMeasure(name, data, opts, defer) {
    if (untracked || !oaiBrowserOn() || !hasConsent('marketing')) return false;
    if (defer || !oaiReady()) { oaiQueue(name, data, opts); if (!defer) loadOpenAI(); return true; }
    window.oaiq('measure', name, data, opts);
    return true;
  }
  // GA4-shaped shop data -> OpenAI "contents" data (documented fields only).
  function oaiContents(p) {
    p = p || {};
    var cur = String(p.currency || '').toUpperCase(), d = { type: 'contents' };
    var amt = oaiMinor(p.value, cur);
    if (amt != null) { d.amount = amt; d.currency = cur; }
    var items = Array.isArray(p.items) ? p.items : [];
    if (items.length) d.contents = items.slice(0, 50).map(function (i) {
      var c = { id: String(i.item_id || 'story').slice(0, 100), name: String(i.item_name || i.item_id || 'Story').slice(0, 100), content_type: 'product', quantity: Number(i.quantity) > 0 ? Math.round(Number(i.quantity)) : 1 };
      var ia = oaiMinor(i.price, cur); if (ia != null) { c.amount = ia; c.currency = cur; }
      return c;
    });
    return d;
  }
  var OAI_SHOP = { view_item: 'contents_viewed', add_to_cart: 'items_added', begin_checkout: 'checkout_started' };
  function oaiShopEvent(ev, p) {
    var name = OAI_SHOP[ev]; if (!name) return;
    // add_to_cart and begin_checkout fire just before the page changes: sent from the next page instead.
    oaiMeasure(name, oaiContents(p), { event_id: oaiId(name === 'contents_viewed' ? 'cv' : name === 'items_added' ? 'ia' : 'cs') }, ev !== 'view_item');
  }
  function oaiSentOrder(id) { return readList(OAI_SENT).indexOf(id) !== -1; }
  function oaiMarkOrder(id) { try { var l = readList(OAI_SENT); if (l.indexOf(id) === -1) l.push(id); localStorage.setItem(OAI_SENT, JSON.stringify(l.slice(-50))); } catch (e) {} }
  function oaiOrderCreated(id, e) {
    var d = oaiContents(e.p);
    if (e.om) { d.amount = e.om.a; d.currency = e.om.c; } // the server's exact figure
    window.oaiq('measure', 'order_created', d, { event_id: id });
  }
  // WhatsApp: any real link to WhatsApp (not the button that only opens our "Ask us" topics sheet).
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || untracked) return;
    if (a.getAttribute('data-wa-bound') && !(e.metaKey || e.ctrlKey)) return;
    if (!/^(https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\/|whatsapp:)/i.test(a.getAttribute('href') || '')) return;
    oaiMeasure('custom', { type: 'custom' }, { event_id: oaiId('wa'), custom_event_name: 'whatsapp_click' });
  }, true);
  /* For the lead forms (contact, newsletter, welcome offer):
       body.oai = window.hikayaOaiContext('ct')  ->  { marketing, oppref, obref, page, lead_id } (or { marketing: false })
       after the server says OK: window.hikayaOaiLead(reply.oai_lead_id)  ->  the Pixel's lead_created, same id. */
  window.hikayaOaiContext = function (leadPrefix) {
    if (untracked || !oaiConfigured() || !hasConsent('marketing')) return { marketing: false };
    var s = oaiSaved(), out = { marketing: true, oppref: s ? s.opr : null, oppref_ts: s ? s.ts : null, obref: cookie('__obref'), page: location.pathname.slice(0, 120) };
    if (leadPrefix) out.lead_id = 'lead_' + leadPrefix + '_' + oaiId('l').slice(2);
    return out;
  };
  window.hikayaOaiLead = function (leadId) {
    var id = String(leadId || '');
    // Newsletter / welcome-offer subscribers: custom newsletter_signup, never a lead or a purchase.
    if (/^nl_[A-Za-z0-9_-]{8,64}$/.test(id)) return oaiMeasure('custom', { type: 'custom' }, { event_id: id, custom_event_name: 'newsletter_signup' });
    if (!/^lead_ct_[A-Za-z0-9_-]{8,64}$/.test(id)) return false;
    return oaiMeasure('lead_created', { type: 'customer_action' }, { event_id: id });
  };
  if (!untracked && oaiRefused()) oaiForget(); // Marketing cookies refused earlier: nothing from ChatGPT Ads is kept

  /* Privacy: anything showing a child's photo or name, or an account's
     personal details, is hidden from Clarity recordings and heatmaps.
     (Clarity also masks every text input by default.) Elements rendered
     later from templates carry data-clarity-mask in the markup itself. */
  const MASK_SELECTORS = [
    '#photo-upload', '#photo-thumbs', '#extra-photo-upload', '#extra-photo-thumbs',
    '#child-name', '#item-meta', '#od-sub', '#od-number',
  ];
  const MASK_WHOLE_PAGE = /^(account|track-order|login)(\.html)?$/.test(page);
  function applyMasks() {
    if (MASK_WHOLE_PAGE && document.body) document.body.setAttribute('data-clarity-mask', 'true');
    MASK_SELECTORS.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) { el.setAttribute('data-clarity-mask', 'true'); });
    });
  }

  function hasConsent(category) {
    // If consent.js hasn't loaded for some reason, fail closed (no tracking)
    // rather than silently ignoring the missing consent check.
    return typeof window.hikayaHasConsent === 'function' && window.hikayaHasConsent(category);
  }

  // The visitor's banner choice in Google's consent terms (nothing chosen yet = all denied).
  function googleConsent() {
    const a = hasConsent('analytics') ? 'granted' : 'denied';
    const m = hasConsent('marketing') ? 'granted' : 'denied';
    return { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m };
  }
  let lastGoogleConsent = '';
  function updateGoogleConsent() {
    if (!gaLoaded || !window.gtag) return;
    const c = googleConsent(), key = JSON.stringify(c);
    if (key === lastGoogleConsent) return;
    lastGoogleConsent = key;
    window.gtag('consent', 'update', c);
  }

  function loadGA() {
    // consent.js missing: fail closed (no Google tag at all) rather than guess the visitor's choice.
    if (gaLoaded || !gaConfigured || typeof window.hikayaHasConsent !== 'function') return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Consent Mode v2: the defaults must reach Google before anything else.
    const c0 = googleConsent();
    lastGoogleConsent = JSON.stringify(c0);
    window.gtag('consent', 'default', c0);
    window.gtag('set', 'ads_data_redaction', true); // no ad identifiers while ad consent is denied
    window.gtag('set', 'url_passthrough', true);    // keeps the ad click id across pages without cookies
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${cfg.GA_MEASUREMENT_ID}`;
    document.head.appendChild(s);
    window.gtag('js', new Date());
    // The landing page's own address, with its campaign tags (they are removed from the address bar).
    const gaCfg = { page_location: landingHref };
    /* Tracking repair (Nov 2026): if cookies were accepted on a later page than the ad landing page,
       the gclid / utm tags are already gone from the address bar. Give GA the tags saved on landing
       (this tab only), so the visit stays credited to the ad or post that brought it. */
    try {
      const stash = sessionStorage.getItem('hk_ga_campaign');
      if (stash && !/[?&](gclid|utm_source|fbclid|ttclid)=/.test(landingHref)) {
        const u = new URL(landingHref); new URLSearchParams(stash).forEach(function (v, k) { if (!u.searchParams.has(k)) u.searchParams.set(k, v); });
        gaCfg.page_location = u.href;
      }
      sessionStorage.removeItem('hk_ga_campaign');
    } catch (e) {}
    /* Coming back from Tabby / Tamara / Ziina (or a sign-in page) is the same visit, not a new
       referral: report our own checkout as the referrer so the original source is kept. */
    if (isPaymentReturn()) gaCfg.page_referrer = location.origin + '/hikaya/checkout.html';
    window.gtag('config', cfg.GA_MEASUREMENT_ID, gaCfg);
    /* Homepage hero test (Nov 2026): every GA4 event carries the first-screen version this visitor got
       (value / price_ad / price), so orders can be compared by version. Set on the homepage, kept 30 days. */
    try { const hv = JSON.parse(localStorage.getItem('hikaya_hero_v') || 'null'); if (hv && hv.v) window.gtag('set', { hero_variant: hv.v, hero_channel: hv.ch }); } catch (e) {}
    // Shop steps that happened before the visitor accepted cookies.
    earlyEvents.forEach(function (ev) { window.gtag('event', ev[0], ev[1]); });
    earlyEvents.length = 0;
  }

  function loadClarity() {
    if (clarityLoaded || !clarityConfigured || !hasConsent('analytics')) return;
    clarityLoaded = true;
    applyMasks();
    /* eslint-disable */
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      (l.head || l.documentElement).appendChild(t);
    })(window, document, 'clarity', 'script', cfg.CLARITY_PROJECT_ID);
    /* eslint-enable */
    window.clarity('consent'); // visitor accepted analytics in our banner
    try { window.clarity('set', 'site_language', localStorage.getItem('hikaya_lang') || 'en'); } catch (e) {}
    try { const hv = JSON.parse(localStorage.getItem('hikaya_hero_v') || 'null'); if (hv && hv.v) window.clarity('set', 'hero_variant', hv.v); } catch (e) {}
    try {
      const a = readAttr();
      const t = a && a.last;
      if (t) window.clarity('set', 'came_from', t.hk ? 'link ' + t.hk : (t.src || t.rh || 'direct') + (t.cmp ? ' / ' + t.cmp : ''));
      const ord = sessionStorage.getItem('hk_clarity_order');
      if (ord) window.hikayaTagOrder(ord);
    } catch (e) {}
  }

  /* Funnel steps, so GA4 can show where shoppers drop off (rules fixed Nov 2026):
     view_item      story page, only once the story is known to exist
     personalize_step (story/details/photo/extra/review)
     add_to_cart    personalize.html, only after the book is really in the cart
     view_cart      cart page, only with at least one book in it
     begin_checkout only when the shopper clicks through to checkout with books in the cart
                    (never on a checkout page load, never on a return from Tabby / Tamara / Ziina)
     purchase       only for a payment our server has confirmed (hikayaTrackPurchase below);
                    AED 0 creator / gift orders send complimentary_order_complete instead,
                    sandbox test orders send nothing. */
  let pageEventsFired = false;
  function firePageEvents() {
    if (pageEventsFired) return;
    pageEventsFired = true;
    const q = new URLSearchParams(location.search);
    if (page === 'story.html' && q.get('s')) {
      const slug = q.get('s');
      const cat = window.Hikaya && window.Hikaya.loadCatalog ? window.Hikaya.loadCatalog() : (window.hikayaCart ? window.hikayaCart.loadStories() : Promise.resolve([]));
      Promise.resolve(cat).then(function (all) {
        const s = (all || []).find(function (x) { return x.slug === slug; });
        if (!s) return; // unknown / deleted story: not a product view
        const r = region();
        window.hikayaTrackEvent('view_item', { story: slug, currency: r.currency, value: r.bookNow, items: [ecomItem({ slug: slug, story: s.title }, r)] });
      }).catch(function () {});
    }
    if (page === 'your-story.html') { // adult storybook landing page: its price is fixed (AED 199 or the local equivalent)
      const r = region(), v = window.hikayaCodeAmount ? window.hikayaCodeAmount(199, r) : 199;
      const it = ecomItem({ slug: 'your-story-your-way', story: 'Your Story, Your Way' }, r); it.price = v;
      window.hikayaTrackEvent('view_item', { story: 'your-story-your-way', currency: r.currency, value: v, items: [it] });
    }
    if (page === 'cart.html') {
      // The cart can be restored from a saved-order link a moment after load: check after that.
      setTimeout(function () {
        const p = cartPayload();
        if (p) window.hikayaTrackEvent('view_cart', p);
      }, 1200);
    }
    if (page === 'personalize.html') watchWizardSteps();
  }

  /* ---------- Ecommerce data (GA4 standard shape) ---------- */
  function region() {
    try { const r = window.hikayaRegion && window.hikayaRegion(); if (r && r.currency) return r; } catch (e) {}
    return { currency: 'AED', bookNow: 169, deliveryFee: 0 };
  }
  function ecomItem(item, r) {
    return {
      item_id: String(item.slug || item.story || 'story').slice(0, 100),
      item_name: String(item.story || item.slug || 'Story').slice(0, 100),
      item_category: 'Personalised storybook',
      item_variant: [item.bookLanguage, item.ageEdition].filter(Boolean).join(' / ') || undefined,
      price: (item.fixedPriceAed && window.hikayaCodeAmount) ? window.hikayaCodeAmount(item.fixedPriceAed, r) : r.bookNow, quantity: 1,
    };
  }
  function cartPayload() {
    const cart = window.hikayaCart ? window.hikayaCart.getCart() : [];
    if (!cart.length) return null;
    const r = region();
    let total = r.bookNow * cart.length;
    try { total = Math.round(window.hikayaCart.computeCartPricing(r).total * 100) / 100; } catch (e) {}
    return { currency: r.currency, value: total, items: cart.map(function (i) { return ecomItem(i, r); }) };
  }
  window.hikayaEcom = { item: function (i) { return ecomItem(i, region()); }, cart: cartPayload };

  /* begin_checkout: the shopper clicks any "Checkout" link (cart, book-added, welcome banner) with
     books in the cart. Once per cart contents per tab, so going back and forth isn't counted twice. */
  document.addEventListener('click', function (e) {
    const a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a || untracked) return;
    let path = ''; try { path = new URL(a.href, location.href).pathname; } catch (err) { return; }
    if (!/\/checkout\.html$/.test(path) || page === 'checkout.html') return;
    const p = cartPayload(); if (!p) return;
    const sig = (window.hikayaCart.getCart() || []).map(function (i) { return i.id; }).sort().join(',');
    try { if (sessionStorage.getItem('hk_bc_sig') === sig) return; sessionStorage.setItem('hk_bc_sig', sig); } catch (err) {}
    window.hikayaTrackEvent('begin_checkout', p);
    // Free cover preview -> checkout (Nov 2026): this device made a cover preview in the last 30 days
    // (cover-preview.html saves only the time and story, no child details).
    try {
      const cp = JSON.parse(localStorage.getItem('hk_cp_done') || 'null');
      if (cp && cp.t && Date.now() - cp.t < 30 * 86400000) window.hikayaTrackEvent('cover_preview_to_checkout', { story: cp.story || '', currency: p.currency, value: p.value });
    } catch (err) {}
  }, true);

  /* ---------- purchase: exactly once per confirmed, paid order (reworked Nov 2026) ----------
     s = the server's order summary (_gaSummary.js, from the order-status / free-order reply):
         { confirmed: true, kind: 'purchase' | 'complimentary' | 'none', transaction_id, value, currency,
           coupon, shipping, items: [{ item_id, item_name, price, quantity }] } (+ payment_method)
     Only a server-built summary can produce a purchase; nothing is taken from the URL or the cart.

     Delivery is a small outbox on this device (localStorage), keyed by order number:
       1. the order goes into the outbox once (the first server summary wins);
       2. it is sent to GA once Google's tag has really loaded (cookieless if the visitor hasn't
          accepted cookies, per Consent Mode), and only marked "sent" once GA's callback confirms it;
       3. if the page is refreshed, closed or left before that, it is retried on the next page view
          (a payment-return revisit or a refresh), for up to 72 h;
       4. a refusal of cookies is respected: Google gets no cookies or identifiers, only the
          anonymous cookieless purchase signal used for modelled conversions.
     GA itself also ignores a second purchase with the same transaction_id. The Meta Pixel (marketing
     consent) is tracked separately, with the order number as its de-duplication event id. */
  const SENT_KEY = 'hk_ga_sent_orders';        // order numbers GA has confirmed (kept from the old version)
  const OUTBOX_KEY = 'hk_purchase_outbox_v1';   // confirmed orders still waiting to reach GA / Meta
  const OUTBOX_TTL = 72 * 3600 * 1000;
  const ORDER_RE = /^HK-\d{6,12}$/;
  function readList(k) { try { const l = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function alreadySent(id) { return readList(SENT_KEY).indexOf(id) !== -1; }
  function markSent(id) {
    try { const l = readList(SENT_KEY); if (l.indexOf(id) === -1) l.push(id); localStorage.setItem(SENT_KEY, JSON.stringify(l.slice(-50))); } catch (e) {}
  }
  function readOutbox() { try { const o = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } }
  function writeOutbox(o) { try { if (Object.keys(o).length) localStorage.setItem(OUTBOX_KEY, JSON.stringify(o)); else localStorage.removeItem(OUTBOX_KEY); } catch (e) {} }
  function updateEntry(id, fn) { const o = readOutbox(); if (!o[id]) return; fn(o[id]); if (o[id].ga && (o[id].px || !pixelConfigured) && oaiDone(o[id])) delete o[id]; writeOutbox(o); }
  // Google's tag library has actually loaded and set up our property (not just our queue stub).
  function gaLibReady() { try { return !!(window.google_tag_manager && window.google_tag_manager[cfg.GA_MEASUREMENT_ID]); } catch (e) { return false; } }
  const inFlight = {}; // this page view: GA sends waiting for their callback

  function buildPurchase(s) {
    const id = String(s.transaction_id);
    const currency = String(s.currency || '').toUpperCase();
    const value = Math.round((Number(s.value) || 0) * 100) / 100;
    const items = (s.items || []).map(function (i) {
      const it = { item_id: String(i.item_id || 'story').slice(0, 100), item_name: String(i.item_name || i.item_id || 'Story').slice(0, 100), item_category: 'Personalised storybook', quantity: Number(i.quantity) > 0 ? Number(i.quantity) : 1 };
      if (Number.isFinite(Number(i.price)) && i.price !== null && i.price !== '') it.price = Math.round(Number(i.price) * 100) / 100;
      const v = [i.book_language, i.age_edition].filter(Boolean).join(' / '); if (v) it.item_variant = v;
      return it;
    });
    if (s.kind === 'complimentary' || !(value > 0)) {
      // Creator / gift / AED 0 order: never a purchase, never a Google Ads conversion.
      return { ev: 'complimentary_order_complete', p: { order_id: id, creator_code: s.coupon ? String(s.coupon) : '', value: 0, currency: currency || 'AED', story_name: items.map(function (i) { return i.item_name; }).join(', ').slice(0, 100) } };
    }
    if (!/^[A-Z]{3}$/.test(currency)) return null; // never guess the currency of real money
    const p = { transaction_id: id, value: value, currency: currency, shipping: Math.min(value, Math.max(0, Number(s.shipping) || 0)), items: items };
    if (s.coupon) p.coupon = String(s.coupon).slice(0, 100);
    if (s.payment_method) p.payment_method = String(s.payment_method).slice(0, 40);
    return { ev: 'purchase', p: p };
  }

  function flushPurchases() {
    if (untracked) return;
    const o = readOutbox(); let changed = false; const now = Date.now();
    Object.keys(o).forEach(function (id) {
      const e = o[id];
      if (!e || !e.ev || !e.p || now - (e.ts || 0) > OUTBOX_TTL) { delete o[id]; changed = true; return; }
      if (!e.ga && alreadySent(id)) { e.ga = 1; changed = true; }
      // GA4: needs the real Google tag; marked sent only from GA's callback.
      if (!e.ga && !inFlight[id] && gaLoaded && window.gtag) { // sent cookieless until consent (Consent Mode)
        inFlight[id] = true;
        const params = Object.assign({}, e.p, {
          transport_type: 'beacon', event_timeout: 4000,
          event_callback: function () {
            delete inFlight[id];
            if (gaLibReady()) { markSent(id); updateEntry(id, function (x) { x.ga = 1; }); }
          },
        });
        window.gtag('event', e.ev, params);
      }
      // Meta Pixel: marketing consent only; the order number is the event id shared with the Conversions API.
      if (!e.px && pixelLoaded && window.fbq && hasConsent('marketing')) {
        if (e.ev === 'purchase') window.fbq('track', 'Purchase', { value: e.p.value, currency: e.p.currency, content_type: 'product', content_ids: e.p.items.map(function (i) { return i.item_id; }), num_items: e.p.items.length }, { eventID: id });
        else window.fbq('trackCustom', e.ev, e.p, { eventID: id });
        e.px = 1; changed = true;
      }
      // TikTok Pixel: marketing consent only; the order number is the event id.
      if (!e.tt && ttLoaded && window.ttq && hasConsent('marketing')) {
        if (e.ev === 'purchase') window.ttq.track('CompletePayment', ttParams(e.p), { event_id: id });
        e.tt = 1; changed = true;
      }
      // ChatGPT Ads Pixel: marketing consent only; order_created with the order number as event_id, the same id the
      // server's Conversions API uses (OpenAI keeps the first). Once per order on this device (hk_oai_sent_orders).
      if (!e.oa && e.ev === 'purchase' && oaiReady() && hasConsent('marketing')) {
        if (!oaiSentOrder(id)) { oaiOrderCreated(id, e); oaiMarkOrder(id); }
        e.oa = 1; changed = true;
      }
      if (e.ga && (e.px || !pixelConfigured) && (e.tt || !ttConfigured) && oaiDone(e)) { delete o[id]; changed = true; }
    });
    if (changed) writeOutbox(o);
  }

  window.hikayaTrackPurchase = function (s) {
    /* A placed order ends the welcome offer: no more pop-up, saved welcome code cleared (Nov 2026). */
    try { const w = JSON.parse(localStorage.getItem('hk_wo') || '{}') || {}; w.ordered = Date.now(); localStorage.setItem('hk_wo', JSON.stringify(w)); localStorage.removeItem('hk_welcome_code'); } catch (e) {}
    if (untracked || !s || !s.transaction_id || !ORDER_RE.test(String(s.transaction_id))) return false;
    const id = String(s.transaction_id);
    if (s.kind === 'none') return false;                         // sandbox / owner test order: nothing at all
    if (s.kind === 'purchase' && s.confirmed !== true) return false; // a paid purchase must come from our server
    const o = readOutbox();
    if (!o[id] && !alreadySent(id)) {
      const built = buildPurchase(s);
      if (!built) return false;
      o[id] = { ev: built.ev, p: built.p, ts: Date.now(), ga: 0, px: 0, oa: 0,
        // Exact total in minor units from the server (3 decimals for KWD / BHD / OMR), for the ChatGPT Ads Pixel.
        om: s.oai && Number.isInteger(s.oai.amount_minor) && /^[A-Z]{3}$/.test(String(s.oai.currency || '')) ? { a: s.oai.amount_minor, c: s.oai.currency } : null };
      writeOutbox(o);
      // Cookie-free counter and Clarity: once per order, when it is first confirmed on this device.
      countEvent(built.ev === 'purchase' ? 'purchase' : 'complimentary_order_complete', {
        value: built.p.value, order_number: id, currency: built.p.currency || s.currency || null,
        payment_status: s.payment_status || (built.ev === 'purchase' ? 'paid' : 'waived'),
      });
      if (clarityLoaded && window.clarity) window.clarity('event', built.ev);
      /* Free cover → purchase (19 Nov 2026): a confirmed paid order from a device that made a free cover in the
         last 30 days. Same once-per-order guard as the purchase itself; it is a reporting event, not a conversion,
         so Google Ads keeps optimising on purchase only. */
      if (built.ev === 'purchase') {
        try {
          const cp = JSON.parse(localStorage.getItem('hk_cp_done') || 'null');
          if (cp && cp.t && Date.now() - cp.t < 30 * 864e5) {
            const pp = { transaction_id: id, value: built.p.value, currency: built.p.currency, story: cp.story || '', days_after_preview: Math.floor((Date.now() - cp.t) / 864e5) };
            window.hikayaTrackEvent('cover_preview_to_purchase', pp);
            countEvent('cover_preview_to_purchase', { value: pp.value, order_number: id, currency: pp.currency || null });
            if (clarityLoaded && window.clarity) window.clarity('event', 'cover_preview_to_purchase');
          }
        } catch (e) {}
      }
    }
    flushPurchases();
    return true;
  };
  window.hikayaFlushPurchases = flushPurchases;

  function watchWizardSteps() {
    let last = '';
    function check() {
      const active = document.querySelector('.wizard-step.active[data-step]');
      const step = active && active.getAttribute('data-step');
      if (step && step !== last) {
        last = step;
        window.hikayaTrackEvent('personalize_step', { step: step });
        if (window.clarity) window.clarity('event', 'personalize_' + step);
      }
    }
    check();
    document.querySelectorAll('.wizard-step[data-step]').forEach(function (el) {
      new MutationObserver(check).observe(el, { attributes: true, attributeFilter: ['class'] });
    });
  }

  function loadPixel() {
    if (pixelLoaded || !pixelConfigured || !hasConsent('marketing')) return;
    pixelLoaded = true;
    /* eslint-disable */
    (function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = true; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    // Ad click id saved on landing (the address bar no longer has fbclid): give it to the Pixel.
    try {
      const a = readAttr();
      const fbc = (a && a.last && a.last.fbc) || (a && a.first && a.first.fbc);
      if (fbc && !cookie('_fbc')) document.cookie = '_fbc=' + encodeURIComponent(fbc) + '; path=/; max-age=' + 90 * 86400 + '; SameSite=Lax; Secure';
    } catch (e) {}
    window.fbq('init', cfg.META_PIXEL_ID);
    window.fbq('track', 'PageView');
    /* eslint-enable */
  }

  function loadTikTok() {
    if (ttLoaded || !ttConfigured || !hasConsent('marketing')) return;
    ttLoaded = true;
    /* eslint-disable */
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
      ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie', 'holdConsent', 'revokeConsent', 'grantConsent'];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
      ttq.load = function (e, n) {
        var r = 'https://analytics.tiktok.com/i18n/pixel/events.js';
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        var s = d.createElement('script'); s.type = 'text/javascript'; s.async = !0; s.src = r + '?sdkid=' + e + '&lib=' + t;
        var f = d.getElementsByTagName('script')[0]; f.parentNode.insertBefore(s, f);
      };
      ttq.load(cfg.TIKTOK_PIXEL_ID);
      ttq.page();
    }(window, document, 'ttq');
    /* eslint-enable */
  }

  /* Cookie-free visitor counter (netlify/functions/visit.js). Counts every
     visitor, consent or not, because nothing here identifies anyone: no
     cookies, nothing stored on the device, and the server only keeps an
     anonymous daily hash. Page views + shop steps only. */
  /* Campaign attribution (Nov 2026): cover_preview_started / cover_preview_ok (free cover preview funnel)
     and page_time (seconds the page was actually on screen, for engagement) are counted too. */
  const COUNTED = { pageview: 1, view_item: 1, personalize_step: 1, add_to_cart: 1, view_cart: 1, begin_checkout: 1, add_payment_info: 1, purchase: 1, complimentary_order_complete: 1, whatsapp_click: 1, whatsapp_open: 1, newsletter_signup: 1, cover_preview_started: 1, cover_preview_ok: 1, page_time: 1, cover_preview_to_purchase: 1, hero_rot_view: 1, hero_rot_done: 1, hero_rot_tap: 1 }; // hero_rot_*: phone hero rotator girl/boy test (Dec 2026)
  let noCount = false;
  try { noCount = localStorage.getItem('hikaya_nocount') === '1'; } catch (e) {}
  function firstTouchForCount() {
    try {
      const a = readAttr(); const t = a && a.first;
      if (!t) return null;
      return { s: t.src || null, m: t.med || null, c: t.cmp || null, r: t.rh || null, k: t.clk || null, g: t.gci || null };
    } catch (e) { return null; }
  }
  /* The most recent ad / campaign that brought this device (last non-direct touch, 30 days), sent with every
     counted event so preview starts, checkouts and purchases on later pages keep their campaign. */
  function lastTouchForCount() {
    try {
      const a = readAttr(); const t = a && a.last;
      if (!t || Date.now() - (t.ts || 0) > 30 * 864e5) return null;
      if (!(t.gci || t.clk || t.cmp || t.src)) return null;
      return { s: t.src || null, m: t.med || null, c: t.cmp || null, k: t.clk || null, g: t.gci || null };
    } catch (e) { return null; }
  }
  // The landing address as it arrived (the tags are removed from the address bar shortly after).
  const landingQuery = (function () { try { return new URLSearchParams(location.search); } catch (e) { return null; } })();
  function countEvent(name, params) {
    if (untracked || noCount || !COUNTED[name] || /^\/test/.test(location.pathname)) return; // staging copies are not real visitors
    params = params || {};
    // Landing tags only go with the landing page view (they used to be gone from the address bar by then).
    const q = name === 'pageview' && !internalNav ? landingQuery : null;
    const body = JSON.stringify({
      e: name,
      p: location.pathname,
      r: document.referrer || '',
      us: q && q.get('utm_source'), um: q && q.get('utm_medium'), uc: q && q.get('utm_campaign'),
      ck: !!(q && (q.get('fbclid') || q.get('gclid') || q.get('gbraid') || q.get('wbraid'))),
      // Google ad click ids, only as they appear on the landing URL (Nov 2026 marketing report).
      gc: q && q.get('gclid') ? q.get('gclid').slice(0, 200) : null,
      gb: q && q.get('gbraid') ? q.get('gbraid').slice(0, 200) : null,
      wb: q && q.get('wbraid') ? q.get('wbraid').slice(0, 200) : null,
      // Google Ads campaign id that auto-tagging adds to the landing URL (gad_campaignid).
      gci: q && /^\d{5,20}$/.test(q.get('gad_campaignid') || '') ? q.get('gad_campaignid') : null,
      // This device's first touch (saved on landing, 90 days), so later events keep the original source.
      ft: firstTouchForCount(),
      lt: lastTouchForCount(),
      // Purchase beacons: the order number; the server looks up the real paid amount itself.
      o: params.order_number || null, c: params.currency || null, ps: params.payment_status || null,
      l: (document.documentElement.lang || '').slice(0, 5),
      s: params.step || null, st: params.story || null, v: params.value != null ? params.value : null,
    });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/.netlify/functions/visit', new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch('/.netlify/functions/visit', { method: 'POST', body: body, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (e) {}
  }

  /* ---------- Where this customer came from (Oct 2026) ----------
     Remembers, on this device only, how the visitor first found us and how
     they arrived most recently: the tagged link / ad / post (utm_* or our own
     short link code "hk"), the site that sent them, and the page they landed
     on. Checkout sends it with the order so the dashboard can show
     "Order HK-123 came from: Instagram, Eid reel".
     No names, emails or anything personal; kept 90 days. The tags are then
     removed from the address bar so links look clean. */
  const ATTR_KEY = 'hikaya_attr_v1';
  const ATTR_DAYS = 90;
  const TRACK_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'hk', 'fbclid', 'gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid', 'ttclid', 'igshid', 'oppref'];
  // Read by Google's own tag from the real address bar (conversion linker / url_passthrough): removed only
  // once Google's tag has loaded, so ad clicks are never lost before Google sees them (Nov 2026 fix).
  const GOOGLE_PARAMS = ['gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid', '_gl'];
  /* Moving between our own pages: with consent denied, Google's url_passthrough copies the click id onto our
     internal links. That is the same ad visit, never a new one, so it is neither re-counted nor re-saved. */
  const internalNav = (function () { try { return !!document.referrer && /(^|\.)maison-jaber\.com$|netlify\.app$/i.test(new URL(document.referrer).hostname); } catch (e) { return false; } })();
  const landingHref = location.href;
  /* Payment providers and sign-in pages send shoppers back to us; they are never a traffic source.
     (Also add these as "unwanted referrals" in GA4: Admin > Data streams > Configure tag settings.) */
  const PAY_HOSTS = /(^|\.)(tabby\.ai|tabby\.sa|tamara\.co|ziina\.com|paytabs\.com|supabase\.co|accounts\.google\.com|checkout\.stripe\.com)$/i;
  function isPaymentReturn() {
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('order') && (q.has('ziina') || q.has('tabby') || q.has('tamara'))) return true;
      return !!document.referrer && PAY_HOSTS.test(new URL(document.referrer).hostname);
    } catch (e) { return false; }
  }
  // Ad / campaign tags seen on landing, kept for this tab in case cookies are accepted on a later page.
  try {
    const lq = new URLSearchParams(location.search), keep = new URLSearchParams();
    ['gclid', 'gbraid', 'wbraid', 'gad_source', 'gad_campaignid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'].forEach(function (k) { if (lq.get(k)) keep.set(k, lq.get(k).slice(0, 200)); });
    if (keep.toString()) sessionStorage.setItem('hk_ga_campaign', keep.toString());
  } catch (e) {}
  const clip = (v, n) => (v == null || v === '' ? null : String(v).slice(0, n || 120));
  function readAttr() {
    try {
      const a = JSON.parse(localStorage.getItem(ATTR_KEY) || 'null');
      if (a && a.first && Date.now() - (a.first.ts || 0) < ATTR_DAYS * 864e5) return a;
    } catch (e) {}
    return null;
  }
  (function captureTouch() {
    if (untracked || /^\/test/.test(location.pathname)) return;
    let q; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    let refHost = null;
    try { if (document.referrer) refHost = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
    const external = refHost && !/(^|\.)maison-jaber\.com$|netlify\.app$/.test(refHost) && !PAY_HOSTS.test(refHost);
    const tagged = TRACK_PARAMS.some(function (k) { return q.get(k); });
    const prev = readAttr();
    if (!tagged && !external && prev) return; // moving around the site, or a plain return visit
    if (internalNav && prev) return; // tags copied onto our own links (Google url_passthrough): same visit
    const fbclid = q.get('fbclid');
    const touch = {
      src: clip(q.get('utm_source'), 60), med: clip(q.get('utm_medium'), 60), cmp: clip(q.get('utm_campaign')),
      cnt: clip(q.get('utm_content')), trm: clip(q.get('utm_term')), hk: clip(q.get('hk'), 40),
      rh: external ? clip(refHost) : null, lp: clip(location.pathname + (q.get('s') ? '?s=' + q.get('s') : ''), 160),
      clk: fbclid ? 'meta' : (q.get('gclid') || q.get('gbraid') || q.get('wbraid') || q.get('gad_campaignid')) ? 'google' : q.get('ttclid') ? 'tiktok' : q.get('oppref') ? 'openai' : null,
      gc: clip(q.get('gclid'), 200), gb: clip(q.get('gbraid'), 200), wb: clip(q.get('wbraid'), 200),
      gci: /^\d{5,20}$/.test(q.get('gad_campaignid') || '') ? q.get('gad_campaignid') : null,
      fbc: fbclid ? 'fb.1.' + Date.now() + '.' + clip(fbclid, 500) : null,
      ts: Date.now(),
    };
    const next = { first: prev ? prev.first : touch, last: touch, n: ((prev && prev.n) || 0) + 1 };
    try { localStorage.setItem(ATTR_KEY, JSON.stringify(next)); } catch (e) {}
  })();
  oaiCaptureOppref(); // ChatGPT Ads click reference, before the tags are removed from the address bar
  // Counted after the touch is saved (so the first touch goes with it) and before the tags are removed.
  countEvent('pageview');
  // Clean the address bar (the visit counter above has already read the tags).
  function stripTags(keys) {
    try {
      const u = new URL(location.href);
      let changed = false;
      keys.forEach(function (k) { if (u.searchParams.has(k)) { u.searchParams.delete(k); changed = true; } });
      if (changed) history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
    } catch (e) {}
  }
  /* oppref stays in the address bar only if the ChatGPT Ads Pixel loads on this page right now (it reads it from the
     URL itself); loadOpenAI() removes it once the Pixel has read it. Otherwise it goes now (kept on this device). */
  stripTags(TRACK_PARAMS.filter(function (k) { return GOOGLE_PARAMS.indexOf(k) === -1 && !(k === 'oppref' && oaiWillLoadHere()); }).concat(['oai_debug']));
  /* Google ad click ids stay in the address bar until Google's tag has loaded and read them (it keeps them
     for the visit itself: cookies with consent, link decoration without). Then they are removed too.
     If Google's tag can't load (blocked, no consent.js), they are removed after 8 seconds anyway. */
  (function stripGoogleLater() {
    if (!GOOGLE_PARAMS.some(function (k) { return landingQuery && landingQuery.has(k); })) return;
    const started = Date.now();
    (function wait() {
      if (gaLibReady() || Date.now() - started > 8000) { setTimeout(function () { stripTags(GOOGLE_PARAMS); }, gaLibReady() ? 500 : 0); return; }
      setTimeout(wait, 250);
    })();
  })();

  /* Engagement time, cookie-free (Nov 2026): seconds this page was actually visible, sent once when the
     visitor leaves or hides the page. Nothing identifying; feeds "average engagement time" per campaign. */
  /* Dec 2026: in-app browsers (Instagram, TikTok) often kill the page before 'pagehide' fires, so 51-60% of
     visits recorded no time at all. The page now also saves its on-screen seconds while it is open: at 15s,
     30s, 60s and then every 60s (few calls, few Netlify credits). Each save sends only the NEW seconds since
     the last save, so every report that sums page_time per visitor stays correct. Capped at 1800s a page. */
  (function pageTime() {
    if (untracked) return;
    const CAP = 1800, MARKS = [15, 30, 60];
    let visibleMs = 0, since = document.visibilityState === 'hidden' ? 0 : Date.now(), sentSecs = 0, timer = 0;
    function onScreenSecs() { return Math.min(CAP, Math.floor((visibleMs + (since ? Date.now() - since : 0)) / 1000)); }
    function pause() { if (since) { visibleMs += Date.now() - since; since = 0; } }
    function flush() {
      const secs = onScreenSecs(), add = secs - sentSecs;
      if (add < 1) return;
      sentSecs = secs;
      countEvent('page_time', { value: add });
    }
    function nextMark() { for (let i = 0; i < MARKS.length; i++) if (sentSecs < MARKS[i]) return MARKS[i]; return (Math.floor(sentSecs / 60) + 1) * 60; }
    function schedule() {
      clearTimeout(timer);
      if (!since || sentSecs >= CAP) return;
      const wait = Math.max(1, nextMark() - onScreenSecs());
      timer = setTimeout(function () { flush(); schedule(); }, wait * 1000);
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') { pause(); flush(); clearTimeout(timer); }
      else { if (!since) since = Date.now(); schedule(); }
    });
    window.addEventListener('pagehide', function () { pause(); flush(); clearTimeout(timer); });
    schedule();
  })();

  function cookie(name) {
    const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }
  /* What checkout sends with the order. Clarity's visitor/session ids let the
     dashboard open this customer's recording; Meta's ids (fbc/fbp) are only
     included when the visitor accepted marketing cookies. */
  window.hikayaAttribution = function () {
    const a = readAttr() || {};
    const mk = hasConsent('marketing');
    const strip = function (t) { if (!t) return null; const c = Object.assign({}, t); if (!mk) delete c.fbc; return c; };
    const clck = (cookie('_clck') || '').split('|')[0] || null;
    const clsk = (cookie('_clsk') || '').split('|')[0] || null;
    return {
      first: strip(a.first), last: strip(a.last), visits: a.n || null,
      clarity: clck && clsk ? { u: clip(clck, 40), s: clip(clsk, 40) } : null,
      fbp: mk ? clip(cookie('_fbp'), 120) : null,
      marketing: mk, lang: (document.documentElement.lang || '').slice(0, 5),
      oai: window.hikayaOaiContext(), // ChatGPT Ads: oppref / __obref, only with marketing consent
    };
  };
  // Tags this visit's Clarity recording with the order, so it can be found from the dashboard.
  window.hikayaTagOrder = function (orderNumber) {
    if (!orderNumber) return;
    try { sessionStorage.setItem('hk_clarity_order', String(orderNumber)); } catch (e) {}
    if (window.clarity) {
      window.clarity('set', 'order_number', String(orderNumber));
      window.clarity('upgrade', 'order'); // keep this recording in full
    }
  };

  function tryLoadAll() {
    if (untracked) return;
    loadClarity();
    loadGA();
    updateGoogleConsent(); // a choice made on this page goes to Google straight away
    loadPixel();
    loadTikTok();
    loadOpenAI();
    flushPurchases(); // confirmed orders not yet delivered (refresh, revisit, cookies accepted later)
  }

  document.addEventListener('DOMContentLoaded', function () {
    tryLoadAll();
    if (!untracked) firePageEvents(); // shop steps are counted with or without cookie consent
  });
  // Consent granted later in the same visit (e.g. via the banner, or
  // reopening Cookie Settings) should start tracking immediately, not
  // require a page reload.
  document.addEventListener('hikaya:consentchange', tryLoadAll);
  document.addEventListener('hikaya:consentchange', oaiConsentChanged);

  // Single entry point the rest of the site calls -- fires to whichever
  // of GA / Pixel are actually configured AND consented to; silently
  // no-ops otherwise.
  // Usage: window.hikayaTrackEvent('begin_checkout', { value: 149, currency: 'AED' })
  window.hikayaTrackEvent = function (eventName, params) {
    if (eventName === 'purchase' || eventName === 'complimentary_order_complete') return; // only via hikayaTrackPurchase
    params = Object.assign({}, params || {});
    // Optional id shared with the server (Meta Conversions API), so a purchase is never counted twice.
    const eventId = params.event_id || null;
    delete params.event_id;
    countEvent(eventName, params);
    if (gaLoaded && window.gtag) window.gtag('event', eventName, params);
    else if (earlyEvents.length < 30) earlyEvents.push([eventName, params]);
    if (clarityLoaded && window.clarity) window.clarity('event', eventName);
    if (pixelLoaded && window.fbq) {
      // Meta uses its own standard-event names for the common ones; fall
      // back to a custom event for anything else.
      const metaEventMap = {
        begin_checkout: 'InitiateCheckout',
        add_payment_info: 'AddPaymentInfo',
        purchase: 'Purchase',
        add_to_cart: 'AddToCart',
        view_item: 'ViewContent',
        sign_up: 'CompleteRegistration',
      };
      const metaName = metaEventMap[eventName];
      const opts = eventId ? { eventID: String(eventId) } : undefined;
      if (metaName) window.fbq('track', metaName, params, opts);
      else window.fbq('trackCustom', eventName, params, opts);
    }
    if (ttLoaded && window.ttq && TT_EVENTS[eventName]) {
      window.ttq.track(TT_EVENTS[eventName], ttParams(params), eventId ? { event_id: String(eventId) } : undefined);
    }
    oaiShopEvent(eventName, params); // ChatGPT Ads Pixel (marketing consent only)
  };
})();
