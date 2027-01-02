/* Hikaya — shared site chrome (2026 redesign).
   Every page includes:  <div id="hk-top"></div> ... <div id="hk-foot"></div>
   and loads this file (defer) after i18n.js / pages-i18n.js / region.js / cart.js.
   Provides: utility bar, header, mobile nav, footer, region + language
   switching, and window.Hikaya helpers for the story catalog and story cards. */
(function () {
  'use strict';

  const qsStr = () => window.__PREVIEW_QS != null ? window.__PREVIEW_QS : location.search;

  const t = (key, fb) => (window.hikayaT && window.hikayaT(key)) || fb || '';
  const lang = () => (window.hikayaLang ? window.hikayaLang() : 'en');
  const isRTL = () => document.documentElement.dir === 'rtl';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ARR = '<span class="arr" aria-hidden="true">→</span>';
  const IMGSRC = f => (window.PREVIEW_IMAGES && window.PREVIEW_IMAGES[f]) || 'images/' + f;
  /* Speed (Nov 2026): logos come in a 180px file for the small header; the full file stays for sharp, larger spots.
     Skipped when the admin has replaced the logo with its own photo. */
  const LOGOSET = (base, sizes) => (window.PREVIEW_IMAGES && window.PREVIEW_IMAGES[base + '.webp']) ? '' : ` srcset="images/${base}-180.webp 180w, images/${base}.webp 309w" sizes="${sizes}"`;

  /* ---------------- Header / footer markup ---------------- */
  const ICON = {
    truck: '<svg viewBox="0 0 24 24" stroke-width="1.5" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
    globe: '<svg class="globe" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4.5 5-6.5 8-6.5s6.5 2 8 6.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    ig: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    tt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.3 2.2 1.6 3.8 3.9 4v3.1c-1.4.1-2.7-.3-3.9-1.1v6.3c0 3.5-2.6 5.8-5.7 5.8-3.2 0-5.6-2.5-5.4-5.7.2-3 2.8-5.3 6-5v3.2c-.4-.1-.8-.2-1.2-.1-1.3.1-2.2 1.1-2.1 2.3.1 1.1 1 2 2.2 2 1.3 0 2.2-1 2.2-2.4V3h4z"/></svg>',
  };

  function topHtml() {
    const nav = [['index.html', 'nav_home', 'Home'], ['stories.html', 'nav_stories', 'Stories'], ['age-groups.html', 'nav_ages', 'Age Groups'], ['our-world.html', 'nav_world', 'Our World'], ['gifts.html', 'nav_gifts', 'Gifts'], ['cover-preview.html', 'nav_cover', 'Free cover preview'], ['about.html', 'nav_about', 'Our Story']];
    const here = location.pathname.split('/').pop() || 'index.html';
    const li = nav.map(([h, k, fb]) => `<li><a href="${h}"${here === h ? ' aria-current="page"' : ''}${k === 'nav_cover' ? ' class="nav-cp"' : ''} data-i18n="home6.${k}">${fb}</a></li>`).join('');
    return `
<a class="skip" href="#main" data-i18n="home6.skip">Skip to content</a>
<div class="hk-welcome-bar" data-hk-welcome="bar" role="region" aria-label="Welcome offer" hidden></div>
<div class="utility" role="region" aria-label="Delivery and region" data-i18n-aria="a11y.utility"><div class="wrap">
  <p class="msg">${ICON.truck}<span id="delivery-msg"><span class="dl-full">Free delivery across the UAE</span><span class="dl-short">Free UAE delivery</span></span></p>
  <div class="controls">
    <div class="region">
      <button class="util-btn" id="region-btn" aria-haspopup="true" aria-expanded="false" aria-controls="region-menu" data-i18n-aria="a11y.region">${ICON.globe}<span id="region-label">UAE (AED)</span>${ICON.chev}</button>
      <ul class="region-menu" id="region-menu" role="menu" hidden></ul>
    </div>
    <span class="util-sep" aria-hidden="true"></span>
    <button class="util-btn" data-lang="en" aria-pressed="true" lang="en" aria-label="English"><span class="lf">English</span><span class="ls">EN</span></button>
    <span class="util-sep" aria-hidden="true"></span>
    <button class="util-btn" data-lang="ar" aria-pressed="false" lang="ar" aria-label="العربية"><span class="lf">العربية</span><span class="ls">ع</span></button>
  </div>
</div></div>
<header class="site-header"><div class="wrap">
  <a class="wordmark logo" href="index.html" aria-label="Hikaya by Maison Jaber, home" data-i18n-aria="a11y.home"><img src="${IMGSRC('logo-hikaya.webp')}"${LOGOSET('logo-hikaya', '(max-width: 767px) 54px, 86px')} width="309" height="240" alt="Hikaya by Maison Jaber" /></a>
  <nav class="main-nav" aria-label="Main" data-i18n-aria="a11y.main_nav"><ul>${li}</ul></nav>
  <div class="header-actions">
    <a class="icon-btn hide-tab" href="search.html" aria-label="Search stories" data-i18n-aria="a11y.search">${ICON.search}</a>
    <a class="icon-btn hide-tab" href="account.html" aria-label="Account" data-i18n-aria="a11y.account">${ICON.user}</a>
    <a class="icon-btn" href="cart.html" aria-label="Cart" data-i18n-aria="a11y.cart">${ICON.bag}<span class="cart-badge">0</span></a>
    <a class="btn btn-primary" href="personalize.html"><span data-i18n="home6.cta_create">Create Their Story</span></a>
    <button class="icon-btn menu-btn" id="menu-btn" aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu">${ICON.menu}</button>
  </div>
</div>
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile" data-i18n-aria="a11y.mobile_nav" hidden><ul>
  ${li.replace(/(<li><a href="stories\.html"[\s\S]*?<\/li>)/, '$1<li><a href="story.html?s=completely-customised-story" data-i18n="home6.foot_custom">Completely customised story</a></li>')}
  <li><a href="help.html" data-i18n="home6.nav_faq">FAQs</a></li>
  <li><a href="search.html" data-i18n="home6.foot_search">Search</a></li>
  <li><a href="account.html" data-i18n="home6.nav_account">Account</a></li>
  <li><a class="btn btn-primary" href="personalize.html"><span data-i18n="home6.cta_create">Create Their Story</span> ${ARR}</a></li>
</ul></nav>
</header>`;
  }

  function footHtml() {
    return `
<footer class="site-footer"><div class="wrap">
  <div class="foot-grid">
    <div>
      <a class="wordmark logo" href="index.html" aria-label="Hikaya by Maison Jaber, home" data-i18n-aria="a11y.home"><img src="${IMGSRC('logo-hikaya-cream.webp')}"${LOGOSET('logo-hikaya-cream', '(max-width: 767px) 124px, 145px')} loading="lazy" width="309" height="240" alt="Hikaya by Maison Jaber" /></a>
      <p class="about" data-i18n="home6.foot_about">Personalised hardcover storybooks, made for one child at a time and delivered gift-boxed across the UAE and GCC.</p>
      <p class="about foot-contact"><a href="mailto:hello@maison-jaber.com" dir="ltr">hello@maison-jaber.com</a><br><span id="hk-wa-foot" hidden><span class="wl"></span>: <a href="#" target="_blank" rel="noopener" dir="ltr"></a><br></span><span data-i18n="lx.foot_team">A real team, based in the UAE</span></p>
      <div class="foot-social">
        <p class="fs-t" data-i18n="lx.follow_t">Follow our stories</p>
        <ul class="fs-links">
          <li><a href="https://www.instagram.com/hikaya.mj/" target="_blank" rel="noopener me" aria-label="Hikaya on Instagram (opens in a new tab)" data-i18n-aria="lx.follow_ig">${ICON.ig}<span dir="ltr">@hikaya.mj</span></a></li>
          <li><a href="https://www.tiktok.com/@hikaya073" target="_blank" rel="noopener me" aria-label="Hikaya on TikTok (opens in a new tab)" data-i18n-aria="lx.follow_tt">${ICON.tt}<span dir="ltr">@hikaya073</span></a></li>
        </ul>
      </div>
    </div>
    <div><h2 data-i18n="home6.foot_story">Our Story</h2><ul>
      <li><a href="about.html" data-i18n="home6.nav_about">Our Story</a></li>
      <li><a href="our-world.html" data-i18n="home6.nav_world">Our World</a></li>
      <li><a href="index.html#how-it-works" data-i18n="home6.foot_how">How it works</a></li>
    </ul></div>
    <div><h2 data-i18n="home6.foot_explore">Explore</h2><ul>
      <li><a href="stories.html" data-i18n="home6.nav_stories">Stories</a></li>
      <li><a href="age-groups.html" data-i18n="home6.nav_ages">Age Groups</a></li>
      <li><a href="gifts.html" data-i18n="home6.nav_gifts">Gifts</a></li>
      <li><a href="guides.html" data-i18n="home6.nav_guides">Gift guides</a></li>
      <li><a href="story.html?s=completely-customised-story" data-i18n="home6.foot_custom">Completely customised story</a></li>
      <li><a href="personalised-storybooks-for-adults.html" data-i18n="home6.foot_adults">Storybooks for adults</a></li>
      <li><a href="search.html" data-i18n="home6.foot_search">Search</a></li>
    </ul></div>
    <div><h2 data-i18n="home6.foot_help">Help</h2><ul>
      <li><a href="help.html" data-i18n="home6.nav_faq">FAQs</a></li>
      <li><a href="contact.html" data-i18n="home6.foot_contact">Contact us</a></li>
      <li><a href="track-order.html" data-i18n="home6.foot_track">Track your order</a></li>
      <li><a href="refund-policy.html" data-i18n="home6.foot_refund">Returns and refunds</a></li>
    </ul></div>
  </div>
  <nav class="foot-deliver" aria-labelledby="foot-deliver-t"><span id="foot-deliver-t" data-i18n="home6.foot_deliver">We deliver to</span><a href="personalised-books-uae.html" data-i18n="home6_regions.UAE">UAE</a><a href="personalised-books-saudi-arabia.html" data-i18n="home6_regions.Saudi">Saudi Arabia</a><a href="personalised-books-qatar.html" data-i18n="home6_regions.Qatar">Qatar</a><a href="personalised-books-kuwait.html" data-i18n="home6_regions.Kuwait">Kuwait</a><a href="personalised-books-bahrain.html" data-i18n="home6_regions.Bahrain">Bahrain</a><a href="personalised-books-oman.html" data-i18n="home6_regions.Oman">Oman</a></nav>
  <form class="foot-news" id="foot-news" novalidate>
    <div class="fn-copy">
      <span class="fn-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg></span>
      <div><h2 data-i18n="qa.news_t">Join our mailing list</h2><p data-i18n="qa.news_d">Be the first to hear about new stories, plus Eid, Ramadan and back-to-school editions. Just a few emails a year. Unsubscribe anytime.</p></div>
    </div>
    <div class="fn-field">
      <label class="fn-label" for="foot-news-email" data-i18n="qa.news_label">Email address</label>
      <div class="fn-row">
        <input type="email" id="foot-news-email" name="email" required autocomplete="email" inputmode="email" dir="ltr" placeholder="Enter your email" data-i18n-ph="qa.news_ph" />
        <button type="submit" class="btn btn-primary fn-btn" data-i18n="qa.news_btn">Subscribe</button>
      </div>
      <p class="fn-msg" id="foot-news-msg" role="status" aria-live="polite"></p>
    </div>
  </form>
  <div class="foot-bottom">
    <span data-i18n="home6.foot_copy">© 2027 Maison Jaber. All rights reserved.</span>
    <span class="powered" data-i18n="pg.powered">Powered by Maison Jaber FZ-LLC</span>
    <span><a href="privacy.html" data-i18n="home6.foot_privacy">Privacy</a> &nbsp;·&nbsp; <a href="terms.html" data-i18n="home6.foot_terms">Terms</a> &nbsp;·&nbsp; <a href="#" data-cookie-settings data-i18n="home6.foot_cookies">Cookie settings</a></span>
  </div>
  <p class="foot-entity" lang="en" dir="ltr">Hikaya by Maison Jaber FZ-LLC &middot; UAE</p>
</div></footer>`;
  }

  function mount() {
    const top = document.getElementById('hk-top');
    const foot = document.getElementById('hk-foot');
    if (top) top.outerHTML = topHtml();
    if (foot) foot.outerHTML = footHtml();
  }

  /* ---------------- Region + delivery ---------------- */
  const GCC_KEYS = ['UAE', 'Saudi', 'Qatar', 'Kuwait', 'Bahrain', 'Oman'];
  const regionKey = () => (window.hikayaRegionKey ? window.hikayaRegionKey() : 'UAE');
  const regionObj = k => (window.HIKAYA_REGIONS || {})[k || regionKey()];
  const countryName = k => t('home6_regions.' + k, k);
  const fmt = (amount, r) => window.hikayaFormatPrice ? window.hikayaFormatPrice(amount, r) : `${r ? r.symbol : 'AED'} ${Number(amount)}`;
  /* Delivery estimate per country (working days): UAE about 5, the rest of the GCC (incl. KSA) about 7.
     This is the ONE source for every delivery estimate on the site (story, personalise, checkout, FAQs). */
  const ETA_DAYS = { UAE: 5, Saudi: 7, Qatar: 7, Kuwait: 7, Bahrain: 7, Oman: 7 };
  function etaDays(k) { return ETA_DAYS[k || regionKey()] || 7; }
  function etaText(k) { return t('lx.eta', 'Estimated delivery to {country}: about {n} working days').replace('{country}', countryName(k || regionKey())).replace('{n}', etaDays(k)); }
  function etaShort(k) { return t('lx.eta_short', 'About {n} working days').replace('{n}', etaDays(k)); }
  /* Arrival dates (Dec 2026): the same working-day count as the homepage price card (UAE weekend Sat–Sun,
     other GCC Fri–Sat), shared so checkout, the review step and the Christmas cut-off all agree. */
  function addWorking(k, from, n) {
    const off = (k || regionKey()) === 'UAE' ? [0, 6] : [5, 6];
    const d = new Date(from); d.setHours(12, 0, 0, 0); let c = 0;
    while (c < n) { d.setDate(d.getDate() + 1); if (off.indexOf(d.getDay()) === -1) c++; }
    return d;
  }
  function arriveDate(k) { return addWorking(k, new Date(), etaDays(k)); }
  function fmtDay(d) {
    const ar = lang() === 'ar';
    return d.toLocaleDateString(ar ? 'ar-AE-u-nu-latn' : 'en-GB', { weekday: ar ? 'long' : 'short', day: 'numeric', month: ar ? 'long' : 'short' }).replace(',', '');
  }
  function arriveText(k) { return t('ux.arrive_by', 'Arrives by {date}').replace('{date}', fmtDay(arriveDate(k))); }
  /* Christmas / New Year cut-off (Dec 2026): the last day an order still arrives by 24 Dec (or by 31 Dec),
     worked out from the same delivery days, so it moves by itself if the delivery estimate changes.
     December only; null once the New Year cut-off has passed. */
  function lastOrderDay(k, deadline) {
    const today = new Date(); today.setHours(12, 0, 0, 0); let last = null;
    for (let i = 0; i < 40; i++) {
      const day = new Date(today); day.setDate(today.getDate() + i);
      if (addWorking(k, day, etaDays(k)) <= deadline) last = day; else break;
    }
    return last;
  }
  function seasonInfo(k) {
    const now = new Date(); if (now.getMonth() !== 11) return null;
    const y = now.getFullYear(); k = k || regionKey();
    const mk = (kind, last) => {
      const t0 = new Date(); t0.setHours(12, 0, 0, 0);
      return { kind, last, date: fmtDay(last), days: Math.round((last - t0) / 864e5) };
    };
    const lx = lastOrderDay(k, new Date(y, 11, 24, 23, 59)); if (lx) return mk('xmas', lx);
    const ln = lastOrderDay(k, new Date(y, 11, 31, 23, 59)); if (ln) return mk('ny', ln);
    return null;
  }
  function seasonLeft(s) {
    if (!s) return '';
    if (s.days <= 0) return t('ux.left_0', 'Last day to order: today');
    return t(s.days === 1 ? 'ux.left_1' : 'ux.left_n', 'Order by {date} · {n} days left').replace('{date}', s.date).replace('{n}', s.days);
  }
  function deliveryText(k) {
    const r = regionObj(k);
    if ((k || regionKey()) === 'UAE' || !r || !r.deliveryFee) return t('home6.del_uae', 'Free delivery across the UAE');
    return t('home6.del_gcc', 'Delivery to {country}: {fee}').replace('{country}', countryName(k || regionKey())).replace('{fee}', fmt(r.deliveryFee, r));
  }
  /* Christmas / New Year card: <div data-hk-season></div>. With data-hk-season-need it waits until the page
     marks it data-hk-season-ok="1" (story.html: only on Christmas stories, set by browse.js). */
  function renderSeason(k) {
    k = k || regionKey();
    document.querySelectorAll('[data-hk-season]').forEach(el => {
      const s = seasonInfo(k);
      if (!s || (el.hasAttribute('data-hk-season-need') && el.dataset.hkSeasonOk !== '1')) { el.hidden = true; el.innerHTML = ''; return; }
      el.hidden = false; el.classList.add('hk-season');
      el.innerHTML = `<b>${esc(t(s.kind === 'xmas' ? 'ux.xm_t' : 'ux.ny_t', 'Under the tree by Christmas'))}</b><span>${esc(seasonLeft(s))}</span>`;
    });
  }
  function renderRegion() {
    const k = regionKey(); const r = regionObj(k);
    const label = document.getElementById('region-label');
    if (label) label.textContent = `${countryName(k)} (${r ? r.currency : 'AED'})`;
    const rb = document.getElementById('region-btn'); if (rb) rb.setAttribute('aria-label', `${t('a11y.region', 'Choose your country and currency')}: ${countryName(k)} (${r ? r.currency : 'AED'})`); // QA-07: the accessible name keeps the current country, in the page language
    const msg = document.getElementById('delivery-msg');
    /* Phones show a short version so the message and the country/language buttons fit on one row (UAE only; GCC text wraps as before). */
    if (msg) { const full = deliveryText(k); const short = (k || regionKey()) === 'UAE' ? t('home6.del_uae_short', 'Free UAE delivery') : full; msg.innerHTML = `<span class="dl-full">${esc(full)}</span><span class="dl-short">${esc(short)}</span>`; }
    document.querySelectorAll('[data-hk-delivery]').forEach(el => { el.textContent = deliveryText(k); });
    document.querySelectorAll('[data-hk-eta]').forEach(el => { el.textContent = etaText(k); });
    document.querySelectorAll('[data-hk-eta-short]').forEach(el => { el.textContent = etaShort(k); });
    /* Christmas / New Year card on seasonal pages: <div data-hk-season></div> (hidden outside December). */
    document.querySelectorAll('[data-hk-price-now]').forEach(el => { el.innerHTML = priceHtml(el.dataset.hkFixed ? { fixed_price_aed: Number(el.dataset.hkFixed) } : null); });
    document.querySelectorAll('[data-hk-price-diff]').forEach(el => { const r = regionObj(k); if (r) el.textContent = fmt(Math.round((storyPriceValue({ fixed_price_aed: 199 }) - r.bookNow) * 100) / 100, r); });
    /* Ad landing-page offer facts (Nov 2026): <ul class="hk-offer" data-hk-offer="price box delivery eta privacy">.
       Region-aware (price, delivery, timing follow the chosen GCC country) and in the page language. */
    document.querySelectorAll('[data-hk-offer]').forEach(el => {
      const want = (el.getAttribute('data-hk-offer') || 'price box delivery eta privacy').split(/\s+/);
      const del = (k || regionKey()) === 'UAE' ? t('home6.del_uae_short', 'Free UAE delivery') : deliveryText(k);
      const parts = {
        price: `<li class="o-price">${priceHtml()} <span class="o-tier">· ${esc(t('lx.collection_tag', 'any story from our collection'))}</span></li>`, // 169 = collection stories (11 Dec 2026)
        box: `<li>${esc(t('lx.tr_box', 'Gift packaging included'))}</li>`,
        delivery: `<li>${esc(del)}</li>`,
        eta: `<li>${esc(t('lx.offer_eta', 'Delivered in about {n} working days').replace('{n}', etaDays(k)))}</li>`,
        privacy: `<li><a href="privacy.html" data-photo-privacy>${esc(t('lx.tr_private', "Your child's photo stays private"))}</a></li>`,
      };
      el.innerHTML = want.map(w => parts[w] || '').join('');
    });
    /* Homepage hero (Nov 2026): short delivery fact, and the Tabby/Tamara installment line.
       Tabby and Tamara are offered for UAE / AED orders only (region.js, checkout), so the line shows only there,
       with only the providers that are switched on. Amount = book price / 4 (AED 169 → AED 42.25), never shown as the book price. */
    document.querySelectorAll('[data-hk-delivery-short]').forEach(el => {
      const kk = k || regionKey(); const rr = regionObj(kk);
      el.textContent = (kk === 'UAE' || !rr || !rr.deliveryFee) ? t('home6.del_uae_short', 'Free UAE delivery')
        : t('home6.del_gcc_short', 'Delivery to {country}: {fee}').replace('{country}', countryName(kk)).replace('{fee}', fmt(rr.deliveryFee, rr));
    });
    document.querySelectorAll('[data-hk-bnpl]').forEach(el => {
      const kk = k || regionKey(); const rr = regionObj(kk);
      const on = { tabby: !!(window.hikayaTabbyOn && window.hikayaTabbyOn()), tamara: !!(window.hikayaTamaraOn && window.hikayaTamaraOn()) };
      const show = kk === 'UAE' && rr && rr.currency === 'AED' && rr.bookNow > 0 && (on.tabby || on.tamara);
      el.hidden = !show; if (!show) return;
      const amt = el.querySelector('.hx-bnpl-amt'); if (amt) amt.textContent = fmt(Math.round(rr.bookNow / 4 * 100) / 100, rr);
      el.querySelectorAll('[data-bnpl]').forEach(img => { img.hidden = !on[img.dataset.bnpl]; });
      /* Same size for both logos: the Tabby chip takes the width the Tamara badge actually draws at (same height). */
      const tmImg = el.querySelector('img[data-bnpl="tamara"]');
      if (tmImg && !tmImg.dataset.hxSized) {
        tmImg.dataset.hxSized = '1';
        const match = () => { const w = tmImg.getBoundingClientRect().width; if (w > 8) el.style.setProperty('--hx-chip-w', Math.round(w) + 'px'); };
        tmImg.addEventListener('load', match); if (tmImg.complete) match();
        window.addEventListener('resize', match);
      }
      const tm = el.querySelector('img.hx-logo-tamara'); // Tamara's official badge, in the page language (same asset as checkout)
      if (tm) { const want = `https://cdn.tamara.co/assets/svg/tamara-logo-badge-${lang() === 'ar' ? 'ar' : 'en'}.svg`; if (tm.getAttribute('src') !== want) tm.setAttribute('src', want); }
      const or = el.querySelector('.hx-or'); if (or) or.hidden = !(on.tabby && on.tamara);
    });
    document.querySelectorAll('[data-hk-price-line]').forEach(el => { const parts = t('lx.price_line', 'Personalised hardcover · {price} · Gift packaging included').split('{price}'); el.innerHTML = parts.map(esc).join(priceHtml()); });
    const menu = document.getElementById('region-menu');
    const regionWrap = document.querySelector('.utility .region');
    const available = GCC_KEYS.filter(key => regionObj(key));
    if (regionWrap) regionWrap.hidden = !available.length;
    if (menu) menu.innerHTML = GCC_KEYS.filter(key => regionObj(key)).map(key => `<li role="none"><button role="menuitemradio" aria-checked="${key === k}" data-region="${key}"><span>${esc(countryName(key))}</span><span class="cur">${esc(regionObj(key).currency)}</span></button></li>`).join('');
  }
  function initRegion() {
    const btn = document.getElementById('region-btn'); const menu = document.getElementById('region-menu');
    if (!btn || !menu) return;
    const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', e => {
      e.stopPropagation(); if (!menu.children.length) renderRegion(); if (!menu.children.length) return; const open = menu.hidden; menu.hidden = !open; btn.setAttribute('aria-expanded', String(open));
      if (open) { const cur = menu.querySelector('[aria-checked="true"]') || menu.querySelector('button'); cur && cur.focus(); }
    });
    menu.addEventListener('click', e => {
      const item = e.target.closest('[data-region]'); if (!item) return;
      if (window.hikayaPickRegion) window.hikayaPickRegion(item.dataset.region);
      else { try { localStorage.setItem('hikaya_region', item.dataset.region); } catch (_) {} renderRegion(); document.dispatchEvent(new CustomEvent('hikaya:regionchange')); }
      close(); btn.focus();
    });
    menu.addEventListener('keydown', e => {
      const items = [...menu.querySelectorAll('button')]; const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape') { close(); btn.focus(); }
    });
    document.addEventListener('click', e => { if (!e.target.closest('.region')) close(); });
    document.addEventListener('hikaya:regionchange', renderRegion);
  }

  /* ---------------- Language ---------------- */
  const PAGE = (location.pathname.split('/').pop() || 'index.html').replace(/\.html$/, '') || 'index';
  const BASE_TITLE = document.title;
  /* The SEO layer (netlify/edge-functions/hikaya-seo.js) already wrote this page's Google title and canonical in the language it served. */
  const SEO_LANG = (document.querySelector('meta[name="hk-seo-lang"]') || {}).content || '';
  function menuLabel(open) { return open ? t('a11y.menu_close', 'Close menu') : t('a11y.menu_open', 'Open menu'); }
  function renderLang() {
    const l = lang();
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { const v = t(el.getAttribute('data-i18n-aria')); if (v) el.setAttribute('aria-label', v); });
    const mb = document.getElementById('menu-btn'); if (mb) mb.setAttribute('aria-label', menuLabel(mb.getAttribute('aria-expanded') === 'true'));
    const pt = t('ttl.' + PAGE.replace(/-/g, '_'), ''); if (SEO_LANG) { if (SEO_LANG !== l) document.title = tIn('ttl.' + PAGE.replace(/-/g, '_'), l) || BASE_TITLE; } else document.title = (l === 'ar' && pt) ? pt : BASE_TITLE; // server SEO titles stay exactly as served
    document.querySelectorAll('.util-btn[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.querySelectorAll('[data-i18n-alt]').forEach(img => { const v = t(img.getAttribute('data-i18n-alt')); if (v) img.alt = v; });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { const v = t(el.getAttribute('data-i18n-ph')); if (v) el.placeholder = v; });
  }
  function initLang() {
    document.querySelectorAll('.util-btn[data-lang]').forEach(b => b.addEventListener('click', () => {
      if (window.hikayaSetLang) { window.hikayaSetLang(b.dataset.lang); return; }
      /* Safety net: if the translation engine failed to load, persist the choice and reload. */
      try { localStorage.setItem('hikaya_lang', b.dataset.lang); } catch (_) {}
      location.reload();
    }));
    document.addEventListener('hikaya:langchange', () => { renderLang(); renderRegion(); });
  }

  /* ---------------- Mobile nav + sticky CTA ---------------- */
  function initNav() {
    const btn = document.getElementById('menu-btn'); const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;
    const set = open => { nav.hidden = !open; btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', menuLabel(open)); };
    btn.addEventListener('click', () => set(nav.hidden));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !nav.hidden) { set(false); btn.focus(); } });
  }
  function initSticky() {
    const bar = document.getElementById('sticky-cta'); if (!bar || !('IntersectionObserver' in window)) return;
    const start = document.querySelector('[data-sticky-after]'); const end = document.querySelector('[data-sticky-hide]');
    const seen = { a: !!start, b: false };
    /* UI polish (19 Nov 2026): the bar also steps away while one of the page's own main buttons is on screen,
       so phones never show two "Create Their Story" buttons stacked on top of each other. */
    const inline = new Set();
    const update = () => bar.classList.toggle('show', !seen.a && !seen.b && inline.size === 0);
    if (start) new IntersectionObserver(([e]) => { seen.a = e.isIntersecting; update(); }).observe(start);
    if (end) new IntersectionObserver(([e]) => { seen.b = e.isIntersecting; update(); }).observe(end);
    const io = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) inline.add(e.target); else inline.delete(e.target); }); update(); }, { rootMargin: '0px 0px -90px 0px' });
    const watch = () => document.querySelectorAll('main .btn-primary').forEach(el => { if (!el.closest('#sticky-cta') && !el.__hkSticky) { el.__hkSticky = 1; io.observe(el); } });
    watch(); setTimeout(watch, 1500); // some sections render their buttons a moment later
    update();
  }

  /* ---------------- Newsletter sign-up (footer) ---------------- */
  document.addEventListener('submit', async e => {
    const form = e.target.closest && e.target.closest('#foot-news'); if (!form) return;
    e.preventDefault();
    const input = form.querySelector('input[type=email]'), msg = form.querySelector('.fn-msg'), btn = form.querySelector('button');
    const email = (input.value || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = t('qa.news_bad', 'Please enter a valid email address.'); msg.className = 'fn-msg bad'; input.focus(); return; }
    btn.disabled = true; msg.className = 'fn-msg'; msg.textContent = t('qa.news_sending', 'Signing you up…');
    try {
      const r = await fetch('/.netlify/functions/subscribe-newsletter', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, lang: lang(), oai: window.hikayaOaiContext ? window.hikayaOaiContext() : null }) });
      if (!r.ok) throw new Error();
      // ChatGPT Ads (Dec 2026): a NEW subscriber only; the server gives the lead id it also sent (marketing consent only).
      try { const j = await r.clone().json(); if (j && j.oai_lead_id && window.hikayaOaiLead) window.hikayaOaiLead(j.oai_lead_id); } catch (_) {}
      msg.textContent = t('qa.news_ok', "You're on the list. Check your inbox for a welcome note."); msg.className = 'fn-msg ok'; input.value = '';
      if (window.hikayaTrackEvent) window.hikayaTrackEvent('newsletter_signup', {});
    } catch (_) { msg.textContent = t('qa.news_err', 'Something went wrong. Please try again.'); msg.className = 'fn-msg bad'; }
    btn.disabled = false;
  });

  /* ---------------- Photo privacy (modal) ---------------- */
  const PRIV_ROWS = [
    ['why', 'Why we ask for a photo', 'We need one clear photo so we can illustrate your child as the hero of their book. That is the only reason we ask for it.'],
    ['use', 'How the photo is used', 'It is used to create the illustrations for the book you order. Each photo gets an automatic check that a face is visible and the image is suitable, and we use trusted service providers to create the illustrations and print the book. They only receive what is needed to make your book.'],
    ['who', 'Who can see it', 'Only the Maison Jaber team preparing your order, plus those service providers. Your child’s photo is never shared with anyone else.'],
    ['public', 'Never public without your permission', 'We never use your child’s photo or book in advertising, on social media or in a public gallery unless you have given us written permission.'],
    ['keep', 'How long we keep it', 'Uploaded photos are deleted 15 days after delivery. You can ask us to delete them sooner at any time.'],
    ['guardian', 'Who should upload', 'Only a parent or legal guardian, using a photo they have the right to share.'],
  ];
  function privacyHtml() {
    return `<div class="pv-dialog-inner">
      <button type="button" class="pv-x" data-pv-close aria-label="${esc(t('lx.close', 'Close'))}">×</button>
      <h2 id="pv-title">${esc(t('lx.pv_title', 'How we protect your child’s photo'))}</h2>
      <p class="pv-lede">${esc(t('lx.pv_lede', 'You are trusting us with something precious. Here is exactly what happens to the photo you upload.'))}</p>
      <dl>${PRIV_ROWS.map(([k, h, b]) => `<div><dt>${esc(t('lx.pv_' + k + '_t', h))}</dt><dd>${esc(t('lx.pv_' + k, b))}</dd></div>`).join('')}</dl>
      <p class="pv-contact">${esc(t('lx.pv_contact', 'Questions, or want a photo deleted now? Email us and a real person will reply, usually within a day.'))} <a href="mailto:hello@maison-jaber.com" dir="ltr">hello@maison-jaber.com</a></p>
      <p class="pv-more"><a href="privacy.html">${esc(t('lx.pv_policy', 'Read our full privacy policy'))}</a></p>
    </div>`;
  }
  let lastFocus = null;
  function openPrivacy() {
    let dlg = document.getElementById('pv-dialog');
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.id = 'pv-dialog'; dlg.className = 'pv-dialog'; dlg.setAttribute('aria-labelledby', 'pv-title');
      document.body.appendChild(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-pv-close]')) dlg.close(); });
      dlg.addEventListener('close', () => { document.documentElement.classList.remove('pv-open'); if (lastFocus) lastFocus.focus(); });
    }
    dlg.innerHTML = privacyHtml();
    lastFocus = document.activeElement;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.documentElement.classList.add('pv-open');
    const x = dlg.querySelector('.pv-x'); if (x) x.focus();
  }
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('[data-photo-privacy]');
    if (!a) return; e.preventDefault(); openPrivacy();
  });

  /* ---------------- Catalog + story cards ---------------- */
  /* Used only if the live catalogue cannot be reached. Mirrors the active stories in the dashboard (Oct 2026). */
  const SB = 'https://zxzlarlpoctpnnnvzced.supabase.co/storage/v1/object/public/site-photos/stories/';
  const FALLBACK_STORIES = [
    {"slug": "royal-garden-gathering", "title": "The Royal Garden Gathering", "title_ar": "الوليمة الملكية في الحديقة", "age_bands": ["2-4", "4-6"], "moments": ["friendship", "kindness", "imagination"], "occasions": ["school", "birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/royal-garden-gathering/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/royal-garden-gathering/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/royal-garden-gathering/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/royal-garden-gathering/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/royal-garden-gathering/l1-ar.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l2-ar.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l3-ar.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/royal-garden-gathering/l1.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l2.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l3.jpg", "https://maison-jaber.com/story-assets/royal-garden-gathering/l4.jpg"], "premise": {"en": "Today is dress-up day, and our little princess has a crown, a picnic blanket and a royal garden gathering planned with the teacher. But the blanket is crowded, a new friend is waiting at the edge, and then, WHOOSH, the wind arrives! A warm, funny story about kindness, friendship and making room for others, the most royal thing of all.", "ar": "اليوم يوم التنكّر، ولأميرتنا الصغيرة تاج وبطانية للنزهة ووليمة ملكية في الحديقة مع المعلّمة، لكن البطانية مزدحمة، وصديقة جديدة تنتظر عند الطرف، ثم هبّت الريح فجأة! قصة دافئة ومضحكة عن اللطف والصداقة وإفساح المكان للآخرين، وهو أجمل ما يفعله الملوك"}, "card_note": {"en": "A story about kindness and friendship", "ar": "قصة عن اللطف والصداقة"}, "sort_order": 0},
    {"slug": "my-dad-my-hero", "title": "My Dad, My Hero", "title_ar": "أبي بطلي", "age_bands": ["2-4", "4-6"], "moments": ["family", "imagination", "emotions"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/my-dad-my-hero/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/my-dad-my-hero/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/my-dad-my-hero/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/my-dad-my-hero/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/my-dad-my-hero/l1-ar.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l2-ar.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l3-ar.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/my-dad-my-hero/l1.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l2.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l3.jpg", "https://maison-jaber.com/story-assets/my-dad-my-hero/l4.jpg"], "premise": {"en": "Our little one is sure Dad has superpowers! He drives across town, fixes the favourite toy train and, in a big imagination, flies above the rooftops. But when a wheel rolls away and Dad needs a rest, they discover something even better than magic: a dad who loves them just as they are, and is loved right back. A warm, funny story about everyday heroes.", "ar": "صغيرنا متأكد أن بابا يملك قوى خارقة! يقود السيارة عبر المدينة، ويصلح القطار المفضل، ويطير في الخيال فوق أسطح البيوت، لكن حين تتدحرج عجلة ويحتاج بابا إلى الراحة، يكتشف شيئًا أجمل من السحر: أبًا يحبه كما هو، ويبادله الحب بكل قلبه، قصة دافئة ومضحكة عن أبطال الحياة اليومية"}, "card_note": {"en": "A love letter to Dad", "ar": "رسالة حب إلى بابا"}, "sort_order": 0},
    {"slug":  "leave-it-to-me", "title":  "Leave It to Me!", "title_ar":  "الفطور عليّ!", "age_bands":  ["2-4", "4-6"], "moments":  ["family", "growing", "confidence"], "occasions":  ["birthday", "eid", "justbecause"], "cover_image_url":  "https://maison-jaber.com/story-assets/leave-it-to-me/cover.jpg", "back_cover_url":  "https://maison-jaber.com/story-assets/leave-it-to-me/back.jpg", "cover_image_url_ar":  "https://maison-jaber.com/story-assets/leave-it-to-me/cover-ar.jpg", "back_cover_url_ar":  "https://maison-jaber.com/story-assets/leave-it-to-me/back-ar.jpg", "preview_images_ar":  ["https://maison-jaber.com/story-assets/leave-it-to-me/l1-ar.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l2-ar.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l3-ar.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l4-ar.jpg"], "preview_images":  ["https://maison-jaber.com/story-assets/leave-it-to-me/l1.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l2.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l3.jpg", "https://maison-jaber.com/story-assets/leave-it-to-me/l4.jpg"], "premise":  {"en":  "This morning, the little chef is in charge of breakfast! Toast for Mum, a very important job for a banana and a bowl of runaway blueberries. A sweet, funny story about helping, little mistakes and a love that is always there, even when everything spills.", "ar":  "هذا الصباح، الطاهي الصغير هو المسؤول عن الفطور! خبز محمّص لماما، ومهمة خاصة جدًا للموزة، وحبّات توت تتدحرج في كل مكان، قصة لطيفة ومضحكة عن المساعدة والأخطاء الصغيرة والحب الذي يبقى دائمًا حتى حين ينسكب كل شيء"}, "card_note":  {"en":  "A breakfast surprise for Mum", "ar":  "مفاجأة فطور لماما"}, "sort_order":  0},
    {"slug": "uae-national-day", "title": "Celebrating UAE National Day", "title_ar": "الاحتفال باليوم الوطني الإماراتي", "age_bands": ["2-4", "4-6"], "moments": ["family", "adventure"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/uae-national-day/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/uae-national-day/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/uae-national-day/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/uae-national-day/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/uae-national-day/l1-ar.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l2-ar.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l3-ar.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/uae-national-day/l1.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l2.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l3.jpg", "https://maison-jaber.com/story-assets/uae-national-day/l4.jpg"], "premise": {"en": "Dubai's shining towers, the calm beaches of Ras Al Khaimah and the wide roads of Abu Dhabi! A joyful journey across the Emirates with Dad that ends with flags, a big parade and fireworks over the city. A warm story about family, belonging and celebrating the country we call home.", "ar": "أبراج دبي اللامعة، وشواطئ رأس الخيمة الهادئة، وطرق أبوظبي الواسعة! رحلة مبهجة عبر الإمارات مع بابا تنتهي بالأعلام والموكب الكبير والألعاب النارية فوق المدينة، قصة دافئة عن العائلة والانتماء والاحتفال بالوطن الذي نحبه"}, "card_note": {"en": "A gift for UAE National Day", "ar": "هدية لليوم الوطني الإماراتي"}, "sort_order": 0},
    {"slug": "christmas-star", "title": "The Christmas Star That Went Missing", "title_ar": "نجمة الميلاد التي ضاعت", "age_bands": ["4-6", "6-8"], "moments": ["confidence", "kindness", "imagination"], "occasions": ["christmas", "birthday", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/christmas-star/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/christmas-star/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/christmas-star/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/christmas-star/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/christmas-star/l1-ar.jpg", "https://maison-jaber.com/story-assets/christmas-star/l2-ar.jpg", "https://maison-jaber.com/story-assets/christmas-star/l3-ar.jpg", "https://maison-jaber.com/story-assets/christmas-star/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/christmas-star/l1.jpg", "https://maison-jaber.com/story-assets/christmas-star/l2.jpg", "https://maison-jaber.com/story-assets/christmas-star/l3.jpg", "https://maison-jaber.com/story-assets/christmas-star/l4.jpg"], "premise": {"en": "On Christmas Eve, the little star has fallen from the sky into the snow! A magical winter adventure about helping a friend find their way home and discovering that you shine brightest simply by being you.", "ar": "في ليلة الميلاد، سقطت النجمة الصغيرة من السماء إلى الثلج! مغامرة شتوية ساحرة عن مساعدة صديق في العودة إلى مكانه، واكتشاف أنك تتألق أكثر حين تكون نفسك"}, "card_note": {"en": "A magical Christmas story", "ar": "قصة ميلادية ساحرة"}, "sort_order": 1},
    {"slug": "door-of-a-thousand-stars", "title": "Door of a Thousand Stars", "title_ar": "باب الألف نجمة", "age_bands": ["4-6", "6-8"], "moments": ["courage", "new", "confidence", "adventure"], "occasions": ["school", "birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l1-ar.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l2-ar.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l3-ar.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l1.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l2.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l3.jpg", "https://maison-jaber.com/story-assets/door-of-a-thousand-stars/l4.jpg"], "premise": {"en": "A talking star, a magical doorway and an adventure beyond the clouds! Help your child discover the courage to take one more step, even when a new beginning feels scary.", "ar": "نجمة تتكلّم، وباب سحري، ومغامرة فوق الغيوم! قصة تساعد طفلك على اكتشاف شجاعته ليخطو خطوة أخرى، حتى حين تبدو البداية الجديدة مخيفة"}, "card_note": {"en": "Perfect before a new school", "ar": "مثالية قبل بداية المدرسة"}, "sort_order": 2},
    {"slug": "storm-above-the-city", "title": "The Storm Above the City", "title_ar": "العاصفة فوق المدينة", "age_bands": ["4-6", "6-8"], "moments": ["adventure", "courage", "imagination", "friendship"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/storm-above-the-city/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/storm-above-the-city/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/storm-above-the-city/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/storm-above-the-city/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/storm-above-the-city/l1-ar.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l2-ar.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l3-ar.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/storm-above-the-city/l1.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l2.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l3.jpg", "https://maison-jaber.com/story-assets/storm-above-the-city/l4.jpg"], "premise": {"en": "Rubber ducks are falling from the sky and a strange storm is spinning over the city! A superhero adventure about staying calm, thinking cleverly and learning that even heroes need a helping hand.", "ar": "بطّات مطاطية تتساقط من السماء، وعاصفة غريبة تدور فوق المدينة! مغامرة بطولية عن الهدوء والتفكير الذكي، وعن أن الأبطال أيضًا يحتاجون إلى يد تساعدهم"}, "card_note": {"en": "A superhero adventure", "ar": "مغامرة بطولية"}, "sort_order": 3},
    {"slug": "to-the-rescue", "title": "To the Rescue!", "title_ar": "إلى الإنقاذ!", "age_bands": ["2-4", "4-6"], "moments": ["kindness", "friendship", "confidence"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/to-the-rescue/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/to-the-rescue/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/to-the-rescue/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/to-the-rescue/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/to-the-rescue/l1-ar.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l2-ar.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l3-ar.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/to-the-rescue/l1.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l2.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l3.jpg", "https://maison-jaber.com/story-assets/to-the-rescue/l4.jpg"], "premise": {"en": "A stuck ball, three little ducklings and a runaway kite! A cheerful neighbourhood adventure showing that you don't need a cape to be a hero, and that small hands can make a big difference.", "ar": "كرة عالقة، وثلاث بطّات صغيرة، وطائرة ورقية هاربة! مغامرة مبهجة في الحيّ تُظهر أنك لا تحتاج إلى عباءة لتكون بطلًا، وأن اليدين الصغيرتين تصنعان فرقًا كبيرًا"}, "card_note": {"en": "Small help, big difference", "ar": "مساعدة صغيرة وفرق كبير"}, "sort_order": 4},
    {"slug": "why-is-baby-looking-at-me", "title": "Why Is Baby Looking at Me?", "title_ar": "لماذا ينظر إليّ المولود الصغير؟", "age_bands": ["2-4", "4-6"], "moments": ["family", "emotions", "growing"], "occasions": ["newbaby", "birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l1-ar.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l2-ar.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l3-ar.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l1.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l2.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l3.jpg", "https://maison-jaber.com/story-assets/why-is-baby-looking-at-me/l4.jpg"], "premise": {"en": "A new baby brings big changes and lots of questions! A warm, playful story about finding your place, sharing little moments and discovering the joy of being an older sibling.", "ar": "مولود جديد يعني تغييرات كبيرة وأسئلة كثيرة! قصة دافئة ومرحة عن إيجاد مكانك في العائلة، ومشاركة اللحظات الصغيرة، واكتشاف فرحة أن تصبح الأخ الأكبر أو الأخت الكبرى"}, "card_note": {"en": "For new big brothers and sisters", "ar": "للإخوة الكبار الجدد"}, "sort_order": 5},
    {"slug": "grandpas-wild-safari", "title": "Grandpa's Wild Safari", "title_ar": "رحلة السفاري البرية مع الجد", "age_bands": ["2-4", "4-6"], "moments": ["family", "adventure", "growing"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/grandpas-wild-safari/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/grandpas-wild-safari/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/grandpas-wild-safari/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/grandpas-wild-safari/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/grandpas-wild-safari/l1-ar.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l2-ar.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l3-ar.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/grandpas-wild-safari/l1.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l2.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l3.jpg", "https://maison-jaber.com/story-assets/grandpas-wild-safari/l4.jpg"], "premise": {"en": "Elephants, giraffes, zebras and hidden cheetah cubs! A warm safari adventure with Grandpa about slowing down, looking closely and sharing a day you'll both remember.", "ar": "فيلة وزرافات وحمير وحشية، وأشبال فهد مختبئة! مغامرة سفاري دافئة مع الجد عن التمهّل والنظر بعناية، ومشاركة يوم لن تنسياه أبدًا"}, "card_note": {"en": "An adventure with Grandpa", "ar": "مغامرة مع الجد"}, "sort_order": 6},
    {"slug": "silver-wing-mission", "title": "The Silver-Wing Mission", "title_ar": "مهمة الجناح الفضي", "age_bands": ["6-8"], "moments": ["kindness", "friendship", "courage", "honesty"], "occasions": ["school", "birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/silver-wing-mission/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/silver-wing-mission/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/silver-wing-mission/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/silver-wing-mission/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/silver-wing-mission/l1-ar.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l2-ar.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l3-ar.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/silver-wing-mission/l1.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l2.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l3.jpg", "https://maison-jaber.com/story-assets/silver-wing-mission/l4.jpg"], "premise": {"en": "A spaceship, a playground mission and one brave choice. An exciting school adventure about standing beside a friend, welcoming others and discovering how kindness can change the day.", "ar": "سفينة فضاء، ومهمة في ساحة اللعب، وقرار شجاع واحد، مغامرة مدرسية مشوّقة عن الوقوف إلى جانب صديق، والترحيب بالآخرين، واكتشاف كيف يغيّر اللطف يومًا كاملًا"}, "card_note": {"en": "Kindness at school", "ar": "اللطف في المدرسة"}, "sort_order": 7},
    {"slug": "the-last-box", "title": "The Last Box", "title_ar": "الصندوق الأخير", "age_bands": ["2-4", "4-6"], "moments": ["change", "family", "emotions"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/the-last-box/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/the-last-box/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/the-last-box/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/the-last-box/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/the-last-box/l1-ar.jpg", "https://maison-jaber.com/story-assets/the-last-box/l2-ar.jpg", "https://maison-jaber.com/story-assets/the-last-box/l3-ar.jpg", "https://maison-jaber.com/story-assets/the-last-box/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/the-last-box/l1.jpg", "https://maison-jaber.com/story-assets/the-last-box/l2.jpg", "https://maison-jaber.com/story-assets/the-last-box/l3.jpg", "https://maison-jaber.com/story-assets/the-last-box/l4.jpg"], "premise": {"en": "Boxes in every room and one very important box still open! A gentle, heart-warming story about saying goodbye to an old home, keeping your favourite memories close and helping a new house start to feel like home.", "ar": "صناديق في كل غرفة، وصندوق واحد مهم جدًا ما زال مفتوحًا! قصة دافئة ولطيفة عن وداع البيت القديم، والاحتفاظ بأجمل الذكريات، ومساعدة البيت الجديد على أن يصبح بيتًا حقيقيًا"}, "card_note": {"en": "For a move to a new home", "ar": "لمن ينتقل إلى بيت جديد"}, "sort_order": 8},
    {"slug": "the-cracked-blue-vase", "title": "The Cracked Blue Vase", "title_ar": "المزهرية الزرقاء المكسورة", "age_bands": ["2-4", "4-6"], "moments": ["honesty", "emotions", "responsibility"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/the-cracked-blue-vase/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/the-cracked-blue-vase/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/the-cracked-blue-vase/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/the-cracked-blue-vase/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/the-cracked-blue-vase/l1-ar.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l2-ar.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l3-ar.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/the-cracked-blue-vase/l1.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l2.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l3.jpg", "https://maison-jaber.com/story-assets/the-cracked-blue-vase/l4.jpg"], "premise": {"en": "One tiny crack, a mountain of soggy napkins and a very sticky plan! A funny, gentle story about little mistakes, the worry of keeping a secret and how much lighter everything feels once you ask for help.", "ar": "شرخ صغير، وجبل من المناديل المبلّلة، وخطة لاصقة جدًا! قصة مرحة ولطيفة عن الأخطاء الصغيرة، وثقل القلق حين نخفي سرًّا، وكم يخفّ كل شيء حين نطلب المساعدة"}, "card_note": {"en": "Owning up, gently", "ar": "عن الصدق بلطف"}, "sort_order": 9},
    {"slug": "the-christmas-list", "title": "The Christmas List That Grew and Grew", "title_ar": "قائمة الميلاد التي كبرت وكبرت", "age_bands": ["4-6", "6-8"], "moments": ["kindness", "family", "growing"], "occasions": ["christmas", "birthday", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/the-christmas-list/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/the-christmas-list/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/the-christmas-list/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/the-christmas-list/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/the-christmas-list/l1-ar.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l2-ar.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l3-ar.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/the-christmas-list/l1.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l2.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l3.jpg", "https://maison-jaber.com/story-assets/the-christmas-list/l4.jpg"], "premise": {"en": "A Christmas list so long it curls right out of the bedroom door! A warm, funny festive story about wanting, giving and discovering that the best part of Christmas is making someone smile.", "ar": "قائمة ميلاد طويلة جدًا حتى خرجت من باب غرفة النوم! قصة ميلادية دافئة ومضحكة عن الرغبة والعطاء، واكتشاف أن أجمل ما في الميلاد هو أن ترسم ابتسامة على وجه أحدهم"}, "card_note": {"en": "A Christmas story about giving", "ar": "قصة ميلادية عن العطاء"}, "sort_order": 10},
    {"slug": "teddys-night-adventure", "title": "Teddy's Night Adventure", "title_ar": "مغامرة تيدي الليلية", "age_bands": ["2-4", "4-6"], "moments": ["bedtime", "courage", "friendship"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/teddys-night-adventure/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/teddys-night-adventure/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/teddys-night-adventure/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/teddys-night-adventure/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/teddys-night-adventure/l1-ar.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l2-ar.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l3-ar.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/teddys-night-adventure/l1.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l2.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l3.jpg", "https://maison-jaber.com/story-assets/teddys-night-adventure/l4.jpg"], "premise": {"en": "When Teddy starts talking, bedtime becomes an adventure! A cosy, gently funny story about following a tiny clue through a dark bedroom, finding familiar surprises and discovering that being brave can mean feeling a little scared together.", "ar": "عندما يبدأ تيدي بالكلام، يتحوّل وقت النوم إلى مغامرة! قصة دافئة ومرحة عن تتبّع خيط صغير في غرفة مظلمة، واكتشاف مفاجآت مألوفة، وأن الشجاعة قد تعني أحيانًا أن نشعر ببعض الخوف معًا"}, "card_note": {"en": "For little ones afraid of the dark", "ar": "للصغار الذين يخافون الظلام"}, "sort_order": 11},
    {"slug": "house-of-missing-things", "title": "The House of Missing Things", "title_ar": "منزل الأشياء الضائعة", "age_bands": ["2-4", "4-6"], "moments": ["responsibility", "growing", "family"], "occasions": ["school", "birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/house-of-missing-things/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/house-of-missing-things/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/house-of-missing-things/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/house-of-missing-things/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/house-of-missing-things/l1-ar.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l2-ar.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l3-ar.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/house-of-missing-things/l1.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l2.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l3.jpg", "https://maison-jaber.com/story-assets/house-of-missing-things/l4.jpg"], "premise": {"en": "One missing trainer, a vanished water bottle and a library book nowhere to be found! A funny little detective story about following the clues, remembering where things were last used and discovering that when everything has a home, finding it isn't a mystery.", "ar": "فردة حذاء مفقودة، وزجاجة ماء اختفت، وكتاب مكتبة لا أثر له! قصة تحقيق صغيرة ومرحة عن تتبّع الأدلة، وتذكّر آخر مكان استخدمنا فيه أشياءنا، واكتشاف أنه حين يكون لكل شيء مكان، لا يعود العثور عليه لغزًا"}, "card_note": {"en": "For little detectives who lose things", "ar": "للمحققين الصغار الذين يضيّعون أشياءهم"}, "sort_order": 12},
    {"slug": "just-one-more", "title": "Just One More", "title_ar": "فيديو واحد فقط", "age_bands": ["2-4", "4-6"], "moments": ["screen", "family", "imagination"], "occasions": ["birthday", "eid", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/just-one-more/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/just-one-more/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/just-one-more/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/just-one-more/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/just-one-more/l1-ar.jpg", "https://maison-jaber.com/story-assets/just-one-more/l2-ar.jpg", "https://maison-jaber.com/story-assets/just-one-more/l3-ar.jpg", "https://maison-jaber.com/story-assets/just-one-more/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/just-one-more/l1.jpg", "https://maison-jaber.com/story-assets/just-one-more/l2.jpg", "https://maison-jaber.com/story-assets/just-one-more/l3.jpg", "https://maison-jaber.com/story-assets/just-one-more/l4.jpg"], "premise": {"en": "Funny videos, a dancing llama and a giant blanket fort being built in the very next room! A cosy, funny story about the pull of “just one more”, putting the screen down and discovering that the best adventures are the ones we share together.", "ar": "فيديوهات مضحكة، ولاما ترقص، وحصن عملاق من البطانيات يُبنى في الغرفة المجاورة! قصة دافئة ومضحكة عن إغراء «واحد آخر فقط»، وعن ترك الشاشة جانبًا، واكتشاف أن أجمل المغامرات هي التي نعيشها معًا"}, "card_note": {"en": "Gentle help with screen time", "ar": "عن وقت الشاشة بلطف"}, "sort_order": 13},
    {"slug": "christmas-tree-door", "title": "The Christmas Tree Door", "title_ar": "باب شجرة عيد الميلاد", "age_bands": ["2-4", "4-6"], "moments": ["friendship", "kindness", "imagination"], "occasions": ["christmas", "birthday", "justbecause"], "cover_image_url": "https://maison-jaber.com/story-assets/christmas-tree-door/cover.jpg", "back_cover_url": "https://maison-jaber.com/story-assets/christmas-tree-door/back.jpg", "cover_image_url_ar": "https://maison-jaber.com/story-assets/christmas-tree-door/cover-ar.jpg", "back_cover_url_ar": "https://maison-jaber.com/story-assets/christmas-tree-door/back-ar.jpg", "preview_images_ar": ["https://maison-jaber.com/story-assets/christmas-tree-door/l1-ar.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l2-ar.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l3-ar.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l4-ar.jpg"], "preview_images": ["https://maison-jaber.com/story-assets/christmas-tree-door/l1.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l2.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l3.jpg", "https://maison-jaber.com/story-assets/christmas-tree-door/l4.jpg"], "premise": {"en": "A tiny red door in the Christmas tree, a sneezy little dragon and a parade about to begin! A cosy, magical festive adventure about friendship, finding another way when something doesn't fit, and making sure there's room for everyone.", "ar": "باب أحمر صغير في شجرة الميلاد، وتنّين صغير يعطس ثلجًا، وموكب على وشك أن يبدأ! مغامرة ميلادية دافئة وساحرة عن الصداقة، وإيجاد طريق آخر حين لا يتّسع المكان، والحرص على أن يكون هناك مكان للجميع"}, "card_note": {"en": "A cosy Christmas adventure", "ar": "مغامرة ميلادية دافئة"}, "sort_order": 14},
  ];

  let catalogPromise = null;
  function loadCatalog() {
    if (catalogPromise) return catalogPromise;
    catalogPromise = (async () => {
      let rows = FALLBACK_STORIES;
      try {
        const res = await fetch('/.netlify/functions/get-stories', { headers: { Accept: 'application/json' } });
        if (res.ok) { const data = await res.json(); const r = Array.isArray(data) ? data : data.stories; if (Array.isArray(r) && r.length) rows = r.filter(s => s.active !== false); }
      } catch (_) { /* fallback */ }
      // Completely Customised Story: no age groups anywhere on the shop (15 Dec 2026).
      // The adult storybook has its own page (your-story.html) and stays out of the children's shelves, search and gifts.
      return rows.filter(s => s && s.slug !== 'your-story-your-way').map(s => (s && s.custom_story) ? { ...s, age_bands: [], age_ranges: null } : s).map(localizeStory);
    })();
    return catalogPromise;
  }

  /* Arabic artwork: when the site is in Arabic, a story's cover, back cover and "Look inside" pages
     come from the *_ar fields (uploaded in the dashboard), falling back to the English artwork for any
     story that has no Arabic version yet. Getters, so switching language re-renders with the right images. */
  function localizeStory(s) {
    if (!s || s.__localized) return s;
    const o = { ...s, cover_image_url_en: s.cover_image_url || null };
    const en = { cover_image_url: s.cover_image_url || null, back_cover_url: s.back_cover_url || null, preview_images: Array.isArray(s.preview_images) ? s.preview_images : [], gallery_images: Array.isArray(s.gallery_images) ? s.gallery_images.filter(Boolean) : [] };
    const ar = { cover_image_url: s.cover_image_url_ar || null, back_cover_url: s.back_cover_url_ar || null, preview_images: Array.isArray(s.preview_images_ar) ? s.preview_images_ar.filter(Boolean) : [], gallery_images: Array.isArray(s.gallery_images_ar) ? s.gallery_images_ar.filter(Boolean) : [] };
    const pick = k => (lang() === 'ar' && (Array.isArray(ar[k]) ? ar[k].length : ar[k])) ? ar[k] : en[k];
    ['cover_image_url', 'back_cover_url', 'preview_images', 'gallery_images'].forEach(k => Object.defineProperty(o, k, { get: () => pick(k), enumerable: true, configurable: true }));
    Object.defineProperty(o, 'cover', { get: () => pick('cover_image_url'), enumerable: true, configurable: true });
    Object.defineProperty(o, '__localized', { value: true });
    return o;
  }

  /* One theme system for the whole site (Our World tiles, filters, age pages, story cards).
     Each story "moment" from the dashboard maps to one of these six. */
  const THEMES = {
    courage: ['confidence', 'courage', 'new'],
    kindness: ['kindness', 'friendship'],
    emotions: ['emotions', 'honesty'],
    imagination: ['adventure', 'bedtime', 'imagination'],
    family: ['family'],
    growing: ['growing', 'change', 'screen', 'responsibility'],
  };
  const groupOf = m => Object.keys(THEMES).find(g => THEMES[g].includes(m)) || null;
  const groupLabel = g => t('pg.w_' + g, g.charAt(0).toUpperCase() + g.slice(1));
  const THEME_KEYS = { screen: 'th_screen', growing: 'th_growing' };
  function bandNums(bands) { return (bands || []).flatMap(b => String(b).split('-').map(Number)).filter(n => !isNaN(n)); }
  function rangeText(a, b) { return t('a11y.age_range', 'Ages {a}–{b}').replace('{a}', a).replace('{b}', b); }
  /* Ages are shown as the site's bands (2–4 · 4–6 · 6–8), matching the filters and personalise steps:
     "Ages 4–6 · 6–8" / "من 4 إلى 6 ومن 6 إلى 8 سنوات". A single band reads "Ages 6–8". */
  function ageText(bands) {
    const list = (bands || []).map(b => String(b).split('-').map(Number)).filter(p => p.length === 2 && !isNaN(p[0]) && !isNaN(p[1])).sort((x, y) => x[0] - y[0]);
    if (!list.length) return '';
    if (list.length === 1) return rangeText(list[0][0], list[0][1]);
    if (lang() === 'ar') return 'من ' + list.map(p => `${p[0]} إلى ${p[1]}`).join(' ومن ') + ' سنوات';
    return t('a11y.ages_prefix', 'Ages') + ' ' + list.map(p => `${p[0]}–${p[1]}`).join(' · ');
  }
  function themeLabel(m) { if (!m) return ''; const g = groupOf(m); return g ? groupLabel(g) : t('home6.' + (THEME_KEYS[m] || 'th_' + m), m.charAt(0).toUpperCase() + m.slice(1)); }
  function arTitle(s) { return s.title_ar || (s.title_i18n && s.title_i18n.ar) || s.ar || ''; }
  function title(s) { return (lang() === 'ar' && arTitle(s)) ? arTitle(s) : s.title; }
  function tIn(key, l) { const [ns, k] = key.split('.'); const e = ((window.HIKAYA_TRANSLATIONS || {})[ns] || {})[k]; return e ? (e[l] || e.en || '') : ''; }
  function titleHtml(s) {
    const slot = `<span class="name-slot">${esc(t('home6.name_slot', 'Name'))}</span>`;
    return esc(title(s)).replace(/\[NAME\]/g, slot);
  }
  function titlePlain(s) { return title(s).replace(/\[NAME\]/g, t('home6.name_slot', 'Name')); }
  function localized(v) { if (!v) return ''; if (typeof v === 'string') return v; return v[lang()] || v.en || ''; }
  /* Brand rule: no full stops in Arabic copy (dashboard text included). */
  function arPunct(v) { return lang() === 'ar' ? String(v).replace(/([\u0600-\u06FF)»])\.\s+(?=[\u0600-\u06FF«])/g, '$1، ').replace(/\.\s*$/, '') : v; }
  function premise(s) { return arPunct(localized(s.premise) || s.description || localized(s.card_note) || ''); }
  /* Country landing pages (personalised-books-*.html, <html data-hikaya-country="OM">) keep their market on every
     purchase link: story and personalise links carry ?country=OM, so the next page stays in that country's
     currency and delivery (13 Dec 2026). Arabic links also keep lang=ar. Pages without the attribute are unchanged. */
  function fixedMarketParams() {
    const p = new URLSearchParams();
    const country = (document.documentElement.dataset.hikayaCountry || '').toUpperCase();
    if (/^[A-Z]{2}$/.test(country)) p.set('country', country);
    if (lang() === 'ar') p.set('lang', 'ar');
    return p;
  }
  function marketHref(path, params) {
    const p = new URLSearchParams(params || {});
    fixedMarketParams().forEach((v, k) => p.set(k, v));
    return `${path}?${p.toString()}`;
  }
  function storyHref(s) { return marketHref('story.html', { s: s.slug }); }
  function personaliseHref(s) { return marketHref('personalize.html', { story: s.slug }); }
  /* One short emotional line for cards: the first sentence of the story's premise. */
  function oneLiner(s) {
    const p = premise(s); if (!p) return '';
    const m = p.match(/^.+?[.!?؟](?=\s|$)/); return (m ? m[0] : p).replace(/[.]$/, lang() === 'ar' ? '' : '.');
  }
  function coverHtml(s, extraClass, opts) {
    opts = opts || {};
    const alt = opts.alt ? esc(tpl(t('lx.cover_alt', 'Cover of {title}'), { title: titlePlain(s) })) : '';
    /* QA-09: cards use the 600px cover (cover-600.jpg) when it exists next to the full-size file.
       Speed (Nov 2026): every shop cover also has a 900px WebP (cover-900.webp, ~80 KB instead of ~250 KB),
       so phones with sharp screens and the story page's main cover no longer download the 1200px JPG.
       If a size is ever missing (e.g. a new story without it), the image drops its size list and uses src. */
    const shop = /\/story-assets\/[^/]+\/cover(-ar|-3d)?\.jpg$/.test(s.cover || '');
    const small = shop && !opts.eager ? s.cover.replace(/\.jpg$/, '-600.jpg') : '';
    /* sizes = how wide a card really is: ~62vw in the phone carousels, ~46vw in the phone grid, ~300px on desktop.
       (It used to say 92vw on phones, which made phones download the 1200px file for a ~230px card.) */
    const sizes = opts.eager ? '(max-width: 767px) 100vw, 46vw' : '(max-width: 767px) 62vw, (max-width: 1023px) 34vw, 300px';
    const srcset = shop ? ` srcset="${esc(s.cover.replace(/\.jpg$/, '-600.jpg'))} 600w, ${esc(s.cover.replace(/\.jpg$/, '-900.webp'))} 900w, ${esc(s.cover)} 1200w" sizes="${sizes}" onerror="this.onerror=null;this.removeAttribute('srcset')"` : '';
    const img = s.cover ? `<img src="${esc(small || s.cover)}"${srcset} alt="${alt}"${opts.eager || opts.load === 'high' ? ' fetchpriority="high"' : opts.load === 'eager' ? '' : ' loading="lazy"'} decoding="async" width="560" height="560" />` : '';
    return `<div class="cover${extraClass ? ' ' + extraClass : ''}">${img}${s.cover ? '' : `<div class="ttl" aria-hidden="true"><small>Hikaya</small><span>${titleHtml(s)}</span></div>`}</div>`;
  }
  function tpl(str, o) { return Object.keys(o).reduce((a, k) => a.split('{' + k + '}').join(o[k]), str); }
  /* "Includes someone special" (Nov 2026, messaging only): stories where family members can join the
     child. Source of truth is family.js (HikayaFamily.STORIES); this copy is used on pages that don't load
     family.js. Keep the two lists in step. */
  const FAMILY_FALLBACK = { 'house-of-missing-things': ['mother', 'father'], 'grandpas-wild-safari': ['grandfather'], 'the-christmas-list': ['mother', 'grandmother'], 'the-last-box': ['mother'], 'just-one-more': ['mother', 'father'], 'royal-garden-gathering': ['teacher', 'friend'], 'uae-national-day': ['father'], 'leave-it-to-me': ['mother'], 'my-dad-my-hero': ['father'] };
  const FAMILY_LABELS = { mother: { en: 'Mum', ar: 'الأم' }, father: { en: 'Dad', ar: 'الأب' }, grandfather: { en: 'Grandpa', ar: 'الجد' }, grandmother: { en: 'Grandma', ar: 'الجدة' }, teacher: { en: 'Teacher', ar: 'المعلّمة' }, friend: { en: 'Friend', ar: 'الصديقة' } };
  function familyRoles(slug) { const map = (window.HikayaFamily && window.HikayaFamily.STORIES) || FAMILY_FALLBACK; return (map[slug] || []).slice(); }
  function familyCopy(slug) {
    const roles = familyRoles(slug); if (!roles.length) return null;
    const ar = lang() === 'ar';
    const names = roles.map(r => (FAMILY_LABELS[r] || {})[ar ? 'ar' : 'en'] || r);
    const who = names.length < 2 ? names[0] : (ar ? names.slice(0, -1).join('، ') + ' و' + names[names.length - 1] : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1]);
    const two = roles.length > 1;
    return ar ? {
      badge: 'يشمل شخصًا مميزًا', heading: 'قصة يشاركها مع من يحب',
      body: `يبقى طفلك بطل القصة، وفي هذه القصة يشاركه ${who} لحظات مختارة من المغامرة`,
      limit: two ? 'يمكنك إضافة شخصين عزيزين كحد أقصى في هذه القصة' : 'يمكنك إضافة شخص عزيز واحد في هذه القصة',
    } : {
      badge: 'Includes someone special', heading: 'A story shared with someone they love.',
      body: `Your child remains the hero. In this story, ${who} ${two ? 'join' : 'joins'} selected moments of the adventure.`,
      limit: two ? 'You can add up to two loved ones in this story.' : 'You can add one loved one in this story.',
    };
  }
  function cardHtml(s, tag, load) { // load: 'high' / 'eager' for covers in the first screen, otherwise lazy
    const age = ageText(s.age_bands); const th = themeLabel((s.moments || [])[0]); const line = oneLiner(s);
    tag = tag || 'li';
    return `<${tag} class="story-card">${coverHtml(s, '', { load })}
      <div class="body"><h3><a href="${esc(storyHref(s))}">${titleHtml(s)}</a></h3>
      <div class="meta">${age ? `<span class="age">${esc(age)}</span>` : ''}${th ? `<span class="theme">${esc(th)}</span>` : ''}${familyCopy(s.slug) ? `<span class="hk-special">${esc(familyCopy(s.slug).badge)}</span>` : ''}${s.custom_story ? `<span class="hk-special hk-cs-badge">${esc(t('cs.card_badge', 'Written & illustrated just for your child'))}</span>` : ''}</div>
      ${line ? `<p class="line">${esc(line)}</p>` : ''}
      <p class="card-price" data-hk-price-now${fixedAed(s) ? ` data-hk-fixed="${fixedAed(s)}"` : ''}>${priceHtml(s)}</p>
      <div class="card-ctas"><a class="btn btn-primary btn-sm" href="${esc(personaliseHref(s))}">${esc(t('lx.personalise', 'Personalise this story'))}</a>${(Array.isArray(s.preview_images) && s.preview_images.some(Boolean) && s.cover_image_url) ? `<a class="card-link" href="${esc(storyHref(s))}#inside">${esc(t('lx.see_inside', 'See inside'))}</a>` : ''}</div>
      </div></${tag}>`;
  }
  function skeletonHtml(n, tag) { tag = tag || 'li'; return Array.from({ length: n }, () => `<${tag} class="story-card is-skeleton" aria-hidden="true"><div class="cover"></div><div class="body"><span class="sk sk-t"></span><span class="sk sk-m"></span><span class="sk sk-l"></span></div></${tag}>`).join(''); }
  function inBand(s, band) {
    if (!band) return true;
    const [lo, hi] = band.split('-').map(Number);
    const bands = (s.age_bands && s.age_bands.length) ? s.age_bands : ['2-8'];
    return bands.some(b => { const [a, z] = String(b).split('-').map(Number); return a < hi && z > lo; });
  }

  /* ---------------- Carousels (any .track with .arrow-btn[aria-controls]) ---------------- */
  function updateArrows(track) {
    const max = track.scrollWidth - track.clientWidth - 4; const pos = Math.abs(track.scrollLeft);
    document.querySelectorAll(`.arrow-btn[aria-controls="${track.id}"]`).forEach(btn => { btn.disabled = Number(btn.dataset.dir) < 0 ? pos < 4 : pos >= max; });
  }
  function initCarousels(root) {
    (root || document).querySelectorAll('.arrow-btn[aria-controls]').forEach(btn => {
      if (btn.dataset.bound) return; btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const track = document.getElementById(btn.getAttribute('aria-controls')); if (!track) return;
        const card = track.firstElementChild; const w = card ? card.getBoundingClientRect().width + 18 : track.clientWidth;
        const per = Math.max(1, Math.round(track.clientWidth / w) - 1);
        track.scrollBy({ left: Number(btn.dataset.dir) * w * per * (isRTL() ? -1 : 1), behavior: 'smooth' });
      });
    });
    (root || document).querySelectorAll('.track').forEach(track => {
      if (track.dataset.bound) { updateArrows(track); return; } track.dataset.bound = '1';
      let raf; track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => updateArrows(track)); }, { passive: true });
      updateArrows(track);
    });
  }
  window.addEventListener('resize', () => document.querySelectorAll('.track').forEach(updateArrows));

  /* ---------------- Price helpers ---------------- */
  /* Fixed-price stories (Nov 2026, e.g. the Completely Customised Story, AED 199): their own price in the
     shopper's currency, no "was" price and no discounts. Pass the story record (or { fixed_price_aed }). */
  const fixedAed = s => (s && Number(s.fixed_price_aed) > 0) ? Number(s.fixed_price_aed) : 0;
  function storyPriceValue(s) { const r = regionObj(); if (!r) return fixedAed(s) || 169; return fixedAed(s) ? (window.hikayaCodeAmount ? window.hikayaCodeAmount(fixedAed(s), r) : fixedAed(s)) : r.bookNow; }
  function priceNow(s) { const r = regionObj(); return r ? fmt(storyPriceValue(s), r) : 'AED ' + (fixedAed(s) || 169); }
  function priceWas(s) { if (!window.HIKAYA_SHOW_WAS || fixedAed(s)) return ''; const r = regionObj(); return r && r.bookWas > r.bookNow ? fmt(r.bookWas, r) : ''; }
  /* "Was X, now Y" markup used everywhere a book price is shown (struck-through was + bold now). */
  function priceHtml(s) {
    const was = priceWas(s), now = priceNow(s);
    return was ? `<s class="hk-was"><span class="sr-only">${esc(t('lx.was', 'Was'))} </span><bdi>${esc(was)}</bdi></s> <span class="hk-now"><span class="sr-only">${esc(t('lx.now', 'now'))} </span><bdi>${esc(now)}</bdi></span>` : `<span class="hk-now"><bdi>${esc(now)}</bdi></span>`;
  }

  /* ---------------- Shop by occasion ---------------- */
  /* Every Hikaya book suits any gifting moment, so most occasions show the whole collection.
     A few narrow it by story slug or "moments". A story can also carry its own `occasions` array from the dashboard. */
  const OCCASIONS = [
    { key: 'birthday', icon: '<path d="M5 21h14v-8H5z"/><path d="M3.5 21h17M5 16.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0"/><path d="M8 13V10M12 13V10M16 13V10"/><path d="M8 7.5c-.7-.8-.7-1.6 0-2.5.7.9.7 1.7 0 2.5zM12 7.5c-.7-.8-.7-1.6 0-2.5.7.9.7 1.7 0 2.5zM16 7.5c-.7-.8-.7-1.6 0-2.5.7.9.7 1.7 0 2.5z"/>' },
    { key: 'eid', icon: '<path d="M15.5 3.5a8.5 8.5 0 1 0 5 13.2A7 7 0 0 1 15.5 3.5z"/><path d="M18 6.5l.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2z"/>' },
    { key: 'christmas', icon: '<path d="M12 3l3.5 5h-2L17 13h-2.5l3.5 5H6l3.5-5H7l3.5-5h-2z"/><path d="M12 18v3"/>' },
    { key: 'newbaby', slugs: ['why-is-baby-looking-at-me'], icon: '<circle cx="12" cy="7.5" r="3.5"/><path d="M6 20c.8-4.2 3.2-6.5 6-6.5s5.2 2.3 6 6.5"/><path d="M10.6 7.6h.01M13.4 7.6h.01"/>' },
    { key: 'school', moments: ['new', 'courage', 'confidence', 'friendship'], icon: '<path d="M6 8h12a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V9a1 1 0 0 1 1-1z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 13h6"/>' },
    { key: 'justbecause', icon: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>' },
  ];
  const occasion = k => OCCASIONS.find(o => o.key === k) || null;
  const occasionLabel = k => t('occ.' + k, k);
  function inOccasion(s, k) {
    const o = occasion(k); if (!o) return true;
    if (Array.isArray(s.occasions) && s.occasions.length) return s.occasions.includes(k);
    if (o.slugs) return o.slugs.includes(s.slug);
    return !o.moments || (s.moments || []).some(m => o.moments.includes(m));
  }
  /* Occasion merchandising (19 Nov 2026): every story is tagged for birthdays, so the birthday shelf opened with
     UAE National Day and Christmas books. Tags stay as they are (nothing leaves the catalogue); on an occasion page,
     stories tied to a different season simply move to the back. KEEP IN SYNC with netlify/edge-functions/hikaya-seo.js. */
  const SEASONS = { christmas: s => (s.occasions || []).includes('christmas') || /christmas/i.test(s.slug || ''), nationalday: s => /national-day/i.test(s.slug || '') };
  /* Shop order: the Completely Customised Story always comes first. Seasonal stories lead only while a book can still
     arrive in time, and go to the back out of season (22 Dec 2026): Christmas 1 Nov-17 Dec, UAE National Day 1-24 Nov.
     Dates are UTC month-day. Used as the first sort key on the homepage shelves, the stories page ("Featured" sort),
     age pages and "they may also love". KEEP IN SYNC with hikaya-seo.js. */
  const SEASON_LEAD = { christmas: ['11-01', '12-17'], nationalday: ['11-01', '11-24'] };
  function shopRank(s) {
    if (s && s.custom_story) return 0;
    const md = new Date().toISOString().slice(5, 10);
    const k = Object.keys(SEASONS).find(x => SEASONS[x](s || {}));
    if (!k) return 2;
    return md >= SEASON_LEAD[k][0] && md <= SEASON_LEAD[k][1] ? 1 : 3;
  }
  /* 3D cartoon style (3 Dec 2026): only stories with cartoon_option on (the Completely Customised Story). */
  const CARTOON_COVER_FALLBACK = 'https://maison-jaber.com/story-assets/completely-customised-story/cover-3d.jpg';
  function hasCartoon(s) { return !!(s && s.cartoon_option); }
  function cartoonCover(s) { return (s && s.cartoon_cover_url) || CARTOON_COVER_FALLBACK; }
  function occasionRank(list, k) {
    if (!k) return list;
    const other = s => Object.keys(SEASONS).some(season => season !== k && SEASONS[season](s));
    return list.map((s, i) => ({ s, i, w: other(s) ? 1 : 0 })).sort((a, b) => a.w - b.w || a.i - b.i).map(x => x.s);
  }
  const occIcon = o => `<span class="occ-ico" aria-hidden="true"><svg viewBox="0 0 24 24">${o.icon}</svg></span>`;

  /* ---------------- WhatsApp help ---------------- */
  /* Business WhatsApp number in international format, digits only (e.g. '9715XXXXXXXX').
     Leave empty and the WhatsApp button stays hidden everywhere. */
  const WHATSAPP_NUMBER = '971508011769';
  const WHATSAPP_DISPLAY = '+971 50 801 1769';
  const WA_SKIP = ['admin', 'login', 'invoice', 'birthday'];
  /* WhatsApp reach (Dec 2026): every button opens a small "Ask us" sheet with quick topics. Each topic opens WhatsApp
     with a ready message in the page language (naming the story when the page knows it), so the chat starts with context.
     Customers always start the chat themselves; nothing is ever sent to them. */
  const WA_TXT = {
    en: {
      ask: 'Ask us', ask_long: 'Ask us on WhatsApp', sub: 'A real person from our team, usually within minutes',
      t_story: 'About this story', t_photo: 'Help with the photo', t_delivery: 'Delivery and gifting', t_pay: 'Help with payment',
      t_custom: 'My own story idea', t_order: 'My order', t_other: 'Something else', close: 'Close',
      m_story: 'Hi Hikaya, I have a question about {s}', m_photo: 'Hi Hikaya, I need help with the photo for my child’s book{s}',
      m_delivery: 'Hi Hikaya, I have a question about delivery and gifting', m_pay: 'Hi Hikaya, I need help paying for my order',
      m_custom: 'Hi Hikaya, I have an idea for a completely customised story', m_order: 'Hi Hikaya, I have a question about my order',
      m_other: 'Hi Hikaya, I have a question',
      n_photo: 'Not sure which photo works best? Send it to us on WhatsApp and we’ll check it for you.',
      n_pay: 'Payment not going through? Message us on WhatsApp and we’ll help you finish your order.',
      n_link: 'Ask us on WhatsApp'
    },
    ar: {
      ask: 'اسألنا', ask_long: 'اسألنا على واتساب', sub: 'شخص حقيقي من فريقنا، عادةً خلال دقائق',
      t_story: 'عن هذه القصة', t_photo: 'مساعدة في الصورة', t_delivery: 'التوصيل والهدايا', t_pay: 'مساعدة في الدفع',
      t_custom: 'فكرة قصة خاصة بي', t_order: 'طلبي', t_other: 'سؤال آخر', close: 'إغلاق',
      m_story: 'مرحباً حكاية، عندي سؤال عن {s}', m_photo: 'مرحباً حكاية، أحتاج مساعدة في صورة طفلي{s}',
      m_delivery: 'مرحباً حكاية، عندي سؤال عن التوصيل والهدايا', m_pay: 'مرحباً حكاية، أحتاج مساعدة في دفع طلبي',
      m_custom: 'مرحباً حكاية، عندي فكرة لقصة مخصصة بالكامل', m_order: 'مرحباً حكاية، عندي سؤال عن طلبي',
      m_other: 'مرحباً حكاية، عندي سؤال',
      n_photo: 'مش متأكد أي صورة أنسب؟ أرسلها لنا على واتساب ونتأكد منها لك',
      n_pay: 'الدفع لا يكتمل؟ راسلنا على واتساب ونساعدك في إتمام طلبك',
      n_link: 'اسألنا على واتساب'
    }
  };
  const waT = k => { const L = WA_TXT[lang() === 'ar' ? 'ar' : 'en']; return L[k] != null ? L[k] : WA_TXT.en[k]; };
  const waStory = () => (document.body && document.body.dataset.waTopic || '').trim();
  function waHref(topic) {
    const story = waStory();
    let msg;
    if (topic === 'story' && story) msg = waT('m_story').replace('{s}', story);
    else if (topic === 'photo') msg = waT('m_photo').replace('{s}', story ? (lang() === 'ar' ? ' – ' : ' – ') + story : '');
    else if (topic && waT('m_' + topic)) msg = waT('m_' + topic);
    else msg = story ? t('wa.msg_page', 'Hi Hikaya, I have a question about {page}').replace('{page}', story) : t('wa.msg', 'Hi Hikaya, I have a question');
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }
  /* Topics shown per page, most likely first (4 max, plus "Something else"). */
  function waTopics() {
    const story = !!waStory();
    if (PAGE === 'checkout' || PAGE === 'cart') return ['pay', 'delivery', 'photo', 'order'];
    if (PAGE === 'personalize' || PAGE === 'add-photo' || PAGE === 'cover-preview' || PAGE === 'free-cover-preview') return [story ? 'story' : null, 'photo', 'delivery', 'custom'].filter(Boolean);
    if (PAGE === 'track-order' || PAGE === 'account') return ['order', 'delivery'];
    return [story ? 'story' : null, 'photo', 'delivery', 'custom'].filter(Boolean);
  }
  const waTrack = (where, topic) => { try { window.hikayaTrackEvent && window.hikayaTrackEvent('whatsapp_click', { page: PAGE, where, topic: topic || '', step: where + (topic ? ':' + topic : '') }); } catch (_) {} };
  const WA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 5-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z"/></svg>';
  /* The "Ask us" sheet: bottom sheet on phones, small card above the button on desktop. */
  let waSheet = null, waLastBtn = null;
  function waRenderSheet() {
    if (!waSheet) return;
    const rows = waTopics().concat('other').map(k => `<a class="wa-topic" href="${esc(waHref(k))}" target="_blank" rel="noopener" data-wa-topic="${k}"><span>${esc(waT('t_' + k))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`).join('');
    waSheet.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr');
    waSheet.innerHTML = `<div class="wa-sheet-card" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="wa-sheet-h"><div class="wa-sheet-head"><span class="wa-sheet-ico">${WA_SVG}</span><div><p class="wa-sheet-h" id="wa-sheet-h">${esc(waT('ask_long'))}</p><p class="wa-sheet-sub">${esc(waT('sub'))}</p></div><button type="button" class="wa-sheet-x" aria-label="${esc(waT('close'))}">×</button></div><div class="wa-topics">${rows}</div></div>`;
  }
  function waOpen(btn, where) {
    if (!waSheet) {
      waSheet = document.createElement('div'); waSheet.className = 'wa-sheet'; waSheet.hidden = true;
      waSheet.addEventListener('click', e => {
        const a = e.target.closest('.wa-topic');
        if (a) { waTrack(waSheet.dataset.where || 'button', a.getAttribute('data-wa-topic')); setTimeout(waClose, 150); return; }
        if (e.target === waSheet || e.target.closest('.wa-sheet-x')) waClose();
      });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && waSheet && !waSheet.hidden) waClose(); });
      document.body.appendChild(waSheet);
    }
    waLastBtn = btn; waSheet.dataset.where = where;
    waRenderSheet(); waSheet.hidden = false;
    requestAnimationFrame(() => { waSheet.classList.add('is-open'); const f = waSheet.querySelector('.wa-sheet-card'); f && f.focus({ preventScroll: true }); });
    try { window.hikayaTrackEvent && window.hikayaTrackEvent('whatsapp_open', { page: PAGE, where }); } catch (_) {}
  }
  function waClose() {
    if (!waSheet || waSheet.hidden) return;
    waSheet.classList.remove('is-open'); setTimeout(() => { waSheet.hidden = true; }, 180);
    if (waLastBtn) try { waLastBtn.focus({ preventScroll: true }); } catch (_) {}
  }
  /* A button that opens the sheet; the href stays a real WhatsApp link so it still works if the script is blocked. */
  function waBindOpener(el, where) {
    if (el.dataset.waBound) return; el.dataset.waBound = '1';
    el.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); waOpen(el, where); });
  }
  /* Short help lines where shoppers get stuck (photo step, payment). Direct link, no sheet. */
  function waNudges() {
    const spots = [['#photo-upload', 'photo', 'n_photo'], ['#payment-area', 'pay', 'n_pay']];
    spots.forEach(([sel, topic, key]) => {
      const host = document.querySelector(sel); if (!host) return;
      let n = document.querySelector(`.wa-nudge[data-wa-nudge="${topic}"]`);
      if (!n) {
        n = document.createElement('p'); n.className = 'wa-nudge'; n.dataset.waNudge = topic;
        n.addEventListener('click', e => { if (e.target.closest('a')) waTrack('nudge', topic); });
        host.insertAdjacentElement('afterend', n);
      }
      n.innerHTML = `${WA_SVG}<span>${esc(waT(key))} <a href="${esc(waHref(topic))}" target="_blank" rel="noopener">${esc(waT('n_link'))}</a></span>`;
    });
  }
  function renderWhatsApp() {
    if (!WHATSAPP_NUMBER || WA_SKIP.includes(PAGE)) return;
    let a = document.getElementById('hk-wa');
    if (!a) {
      a = document.createElement('a'); a.id = 'hk-wa'; a.className = 'hk-wa'; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-haspopup', 'dialog');
      waBindOpener(a, 'float');
      document.body.appendChild(a);
      /* QA-01: step the floating button aside while the footer's legal row (Privacy · Terms) is on screen,
         so it never covers those links; WhatsApp stays reachable from the footer contact line. */
      /* UI polish (19 Nov 2026): steps aside for the whole footer, not only the legal row — on desktop it sat on the
         mailing-list Subscribe button. The footer has its own WhatsApp line, so help is still one tap away. */
      const legal = document.querySelector('.site-footer .foot-news, .site-footer .foot-bottom');
      if (legal && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => a.classList.toggle('is-docked', e.isIntersecting), { rootMargin: '0px 0px 40px 0px' }).observe(legal);
      /* Mobile UX (Nov 2026): the button also steps aside while a photo-upload area, a step's Continue
         button or the checkout payment controls pass through the bottom of the screen, so it never
         covers them. Help stays one scroll away (and in the footer). */
      const CTL = '#photo-upload, #extra-photo-upload, .fam-slot .photo-upload, .wizard-nav, #payment-area, #place-order, #paytabs-frame-wrap, .summary-box .btn-primary, main .btn-primary, main .sf-chip, .hx-ctas, .hx-bnpl';
      if ('IntersectionObserver' in window && document.querySelector('main')) {
        let io = null; const hits = new Set();
        /* Watch the strip of screen the button actually sits in (it moves up while the cookie banner is open). */
        const setup = () => {
          if (io) io.disconnect(); hits.clear(); // keep the current state until the new observer reports (no flicker)
          const r = a.getBoundingClientRect(); if (!r.height) return;
          const top = Math.max(0, Math.round(r.top - 14)), bottom = Math.max(0, Math.round(window.innerHeight - r.bottom - 14));
          io = new IntersectionObserver(entries => {
            entries.forEach(en => { if (en.isIntersecting) hits.add(en.target); else hits.delete(en.target); });
            a.classList.toggle('is-near-ctl', hits.size > 0);
          }, { rootMargin: `-${top}px 0px -${bottom}px 0px` });
          document.querySelectorAll(CTL).forEach(el => io.observe(el));
        };
        /* Re-measure at most every 350 ms. (It used to restart the wait on every change, so on the busy
           homepage it could keep waiting and leave the button over the Tabby/Tamara line.) */
        let tm = null; const later = () => { if (!tm) tm = setTimeout(() => { tm = null; setup(); }, 350); };
        setTimeout(setup, 400);
        window.addEventListener('resize', later);
        new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // cookie banner opened / closed
        new MutationObserver(later).observe(document.querySelector('main'), { childList: true, subtree: true }); // cart / checkout render their buttons later
      }
    }
    const footWa = document.getElementById('hk-wa-foot');
    if (footWa) {
      footWa.hidden = false; const fa = footWa.querySelector('a');
      fa.href = waHref(); fa.textContent = WHATSAPP_DISPLAY; footWa.querySelector('.wl').textContent = t('wa.label', 'WhatsApp');
      if (!fa.dataset.waT) { fa.dataset.waT = '1'; fa.addEventListener('click', () => waTrack('footer')); }
    }
    /* Phones (Dec 2026): "Ask us" lives in the sticky header, always one tap away and never over the page.
       It replaces the floating bubble and the icon in the sticky button bar on phones (desktop keeps the floating pill). */
    const acts = document.querySelector('.site-header .header-actions');
    if (acts) {
      let hw = acts.querySelector('.hdr-wa');
      if (!hw) {
        hw = document.createElement('a'); hw.className = 'hdr-wa'; hw.target = '_blank'; hw.rel = 'noopener';
        hw.setAttribute('aria-haspopup', 'dialog');
        waBindOpener(hw, 'header');
        const cart = acts.querySelector('a[href="cart.html"]');
        acts.insertBefore(hw, cart || acts.firstChild);
      }
      hw.href = waHref(); hw.setAttribute('aria-label', waT('ask_long'));
      hw.innerHTML = `${WA_SVG}<span>${esc(waT('ask'))}</span>`;
    }
    const oldSw = document.querySelector('#sticky-cta .sticky-wa'); if (oldSw) oldSw.remove();
    a.href = waHref(); a.setAttribute('aria-label', waT('ask_long'));
    a.innerHTML = `${WA_SVG}<span class="hk-wa-txt">${esc(waT('ask_long'))}</span><span class="hk-wa-txt-s">${esc(waT('ask'))}</span>`;
    /* Pages can also offer it inline (e.g. Contact us): <div data-hk-whatsapp hidden>…</div> */
    document.querySelectorAll('[data-hk-whatsapp]').forEach(el => {
      el.hidden = false;
      el.innerHTML = `<dt>${esc(t('wa.label', 'WhatsApp'))}</dt><dd><a href="${esc(waHref())}" target="_blank" rel="noopener" dir="ltr">${esc(WHATSAPP_DISPLAY)}</a><br><small>${esc(t('wa.hours', 'A real person replies, usually within a few hours'))}</small></dd>`;
    });
    waNudges();
    if (waSheet && !waSheet.hidden) waRenderSheet();
  }

  function setQS(q) {
    /* Arabic pages keep their Arabic address (?lang=ar) when a filter or age band changes the query (SEO, Nov 2026). */
    if (lang() === 'ar' && SEO_LANG) { const p = new URLSearchParams(q); p.set('lang', 'ar'); q = '?' + p.toString(); }
    if (window.__PREVIEW_QS != null) { window.__PREVIEW_QS = q; return; } try { history.replaceState(null, '', location.pathname + q); } catch (_) {}
  }
  window.Hikaya = { familyRoles, shopRank, hasCartoon, cartoonCover, setCanonical, seoLang: () => SEO_LANG, refreshWhatsApp: () => renderWhatsApp(), priceHtml, arPunct, tpl, oneLiner, personaliseHref, skeletonHtml, etaText, etaShort, etaDays, renderSeason, arriveDate, arriveText, fmtDay, seasonInfo, seasonLeft, openPhotoPrivacy: () => openPrivacy(), tIn, arTitle, rangeText, title, THEMES, groupOf, groupLabel, qs: () => new URLSearchParams(qsStr()), setQS, t, lang, esc, isRTL, loadCatalog, localizeStory, cardHtml, coverHtml, ageText, themeLabel, familyCopy, titleHtml, titlePlain, premise, localized, storyHref, inBand, initCarousels, deliveryText, priceNow, priceWas, storyPriceValue, regionKey, ARR, OCCASIONS, occasion, occasionLabel, inOccasion, occasionRank, occIcon };

  /* ---------------- Production namespace (QA 19 Oct 2026) ----------------
     The /hikaya/ shop is served from the /test5/ files. Relative links already stay inside
     whichever path the page was opened from; this safety net also catches any absolute
     /test5/ link (old cached HTML, CMS text) on a production page and keeps it in /hikaya/,
     with its query string and #hash intact. Staging (/test5/) pages are left untouched. */
  const PROD_BASE = /^\/hikaya(\/|$)/i.test(location.pathname) ? '/hikaya/' : '';
  function keepNamespace(root) {
    if (!PROD_BASE) return;
    (root || document).querySelectorAll('a[href]').forEach(a => {
      let u; try { u = new URL(a.getAttribute('href'), location.href); } catch (_) { return; }
      if (u.origin !== location.origin || !/^\/test5\//i.test(u.pathname)) return;
      let p = PROD_BASE + u.pathname.replace(/^\/test5\//i, '');
      if (!/\/$/.test(p) && !/\.[a-z0-9]+$/i.test(p)) p += '.html';
      a.setAttribute('href', p + u.search + u.hash);
    });
  }
  /* Arabic internal links (SEO, Nov 2026): while the shop is shown in Arabic, links to the public pages carry
     ?lang=ar (story, age and filter parameters are kept), so search engines that run scripts and shared links
     stay on the Arabic pages; switching to English removes it again. The server (netlify/edge-functions/hikaya-seo.js)
     does the same in the HTML. Private pages (cart, checkout, account…) are left alone. KEEP IN SYNC with PRIVATE_PAGES there. */
  const PRIVATE_PAGES = /^(admin|account|login|checkout|personalize|cart|book-added|invoice|track-order|search|feedback|ziina-result)\.html$/i;
  function keepLang(root) {
    if (!PROD_BASE) return;
    const ar = lang() === 'ar';
    (root || document).querySelectorAll('a[href]').forEach(a => {
      const raw = a.getAttribute('href');
      if (!raw || /^(#|mailto:|tel:|javascript:|data:|sms:|whatsapp:)/i.test(raw)) return;
      let u; try { u = new URL(raw, location.href); } catch (_) { return; }
      if (u.origin !== location.origin || !/^\/hikaya\//.test(u.pathname)) return;
      const page = u.pathname.slice('/hikaya/'.length);
      if (page && (!/^[a-z0-9-]+\.html$/i.test(page) || PRIVATE_PAGES.test(page))) return;
      /* Adult storybooks have a separate Arabic file: swap the file, never add ?lang=ar. KEEP IN SYNC with hikaya-seo.js. */
      const AD = 'personalised-storybooks-for-adults.html', ADAR = 'personalised-storybooks-for-adults-ar.html';
      if (!a.hasAttribute('hreflang') && (page === AD || page === ADAR)) { const want = ar ? ADAR : AD; if (want !== page) a.setAttribute('href', raw.replace(page, want)); return; }
      if (/-ar\.html$/i.test(page)) return; // a dedicated Arabic page (e.g. adults -ar) is its own canonical: no ?lang=ar (21 Dec 2026)
      if (ar === (u.searchParams.get('lang') === 'ar')) return;
      if (ar) u.searchParams.set('lang', 'ar'); else u.searchParams.delete('lang');
      const cut = raw.search(/[?#]/); const q = u.searchParams.toString();
      a.setAttribute('href', (cut < 0 ? raw : raw.slice(0, cut)) + (q ? '?' + q : '') + u.hash);
    });
  }
  /* Canonical URL for the page being viewed, always on the public /hikaya/ path. */
  function setCanonical(url) {
    if (SEO_LANG) return; // already set by the SEO layer, per language
    let l = document.querySelector('link[rel="canonical"]');
    if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
    l.href = url;
    const og = document.querySelector('meta[property="og:url"]'); if (og) og.content = url;
  }

  /* ---------------- Welcome code (FIRSTORDER) ----------------
     One place for the first-order code shown around the site. Amounts follow the
     shopper's country (AED 20, SAR 20, QAR 20, KWD 1.75, BHD 2, OMR 2 via
     hikayaCodeAmount in region.js, the same rule the payment server uses).
     Turn the whole promo off with WELCOME.on = false. Placements:
       data-hk-welcome="bar"  slim strip above the utility bar (every page except checkout)
       data-hk-welcome="line" quiet line under the home hero
       data-hk-welcome="card" price card on story pages
       data-hk-welcome="cart" one-tap card in the cart summary */
  const WELCOME = { on: true, code: 'FIRSTORDER', aed: 20 };
  const WTXT = {
    en: {
      bar: 'Welcome gift: {amt} off your first story with code {code}', barShort: '{amt} off your first story · {code}', copy: 'Copy', copied: 'Copied',
      line: 'First order? Use {code} for {amt} off',
      card1: 'First story? Pay {price}', card2: 'with code {code} at checkout',
      cart1: 'First order gift', cart2: '{code} · {amt} off', cartBtn: 'Apply at checkout',
      aria: 'Welcome offer',
    },
    ar: {
      bar: 'هدية ترحيب: خصم {amt} على أول قصة مع الكود {code}', barShort: 'خصم {amt} على أول قصة · {code}', copy: 'نسخ', copied: 'تم النسخ',
      line: 'أول طلب؟ استخدم {code} لخصم {amt}',
      card1: 'أول قصة؟ ادفع {price}', card2: 'مع الكود {code} عند الدفع',
      cart1: 'هدية أول طلب', cart2: '{code} · خصم {amt}', cartBtn: 'تطبيق عند الدفع',
      aria: 'عرض الترحيب',
    },
  };
  /* ---------------- Birthday Stars banner (Dec 2026) ----------------
     Built and switched OFF. Turn on by setting BIRTHDAY.on = true (homepage only; it takes the place of the
     first-order strip). To look at it before launch, open the homepage with ?stars=preview . */
  const BIRTHDAY = { on: false };
  const BTXT = {
    en: { t: 'Win a book starring you or your child', s: 'Free monthly draw', b: 'Enter free' },
    ar: { t: 'اربح كتابا البطل فيه أنت أو طفلك', s: 'سحب أعياد الميلاد الشهري', b: 'شارك مجانا' },
  };
  function birthdayBarOn() {
    if (PAGE !== 'index' && PAGE !== 'hikaya') return false;
    if (BIRTHDAY.on) return true;
    try { return new URLSearchParams(qsStr()).get('stars') === 'preview'; } catch (_) { return false; }
  }
  function renderBirthdayBar(el) {
    const b = BTXT[lang() === 'ar' ? 'ar' : 'en'];
    el.hidden = false; el.classList.add('hk-bstar'); el.setAttribute('aria-label', b.s);
    const stars = [[4, 14, .9, 0], [29, 70, .7, .9], [43, 8, .8, 1.6], [62, 76, 1, .4], [77, 8, .7, 1.2], [95, 16, 1.1, 2], [90, 78, .7, .7]]
      .map(([x, y, z, d]) => `<i style="left:${x}%;top:${y}%;font-size:${z}em;animation-delay:${d}s" aria-hidden="true">✦</i>`).join('');
    el.innerHTML = `<a href="birthday${lang() === 'ar' ? '?lang=ar' : ''}">${stars}<span class="bs-cv"><img src="/story-assets/your-story-your-way/cover-300.webp" width="60" height="60" alt=""><img src="/story-assets/completely-customised-story/cover-300.webp" width="60" height="60" alt=""></span><span class="bs-tx"><b>${esc(b.t)}</b><small>${esc(b.s)}</small></span><u>${esc(b.b)}</u></a>`;
  }
  const SPARK = '<span class="hk-w-spark" aria-hidden="true">✦</span>';
  function welcomeFill(s, r) {
    const amt = window.hikayaCodeAmount ? window.hikayaCodeAmount(WELCOME.aed, r) : WELCOME.aed;
    const price = Math.max(0, (r ? r.bookNow : 169) - amt);
    return esc(s)
      .replace('{code}', `<bdi class="hk-w-code" dir="ltr">${esc(WELCOME.code)}</bdi>`)
      .replace('{amt}', `<bdi dir="ltr">${esc(fmt(amt, r))}</bdi>`)
      .replace('{price}', `<bdi dir="ltr">${esc(fmt(price, r))}</bdi>`);
  }
  function copyBtn(w, cls) {
    return `<button type="button" class="${cls}" data-hk-copy="${esc(WELCOME.code)}" data-copied="${esc(w.copied)}" data-label="${esc(w.copy)}">${esc(w.copy)}</button>`;
  }
  /* Pages about a book that never takes codes (story page / personalise page of the Completely Customised Story):
     no first-order strip at the top either. Read from the address so the strip never appears and then jumps away. */
  const NO_CODE_SLUGS = ['completely-customised-story', 'your-story-your-way'];
  /* One-day offer (2 Jan 2027, UAE time): the code also works on these books, so the strip and the cart card show too.
     KEEP THE DATES IN SYNC with CUSTOM_DAY in netlify/functions/_pricing.js (the server decides). */
  const customDay = () => { const n = Date.now(); return n >= Date.parse('2027-01-02T00:00:00+04:00') && n < Date.parse('2027-01-03T00:00:00+04:00'); };
  const noCodePage = (() => { if (/\/your-story(\.html)?$/.test(location.pathname)) return true; try { const q = new URLSearchParams(location.search); return NO_CODE_SLUGS.includes(q.get('s') || q.get('story') || ''); } catch (_) { return false; } })();
  /* Price box (28 Dec 2026): the two books side by side with their own prices, plus what a first order pays.
     <div data-hk-pbox="home"> on the homepage, "story" on collection story pages. Follows country and language. */
  const PBOX = {
    en: { home: 'Choose from our collection', story: 'This story', cs: 'Completely Customised Story', cs_story: 'Written just for your child', first: 'First order: {price} with {code}' },
    ar: { home: 'قصة من مجموعتنا', story: 'هذه القصة', cs: 'القصة المخصّصة بالكامل', cs_story: 'قصة تُكتب لطفلك من البداية', first: 'أول طلب: {price} مع الكود {code}' },
  };
  function renderPriceBox() {
    const w = PBOX[lang() === 'ar' ? 'ar' : 'en']; const r = regionObj(regionKey());
    document.querySelectorAll('[data-hk-pbox]').forEach(el => {
      const st = el.getAttribute('data-hk-pbox') === 'story';
      const arr = '<span class="arr" aria-hidden="true">→</span>';
      const p = s => `<bdi dir="ltr">${esc(priceNow(s))}</bdi>`;
      const book = `<span>${esc(st ? w.story : w.home)}</span><b>${p(null)}${st ? '' : ' ' + arr}</b>`;
      el.innerHTML = (st ? `<p class="pb-row">${book}</p>` : `<a class="pb-row" href="stories.html" data-hero-cta="pbox_collection">${book}</a>`)
        + `<a class="pb-row" href="story.html?s=completely-customised-story" data-hero-cta="pbox_custom"><span>${esc(st ? w.cs_story : w.cs)}</span><b>${p({ fixed_price_aed: 199 })} ${arr}</b></a>`
        + (WELCOME.on ? `<p class="pb-first">${welcomeFill(w.first, r)}</p>` : '');
      keepLang(el);
    });
  }
  document.addEventListener('hikaya:regionchange', renderPriceBox);
  document.addEventListener('hikaya:langchange', renderPriceBox);
  window.hikayaRenderPriceBox = renderPriceBox;

  function renderWelcome() {
    const els = document.querySelectorAll('[data-hk-welcome]');
    if (!els.length) return;
    const w = WTXT[lang() === 'ar' ? 'ar' : 'en'];
    const r = regionObj(regionKey());
    els.forEach(el => {
      const kind = el.getAttribute('data-hk-welcome');
      /* No first-order code next to books that never take discounts (30 Nov 2026): a story page marks its card
         data-hk-off (Completely Customised Story), and the cart card hides when every book in it is fixed-price.
         On story.html the card waits for browse.js to mark it data-hk-ready once the story is known (no flash). */
      const cartAllFixed = kind === 'cart' && !customDay() && (() => { try { const c = window.hikayaCart; const items = c ? c.getCart() : []; return items.length > 0 && items.every(i => Number(i && i.fixedPriceAed) > 0); } catch (_) { return false; } })();
      if (kind === 'bar' && birthdayBarOn()) { renderBirthdayBar(el); return; }
      if (!WELCOME.on || (kind === 'bar' && (PAGE === 'checkout' || (noCodePage && !customDay()) || PAGE === 'birthday')) || el.hasAttribute('data-hk-off') || cartAllFixed || (kind === 'card' && PAGE === 'story' && !el.hasAttribute('data-hk-ready'))) { el.hidden = true; el.innerHTML = ''; return; }
      el.hidden = false;
      if (kind === 'bar') {
        el.setAttribute('aria-label', w.aria);
        el.innerHTML = `<div class="wrap">${SPARK}<span class="hk-w-full">${welcomeFill(w.bar, r)}</span><span class="hk-w-short">${welcomeFill(w.barShort, r)}</span>${copyBtn(w, 'hk-w-copy')}</div>`;
      } else if (kind === 'line') {
        el.innerHTML = `<span class="hk-w-rule" aria-hidden="true"></span><span>${welcomeFill(w.line, r)}</span><span class="hk-w-rule" aria-hidden="true"></span>`;
      } else if (kind === 'card') {
        el.innerHTML = `<div class="hk-w-text"><span class="hk-w-t1">${welcomeFill(w.card1, r)}</span><span class="hk-w-t2">${welcomeFill(w.card2, r)}</span></div>${copyBtn(w, 'hk-w-btn')}`;
      } else if (kind === 'cart') {
        el.innerHTML = `<div class="hk-w-text"><span class="hk-w-t1">${SPARK} ${esc(w.cart1)}</span><span class="hk-w-t2">${welcomeFill(w.cart2, r)}</span></div><a class="hk-w-btn hk-w-solid" href="checkout.html?code=${encodeURIComponent(WELCOME.code)}">${esc(w.cartBtn)}</a>`;
      }
    });
  }
  window.hikayaRenderWelcome = renderWelcome; // pages that draw their own HTML (cart) call this after rendering
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-hk-copy]'); if (!b) return;
    const code = b.getAttribute('data-hk-copy');
    const done = () => { b.textContent = b.dataset.copied; setTimeout(() => { b.textContent = b.dataset.label; }, 1800); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, done);
      else { const ta = document.createElement('textarea'); ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); done(); }
    } catch (_) { done(); }
  });
  document.addEventListener('hikaya:regionchange', renderWelcome);
  document.addEventListener('hikaya:langchange', renderWelcome);

  /* ---------------- Welcome back (Dec 2026) ----------------
     A parent who started a book earlier (it is still in the cart on this phone) and comes back in a NEW visit
     sees one small card under the header: "Welcome back, Adam's book is waiting", one tap to checkout.
     Reads only what is already saved on the device (the cart); nothing new is stored except "closed".
     Never on the order pages themselves. The x hides it for good for that cart. */
  const WB_SKIP = ['checkout', 'cart', 'personalize', 'book-added', 'login', 'account', 'track-order', 'invoice', 'admin', 'ripe', 'feedback', 'add-photo', 'data-deletion', 'birthday'];
  let wbNewVisit = false;
  try { wbNewVisit = !sessionStorage.getItem('hk_visit_on'); sessionStorage.setItem('hk_visit_on', '1'); } catch (_) {}
  function renderWelcomeBack() {
    let el = document.getElementById('hk-wb');
    try {
      if (!wbNewVisit && !el) return;
      if (WB_SKIP.indexOf(PAGE) > -1) return;
      const cart = window.hikayaCart ? window.hikayaCart.getCart() : [];
      if (!cart.length) { if (!renderDraftBack(el)) { if (el) el.remove(); } return; }
      const sig = cart.map(i => i && i.id).join(',');
      if (localStorage.getItem('hk_wb_off') === sig) return;
      const last = cart[cart.length - 1] || {};
      const name = String(last.childName || '').trim();
      if (!el) {
        el = document.createElement('div'); el.id = 'hk-wb'; el.className = 'hk-wb'; el.setAttribute('role', 'region');
        const main = document.getElementById('main'); if (!main) return;
        main.insertBefore(el, main.firstChild);
        el.addEventListener('click', e => {
          if (e.target.closest('[data-wb-close]')) { try { localStorage.setItem('hk_wb_off', sig); } catch (_) {} el.remove(); return; }
          if (e.target.closest('[data-wb-go]') && window.hikayaTrackEvent) window.hikayaTrackEvent('welcome_back_click', {});
        });
        if (window.hikayaTrackEvent) window.hikayaTrackEvent('welcome_back_view', {});
      }
      const title = name ? t('ux.wb_t', 'Welcome back, {name}’s book is waiting').replace('{name}', name) : t('ux.wb_t0', 'Welcome back, your book is waiting');
      const more = cart.length > 1 ? ' ' + t('ux.co_more', '+ {n} more').replace('{n}', cart.length - 1) : '';
      el.setAttribute('aria-label', title);
      el.innerHTML = `<div class="wrap"><div class="hk-wb-in"><span class="hk-wb-cv" data-wb-cv></span><div class="hk-wb-tx"><b>${esc(title)}</b><span>${esc(t('ux.wb_d', '{story} · all details saved').replace('{story}', '\u0001')).replace('\u0001', `<bdi data-item-title="${esc(last.id || '')}">${esc(last.story || '')}</bdi>${esc(more)}`)}</span></div><a class="hk-wb-go" href="checkout.html" data-wb-go>${esc(t('ux.wb_btn', 'Continue'))}</a><button type="button" class="hk-wb-x" data-wb-close aria-label="${esc(t('ux.wb_close', 'Dismiss'))}">×</button></div></div>`;
      if (window.hikayaCart && window.hikayaCart.paintTitles) window.hikayaCart.paintTitles(el);
      const cv = el.querySelector('[data-wb-cv]');
      if (cv && window.hikayaCart && window.hikayaCart.coverFor) window.hikayaCart.coverFor(last).then(u => { if (u && window.hikayaCart.paintCover) window.hikayaCart.paintCover(cv, u); }).catch(() => {});
    } catch (_) {}
  }
  document.addEventListener('hikaya:langchange', renderWelcomeBack);

  /* Welcome back, mid-personalisation (Dec 2026): no book in the cart, but on an earlier visit the parent picked a
     story and started typing (personalize.html keeps that on this device for 14 days, never photos). The card offers
     "Continue {name}'s story", reopening the form with their details filled in, plus the first-order code where the
     story takes codes. Returns false when there is nothing to show. */
  function readDraft() {
    try {
      const d = JSON.parse(localStorage.getItem('hk_draft') || 'null');
      if (!d || !d.story || !d.t || Date.now() - d.t > 14 * 864e5) return null;
      if (!d.childName && !d.childAge) return null;
      return d;
    } catch (_) { return null; }
  }
  function renderDraftBack(el) {
    const d = readDraft(); if (!d) return false;
    const sig = 'd:' + d.t;
    try { if (localStorage.getItem('hk_wb_off') === sig) return false; } catch (_) {}
    if (!el) {
      el = document.createElement('div'); el.id = 'hk-wb'; el.className = 'hk-wb'; el.setAttribute('role', 'region');
      const main = document.getElementById('main'); if (!main) return false;
      main.insertBefore(el, main.firstChild);
      el.addEventListener('click', e => {
        if (e.target.closest('[data-wb-close]')) { try { localStorage.setItem('hk_wb_off', sig); } catch (_) {} el.remove(); return; }
        if (e.target.closest('[data-wb-go]') && window.hikayaTrackEvent) window.hikayaTrackEvent('welcome_back_click', { kind: 'draft', story: d.story });
      });
      if (window.hikayaTrackEvent) window.hikayaTrackEvent('welcome_back_view', { kind: 'draft', story: d.story });
    }
    const name = String(d.childName || '').trim();
    const title = name ? t('ux.wb_story', 'Welcome back, {name}’s story is waiting').replace('{name}', name) : t('ux.wb_story0', 'Welcome back, pick up where you left off');
    let line = t('ux.wb_kept', '{story} · we kept what you typed').replace('{story}', d.storyTitle || '');
    const codeOk = WELCOME.on && NO_CODE_SLUGS.indexOf(d.story) < 0;
    let codeHtml = '';
    if (codeOk) {
      const r = window.hikayaRegion ? window.hikayaRegion() : null;
      const amt = window.hikayaCodeAmount ? window.hikayaCodeAmount(WELCOME.aed, r) : WELCOME.aed;
      codeHtml = '<span class="hk-wb-code">' + esc(t('ux.wb_code', 'First order? {code} takes {amt} off')).replace('{code}', '<bdi dir="ltr">' + esc(WELCOME.code) + '</bdi>').replace('{amt}', '<bdi dir="ltr">' + esc(fmt(amt, r)) + '</bdi>') + '</span>';
    }
    const q = new URLSearchParams(); q.set('story', d.story); q.set('continue', '1');
    if (document.documentElement.lang === 'ar') q.set('lang', 'ar');
    el.setAttribute('aria-label', title);
    el.innerHTML = `<div class="wrap"><div class="hk-wb-in"><span class="hk-wb-cv" data-wb-cv></span><div class="hk-wb-tx"><b>${esc(title)}</b><span>${esc(line)}</span>${codeHtml}</div><a class="hk-wb-go" href="personalize.html?${q.toString()}" data-wb-go>${esc(t('ux.wb_btn', 'Continue'))}</a><button type="button" class="hk-wb-x" data-wb-close aria-label="${esc(t('ux.wb_close', 'Dismiss'))}">×</button></div></div>`;
    const cv = el.querySelector('[data-wb-cv]');
    if (cv && /^https:\/\//.test(d.cover || '')) cv.style.backgroundImage = 'url("' + String(d.cover).replace(/["\\]/g, '') + '")';
    return true;
  }

  /* ---------------- Arabic offer (Dec 2026, next batch) ----------------
     A phone whose main language is Arabic, opening the site in English without ever having picked a language,
     gets one slim line at the very top, in Arabic: "Browse the site in Arabic? Yes / No thanks".
     Yes switches the whole site (same as the ع button); either answer is remembered, so it never asks twice.
     Google sees the same page (nothing changes for search). Never on checkout or the admin. */
  function renderArabicOffer() {
    try {
      if (['checkout', 'admin', 'invoice'].indexOf(PAGE) > -1) return;
      if (document.documentElement.lang !== 'en') return;
      if (localStorage.getItem('hikaya_lang') || localStorage.getItem('hk_ar_offer')) return;
      const first = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
      if (first.indexOf('ar') !== 0) return;
      if (document.getElementById('hk-ar-offer')) return;
      const el = document.createElement('div');
      el.id = 'hk-ar-offer'; el.className = 'hk-ar-offer'; el.dir = 'rtl'; el.lang = 'ar'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'العربية');
      el.innerHTML = '<div class="wrap"><span>هل تفضّل تصفّح الموقع بالعربية؟</span><button type="button" class="hk-ar-yes" data-ar="yes">نعم</button><button type="button" class="hk-ar-no" data-ar="no">لا، شكرًا</button></div>';
      document.body.insertBefore(el, document.body.firstChild);
      if (window.hikayaTrackEvent) window.hikayaTrackEvent('ar_offer_view', {});
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-ar]'); if (!b) return;
        const yes = b.getAttribute('data-ar') === 'yes';
        try { localStorage.setItem('hk_ar_offer', yes ? 'yes' : 'no'); } catch (_) {}
        if (window.hikayaTrackEvent) window.hikayaTrackEvent(yes ? 'ar_offer_yes' : 'ar_offer_no', {});
        el.remove();
        if (yes) {
          if (window.hikayaSetLang) window.hikayaSetLang('ar');
          else { try { localStorage.setItem('hikaya_lang', 'ar'); } catch (_) {} location.reload(); }
        } else { try { localStorage.setItem('hikaya_lang', 'en'); } catch (_) {} }
      });
    } catch (_) {}
  }

  /* ---------------- Boot ---------------- */
  mount();
  function boot() {
    keepNamespace(); keepLang();
    if (PROD_BASE && window.MutationObserver) new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) { const r = n.matches('a[href]') ? n.parentNode : n; keepNamespace(r); keepLang(r); } }))).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('hikaya:langchange', () => keepLang());
    initRegion(); initLang(); initNav(); initSticky(); initCarousels();
    renderLang(); renderRegion(); renderWhatsApp(); renderWelcome(); renderPriceBox(); renderWelcomeBack(); renderArabicOffer();
    document.addEventListener('hikaya:langchange', renderWhatsApp);
    if (window.hikayaApplyRegion) window.hikayaApplyRegion();
    /* Arabic visitors: translations are now applied, so reveal the page (instead of waiting for the 2.5 s safety timeout). */
    requestAnimationFrame(() => document.documentElement.classList.remove('i18n-wait'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* Free cover preview, privacy tidy-up (Nov 2026): runs on every shop page. Removes the earlier version's records that
   held a child's details on the device (hk_cp_handoff, and child details inside hk_cp_pending), and deletes a pending
   preview record once it is older than 6 hours. Only ids needed to resume a preview are ever kept. */
(function () {
  try {
    localStorage.removeItem('hk_cp_handoff');
    var raw = localStorage.getItem('hk_cp_pending'); if (!raw) return;
    var p = null; try { p = JSON.parse(raw); } catch (e) {}
    if (!p || !(p.id || p.rid) || !(Date.now() - (p.t || 0) < 6 * 3600 * 1000)) { localStorage.removeItem('hk_cp_pending'); return; }
    var keep = { id: p.id || undefined, rid: p.rid || undefined, t: p.t, uid: p.uid || undefined };
    if (JSON.stringify(keep) !== raw) localStorage.setItem('hk_cp_pending', JSON.stringify(keep));
  } catch (e) {}
})();

