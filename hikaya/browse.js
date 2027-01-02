/* Hikaya — Stories collection, Age Groups and Story Detail pages.
   Uses window.Hikaya (chrome.js) for the catalog, cards, prices and carousels. */
(function () {
  'use strict';
  const H = window.Hikaya; const t = H.t; const esc = H.esc;
  const page = document.body.dataset.page;
  const qs = H.qs();
  const BANDS = ['2-4', '4-6', '6-8'];
  /* QA010: ranges read youngest-to-oldest in Arabic ("من 2 إلى 4 سنوات"), unchanged in English. */
  const bandLabel = b => { const [a, z] = String(b).split('-'); return t('a11y.band_words', '{a}–{b}').replace('{a}', a).replace('{b}', z); };
  const tpl = (s, o) => Object.keys(o).reduce((a, k) => a.replace('{' + k + '}', o[k]), s);

  const THEME_GROUPS = H.THEMES;
  const SVG = {
    emotions: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    friendship: '<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19c.8-3 2.8-4.6 5-4.6s4.2 1.6 5 4.6M13.5 18.5c.6-2.3 1.9-3.5 3.5-3.5s3 1.2 3.5 3.5"/></svg>',
    courage: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.6 6.7 19.4l1.1-6L3.4 9.3l6-.8z"/></svg>',
    kindness: '<svg viewBox="0 0 24 24"><circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M3 19c.8-3 2.8-4.6 5-4.6s4.2 1.6 5 4.6M13.5 18.5c.6-2.3 1.9-3.5 3.5-3.5s3 1.2 3.5 3.5"/></svg>',
    family: '<svg viewBox="0 0 24 24"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>',
    growing: '<svg viewBox="0 0 24 24"><path d="M12 21V11"/><path d="M12 11c0-4 3-6 7-6 0 4-3 6-7 6zM12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/></svg>',
    confidence: '<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 6L12 16.6 6.7 19.4l1.1-6L3.4 9.3l6-.8z"/></svg>',
    imagination: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    everyday: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></svg>',
    name: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    photo: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8.5 6l1.5-2h4l1.5 2"/></svg>',
    pronouns: '<svg viewBox="0 0 24 24"><path d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-4 3v-3H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/></svg>',
    dedication: '<svg viewBox="0 0 24 24"><path d="M4 6h16v12H4z"/><path d="M4 7l8 6 8-6"/></svg>',
    extra: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.9-3.2 3-5 5.5-5s4.6 1.8 5.5 5"/><path d="M18 8v6M15 11h6"/></svg>',
    book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
    print: '<svg viewBox="0 0 24 24"><path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/></svg>',
    box: '<svg viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M3 9h18M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S10 9 12 9zm0 0c1.5-3.5 5.5-4 5.5-1.5S14 9 12 9z"/></svg>',
    tissue: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 8.5l1.1 2.3 2.5.3-1.8 1.7.5 2.5L12 14.1l-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z"/></svg>',
    ribbon: '<svg viewBox="0 0 24 24"><path d="M12 12c-3-4-7-4-7-1.5S9 13 12 12zm0 0c3-4 7-4 7-1.5S15 13 12 12zm0 0l-3 8m3-8l3 8"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></svg>',
  };
  const ico = k => `<span class="ico" aria-hidden="true">${SVG[k] || SVG.confidence}</span>`;
  const groupOf = H.groupOf;
  const inGroup = (s, g) => !g || (s.moments || []).some(m => THEME_GROUPS[g].includes(m));
  const sortFeatured = list => [...list].sort((a, b) => H.shopRank(a) - H.shopRank(b) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || (a.sort_order || 0) - (b.sort_order || 0));

  /* ================= Stories collection ================= */
  async function stories() {
    const gridEl = document.getElementById('grid');
    gridEl.setAttribute('aria-busy', 'true');
    if (!gridEl.children.length) gridEl.innerHTML = H.skeletonHtml(4);
    const all = await H.loadCatalog();
    gridEl.removeAttribute('aria-busy');
    const ageSel = document.getElementById('f-age'), themeSel = document.getElementById('f-theme'), sortSel = document.getElementById('f-sort'), occSel = document.getElementById('f-occ'), qEl = document.getElementById('f-q');
    /* Search box (28 Dec 2026): titles, one-liners, themes, occasions and family words, in English and Arabic at once.
       Arabic letters are matched loosely (أ/إ/آ = ا, ة = ه, ى = ي, no marks). Every word typed must match. */
    const norm = v => String(v || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[’']/g, '');
    const FAMILY_WORDS = { 'my-dad-my-hero': 'dad daddy father papa superhero بابا اب والد', 'uae-national-day': 'dad father uae emirates اب بابا الامارات', 'leave-it-to-me': 'mum mom mama mother breakfast cooking ماما ام امي فطور', 'grandpas-wild-safari': 'grandpa grandfather animals elephant جد جدو حيوانات', 'royal-garden-gathering': 'princess queen picnic teacher اميره', 'why-is-baby-looking-at-me': 'baby sibling brother sister newborn مولود اخ اخت بيبي', 'christmas-star': 'xmas كريسماس', 'christmas-tree-door': 'xmas dragon كريسماس تنين', 'the-christmas-list': 'xmas كريسماس', 'storm-above-the-city': 'superhero captain flying ducks بطل خارق', 'teddys-night-adventure': 'bear bedtime sleep دب نوم', 'door-of-a-thousand-stars': 'whale star bedtime sky نجوم حوت', 'silver-wing-mission': 'space rocket فضاء', 'just-one-more': 'screen time tablet video شاشه ايباد', 'the-last-box': 'moving new house بيت جديد', 'the-cracked-blue-vase': 'honesty truth صدق', 'to-the-rescue': 'kite animals ducklings helping dog cat حيوانات مساعده', 'house-of-missing-things': 'tidy lost clues ترتيب', 'completely-customised-story': 'custom customised customized personalised own idea football pet مخصصه' };
    const hay = new Map();
    const hayOf = s => { if (!hay.has(s)) hay.set(s, norm([s.title, s.title_ar, H.titlePlain(s), (s.slug || '').replace(/-/g, ' '), s.theme, s.description, H.oneLiner(s), H.premise(s), JSON.stringify(s.premise || ''), JSON.stringify(s.card_note || ''), (s.moments || []).map(m => m + ' ' + H.themeLabel(m)).join(' '), H.OCCASIONS.filter(o => H.inOccasion(s, o.key)).map(o => o.key + ' ' + H.occasionLabel(o.key)).join(' '), FAMILY_WORDS[s.slug] || ''].join(' '))); return hay.get(s); };
    const matches = (s, words) => words.every(w => hayOf(s).includes(w));
    if (qEl && qs.get('q')) qEl.value = qs.get('q').slice(0, 60);
    const grid = document.getElementById('grid'), count = document.getElementById('count'), empty = document.getElementById('empty');
    function options() {
      const a = ageSel.value || qs.get('age') || '', th = themeSel.value || qs.get('theme') || '', so = sortSel.value || qs.get('sort') || 'featured', oc = (occSel && occSel.value) || qs.get('occasion') || '';
      ageSel.innerHTML = `<option value="">${esc(t('pg.f_all_ages', 'All ages'))}</option>` + BANDS.map(b => `<option value="${b}">${esc(H.rangeText(...b.split('-')))}</option>`).join('');
      themeSel.innerHTML = `<option value="">${esc(t('pg.f_all_themes', 'All themes'))}</option>` + Object.keys(THEME_GROUPS).map(g => `<option value="${g}">${esc(H.groupLabel(g))}</option>`).join('');
      sortSel.innerHTML = [['featured', 's_featured'], ['newest', 's_newest'], ['az', 's_az']].map(([v, k]) => `<option value="${v}">${esc(t('pg.' + k, v))}</option>`).join('');
      if (occSel) { occSel.innerHTML = `<option value="">${esc(t('occ.f_all', 'All occasions'))}</option>` + H.OCCASIONS.map(o => `<option value="${o.key}">${esc(H.occasionLabel(o.key))}</option>`).join(''); occSel.value = H.occasion(oc) ? oc : ''; }
      ageSel.value = BANDS.includes(a) ? a : ''; themeSel.value = THEME_GROUPS[th] ? th : ''; sortSel.value = so;
    }
    function render() {
      const a = ageSel.value, th = themeSel.value, so = sortSel.value, oc = occSel ? occSel.value : '';
      const q = qEl ? qEl.value.trim() : ''; const words = norm(q).split(/\s+/).filter(Boolean);
      let list = all.filter(s => H.inBand(s, a) && inGroup(s, th) && H.inOccasion(s, oc) && matches(s, words));
      renderOccBanner(oc);
      if (so === 'featured') { list = sortFeatured(list); if (oc && H.occasionRank) list = H.occasionRank(list, oc); } // other seasons last (19 Nov 2026)
      if (so === 'newest') list = [...list].sort((x, y) => String(y.created_at || '').localeCompare(String(x.created_at || '')) || (y.sort_order || 0) - (x.sort_order || 0));
      if (so === 'az') list = [...list].sort((x, y) => H.titlePlain(x).localeCompare(H.titlePlain(y), H.lang()));
      grid.innerHTML = list.map((s, i) => H.cardHtml(s, 'li', i < 2 ? (i ? 'eager' : 'high') : '')).join(''); // first covers are in the first screen: no lazy loading
      count.textContent = list.length === 1 ? t('pg.count_one', '1 story') : tpl(t('pg.count', '{n} stories'), { n: list.length });
      /* The empty state only appears when the visitor has chosen filters that match nothing. */
      empty.hidden = list.length > 0 || !(a || th || oc || q);
      if (!list.length && !(a || th || oc || q)) grid.innerHTML = `<li class="catalog-note">${esc(t('lx.catalog_wait', 'New stories are on their way. Please check back soon.'))}</li>`;
      document.getElementById('reset').hidden = !(a || th || oc || q);
      const p = new URLSearchParams(); if (oc) p.set('occasion', oc); if (a) p.set('age', a); if (th) p.set('theme', th); if (so !== 'featured') p.set('sort', so); if (q) p.set('q', q);
      H.setQS(p.toString() ? '?' + p : '');
    }
    function renderOccBanner(oc) {
      const ban = document.getElementById('occ-banner'); if (!ban) return;
      const o = H.occasion(oc); ban.hidden = !o; if (!o) return;
      document.getElementById('occ-banner-ico').innerHTML = H.occIcon(o);
      document.getElementById('occ-banner-t').textContent = tpl(t('occ.banner', 'Gifts for {occasion}'), { occasion: H.occasionLabel(o.key) });
    }
    const clearAll = () => { ageSel.value = ''; themeSel.value = ''; if (occSel) occSel.value = ''; if (qEl) qEl.value = ''; render(); };
    [ageSel, themeSel, sortSel, occSel].filter(Boolean).forEach(el => el.addEventListener('change', render));
    if (qEl) {
      let tm = null, sent = '';
      qEl.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => { render(); const v = qEl.value.trim(); if (v.length > 2 && v !== sent && window.hikayaTrackEvent) { sent = v; window.hikayaTrackEvent('shop_search', { results: grid.querySelectorAll('.story-card').length }); } }, 180); });
      qEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); qEl.blur(); } });
    }
    document.getElementById('reset').addEventListener('click', clearAll);
    document.querySelectorAll('[data-reset]').forEach(b => b.addEventListener('click', clearAll));
    options(); render();
    document.addEventListener('hikaya:langchange', () => { hay.clear(); options(); render(); });
  }

  /* ================= Age group ================= */
  async function ages() {
    let band = BANDS.includes(qs.get('age')) ? qs.get('age') : '4-6';
    const all = await H.loadCatalog();
    function render() {
      const key = band.replace('-', '_'); const lbl = bandLabel(band);
      document.getElementById('age-title').textContent = tpl(t('pg.age_title', 'Stories for ages {band}'), { band: lbl });
      document.getElementById('age-sub').textContent = t('pg.age_sub_' + key, '');
      const img = document.getElementById('age-img');
      const file = { '2-4': 'age-hero-01.webp', '4-6': 'age-hero-02.webp', '6-8': 'age-hero-03.webp' }[band];
      img.src = window.PREVIEW_IMAGES ? window.PREVIEW_IMAGES[file] : 'images/' + file;
      if (!window.PREVIEW_IMAGES && window.innerWidth < 768) img.src = 'images/' + file.replace('.webp', '-900.webp');
      document.querySelectorAll('[data-band]').forEach(p => p.setAttribute('aria-current', p.dataset.band === band ? 'page' : 'false'));
      document.getElementById('tiles').innerHTML = Object.keys(THEME_GROUPS).map(g => `<li><a class="tile" href="stories.html?age=${band}&theme=${g}">${ico(g)}<span>${esc(H.groupLabel(g))}</span><small>${esc(t('pg.w_' + g + '_d', ''))}</small></a></li>`).join('');
      const list = sortFeatured(all.filter(s => H.inBand(s, band))).slice(0, 8);
      document.getElementById('popular').innerHTML = list.map(s => H.cardHtml(s)).join('');
      document.getElementById('age-quote').textContent = t('pg.age_quote_' + key, '');
      const cta = document.getElementById('age-cta');
      cta.href = 'stories.html?age=' + band;
      cta.querySelector('span').textContent = tpl(t('pg.age_browse', 'Browse all ages {band}'), { band: lbl });
      if (H.seoLang() !== H.lang() || !((document.querySelector('link[rel="canonical"]') || {}).href || '').includes('age=' + band)) document.title = `${tpl(t('pg.age_title', 'Stories for ages {band}'), { band: lbl })} | Hikaya`;
      H.initCarousels();
    }
    document.querySelectorAll('[data-band]').forEach(p => p.addEventListener('click', e => {
      e.preventDefault(); band = p.dataset.band; H.setQS('?age=' + band); render();
    }));
    render();
    document.addEventListener('hikaya:langchange', render);
  }

  /* ================= Story detail ================= */
  async function story() {
    const all = await H.loadCatalog();
    const slug = qs.get('s') || qs.get('story');
    const s = all.find(x => x.slug === slug) || (slug ? null : all[0]);
    const root = document.getElementById('pdp-root');
    root.removeAttribute('aria-busy'); const ld = document.getElementById('st-loading'); if (ld) ld.remove();
    if (!s) { document.getElementById('not-found').hidden = false; root.hidden = true; delete document.body.dataset.waTopic; H.refreshWhatsApp && H.refreshWhatsApp(); return; }
    let openLook = null, lookOpenedFromHash = false;
    /* 3D cartoon (3 Dec 2026): stories with cartoon_option (the Completely Customised Story) let the parent pick
       the look: real (default, page as before) or 3D cartoon (cartoon cover + a short explanation). */
    let pdpStyle = H.hasCartoon(s) && /^(cartoon|cartoon3d|3d)$/i.test(qs.get('style') || '') ? 'cartoon3d' : 'real';
    const styleHref = () => H.personaliseHref(s) + (pdpStyle === 'cartoon3d' ? '&style=cartoon3d' : '');
    function images() {
      const pv = Array.isArray(s.preview_images) ? s.preview_images.filter(Boolean) : [];
      return s.open_book_image_url ? [s.open_book_image_url].concat(pv) : pv;
    }
    /* Story page photo gallery: one main photo, a thumbnail per photo, swipe on phones, arrow keys on the
       thumbnails. Only the first photo loads straight away; the rest load when needed. */
    let galIdx = 0, galSwipeBound = false;
    function renderGallery(main, thumbs, gal, plain) {
      if (galIdx >= gal.length) galIdx = 0;
      const altOf = i => tpl(t('lx.photo_alt', '{title}, photo {n} of {total}'), { title: plain, n: i + 1, total: gal.length });
      const show = (i, from) => {
        galIdx = (i + gal.length) % gal.length;
        const img = main.querySelector('.st-gal-img');
        const u = gal[galIdx];
        if (OWN.test(u)) img.setAttribute('srcset', `${u.replace(/\.webp$/, '-600.webp')} 600w, ${u} 1000w`); else img.removeAttribute('srcset');
        img.src = u; img.alt = altOf(galIdx);
        const c = main.querySelector('.st-gal-count'); if (c) c.textContent = `${galIdx + 1} / ${gal.length}`;
        thumbs.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', k === galIdx ? 'true' : 'false'));
        try { window.hikayaTrackEvent && window.hikayaTrackEvent('story_photo_view', { story: s.slug, photo: galIdx + 1, via: from || 'thumb' }); } catch (_) {}
      };
      /* Our own photos (/story-assets/<story>/photo-N[-ar].webp) also come in 600px and 300px sizes: phones load
         the 600px one, thumbnails the 300px one. Photos uploaded from the admin are used as they are. */
      const OWN = /\/story-assets\/[^/]+\/photo-\d(-ar)?\.webp$/;
      const sizedAttrs = u => OWN.test(u) ? ` srcset="${esc(u.replace(/\.webp$/, '-600.webp'))} 600w, ${esc(u)} 1000w" sizes="(max-width: 767px) 100vw, 46vw" onerror="this.onerror=null;this.removeAttribute('srcset')"` : '';
      const thumbOf = u => OWN.test(u) ? u.replace(/\.webp$/, '-300.webp') : u;
      main.innerHTML = `<div class="st-gal"><img class="st-gal-img" src="${esc(gal[galIdx])}"${sizedAttrs(gal[galIdx])} alt="${esc(altOf(galIdx))}" width="1000" height="1000" fetchpriority="high" decoding="async" />`
        + (gal.length > 1 ? `<span class="st-gal-count" aria-hidden="true" dir="ltr">${galIdx + 1} / ${gal.length}</span>` : '') + `</div>`;
      thumbs.hidden = gal.length < 2;
      thumbs.innerHTML = gal.length < 2 ? '' : gal.map((u, i) => `<li><button type="button" aria-pressed="${i === galIdx}" aria-label="${esc(tpl(t('lx.photo_show', 'Show photo {n}'), { n: i + 1 }))}"><img src="${esc(thumbOf(u))}" alt="" decoding="async" width="200" height="200" onerror="this.onerror=null;this.src='${esc(u)}'" /></button></li>`).join('');
      thumbs.querySelectorAll('button').forEach((b, i) => {
        b.onclick = () => show(i, 'thumb');
        b.onkeydown = e => {
          const step = (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0) * (H.isRTL && H.isRTL() ? -1 : 1);
          if (!step) return; e.preventDefault(); show(galIdx + step, 'key'); thumbs.querySelectorAll('button')[galIdx].focus();
        };
      });
      // Warm the other photos once the page has settled, so tapping a thumbnail is instant.
      const small = window.innerWidth < 768;
      setTimeout(() => gal.slice(1).forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = OWN.test(u) && small ? u.replace(/\.webp$/, '-600.webp') : u; }), 1500);
      if (gal.length > 1 && !galSwipeBound) {
        galSwipeBound = true;
        let x0 = null, y0 = null;
        main.addEventListener('touchstart', e => { if (!main.querySelector('.st-gal')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        main.addEventListener('touchend', e => {
          if (x0 === null || !main.querySelector('.st-gal')) return;
          const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
          if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
          if (!main.__galShow || (main.__galLen || 1) < 2) return;
          const fwd = (dx < 0) !== !!(H.isRTL && H.isRTL()); // RTL: swipe the other way
          main.__galShow(galIdx + (fwd ? 1 : -1), 'swipe');
        }, { passive: true });
      }
      main.__galLen = gal.length; main.__galShow = show;
    }
    function renderStylePicker() {
      let box = document.getElementById('st-style');
      if (!H.hasCartoon(s)) { if (box) box.remove(); return; }
      if (!box) { box = document.createElement('div'); box.id = 'st-style'; box.className = 'st-style'; document.getElementById('st-price').after(box); }
      const thumb = u => /\/story-assets\/[^/]+\/cover(-3d)?\.jpg$/.test(u || '') ? u.replace(/\.jpg$/, '-300.webp') : u;
      const pic = v => thumb(v === 'cartoon3d' ? H.cartoonCover(s) : (s.cover_image_url_en || s.cover_image_url));
      const opt = (v, k) => `<button type="button" class="st-style-opt${pdpStyle === v ? ' on' : ''}" data-style="${v}" aria-pressed="${pdpStyle === v}">${pic(v) ? `<img src="${esc(pic(v))}" alt="" width="36" height="36" loading="lazy" decoding="async">` : ''}<span>${esc(t('cs.' + k))}</span></button>`;
      box.innerHTML = `<p class="st-style-t">${esc(t('cs.st_t', 'Choose the look'))}</p><div class="st-style-row" role="group" aria-label="${esc(t('cs.st_t', 'Choose the look'))}">${opt('real', 'st_real')}${opt('cartoon3d', 'st_toon')}</div><p class="st-style-d" aria-live="polite">${esc(t(pdpStyle === 'cartoon3d' ? 'cs.st_toon_d' : 'cs.st_real_d'))}</p>`;
      box.querySelectorAll('[data-style]').forEach(b => b.addEventListener('click', () => {
        if (pdpStyle === b.dataset.style) return;
        pdpStyle = b.dataset.style;
        try { const u = new URL(location.href); if (pdpStyle === 'cartoon3d') u.searchParams.set('style', 'cartoon3d'); else u.searchParams.delete('style'); history.replaceState(history.state, '', u); } catch (_) {}
        try { window.hikayaTrackEvent && window.hikayaTrackEvent('story_style_pick', { story: s.slug, style: pdpStyle }); } catch (_) {}
        render();
        const again = document.querySelector('#st-style [data-style="' + pdpStyle + '"]'); if (again) again.focus();
      }));
    }
    function render() {
      const plain = H.titlePlain(s);
      if (H.seoLang() !== H.lang()) document.title = `${plain} | ${H.lang() === 'ar' ? 'حكاية' : 'Hikaya'}`;
      /* One canonical per story, on the public /hikaya/ path, whatever URL variant was opened. */
      if (H.setCanonical) H.setCanonical('https://maison-jaber.com/hikaya/story.html?s=' + encodeURIComponent(s.slug));
      const md = document.querySelector('meta[name="description"]'); if (md) md.content = H.premise(s) || md.content;
      document.getElementById('crumb-title').textContent = plain;
      document.body.dataset.waTopic = plain; if (H.refreshWhatsApp) H.refreshWhatsApp(); // QA-02: WhatsApp message names this book, in the current language
      document.getElementById('st-title').innerHTML = H.titleHtml(s);
      document.getElementById('st-ages').textContent = [H.ageText(s.age_bands), s.page_count ? tpl(t('pg.pages', '{n} pages'), { n: s.page_count }) : ''].filter(Boolean).join(' · ');
      document.getElementById('st-chips').innerHTML = [...new Set((s.moments || []).map(m => t('home6.th_' + m, '') || H.themeLabel(m)))].map(l => `<li>${esc(l)}</li>`).join('');
      document.getElementById('st-premise').textContent = H.oneLiner(s) || H.premise(s);
      /* Stories with family members (family.js): a short note under the premise. Other stories: nothing. */
      const fam = H.familyCopy ? H.familyCopy(s.slug) : null;
      let famEl = document.getElementById('st-family');
      if (fam) {
        if (!famEl) { famEl = document.createElement('div'); famEl.id = 'st-family'; famEl.className = 'st-family'; document.getElementById('st-premise').after(famEl); }
        famEl.innerHTML = `<p class="hk-special">${esc(fam.badge)}</p><h2>${esc(fam.heading)}</h2><p>${esc(fam.body)}</p>`;
      } else if (famEl) famEl.remove();
      renderPrice();
      /* Books that never take discounts (Completely Customised Story, 30 Nov 2026): no first-order code card and
         no sibling-bundle % line on their page (the code would not apply and the old card showed a wrong price). */
      const noDisc = !!(s.no_discount || s.custom_story || Number(s.fixed_price_aed) > 0);
      document.querySelectorAll('.buy [data-hk-welcome="card"]').forEach(el => { el.toggleAttribute('data-hk-off', noDisc); el.setAttribute('data-hk-ready', ''); if (noDisc) { el.hidden = true; el.innerHTML = ''; } });
      document.querySelectorAll('.buy .bundle').forEach(el => { el.hidden = noDisc; });
      // No free cover preview for this story: hide its "how it works" link, and the first-order strip at the top.
      document.querySelectorAll('.buy .cp-try').forEach(el => { el.hidden = !!s.custom_story; });
      if (!noDisc && window.hikayaRenderWelcome) window.hikayaRenderWelcome();
      document.getElementById('st-cta').href = styleHref();
      document.querySelectorAll('[data-st-cta]').forEach(a => { a.href = styleHref(); });
      renderStylePicker();
      /* Gallery (Nov 2026): when the story has its designed product photos (admin: "Story page photos",
         e.g. the cover with a background, on a table, in the gift box) they are shown here with thumbnails,
         in the visitor's language (Arabic photos fall back to the English ones). Without them: the flat front
         cover only, as before. Inside pages are shown in the "Look inside" book, never as photos. */
      const main = document.getElementById('st-main');
      const thumbs = document.getElementById('st-thumbs');
      const gal = (s.gallery_images || []).slice(0, 4);
      if (pdpStyle === 'cartoon3d') {
        main.innerHTML = H.coverHtml({ slug: s.slug, title: s.title, title_ar: s.title_ar, cover: H.cartoonCover(s) }, '', { alt: true, eager: true });
        main.__galLen = 0; main.__galShow = null;
        thumbs.hidden = true; thumbs.innerHTML = '';
      } else if (gal.length) renderGallery(main, thumbs, gal, plain);
      else {
        main.innerHTML = H.coverHtml(s, '', { alt: true, eager: true });
        main.__galLen = 0; main.__galShow = null;
        thumbs.hidden = true;
        thumbs.innerHTML = '';
      }
      // what happens
      /* QA005: the admin "description" is English-only, so Arabic shows the Arabic synopsis instead of mixing languages. */
      const arMode = H.lang() === 'ar';
      /* Longer story copy served by the SEO layer (netlify/shared/story-copy.js), 22 Dec 2026. */
      const copy = window.HK_STORY_COPY && window.HK_STORY_COPY.slug === s.slug ? window.HK_STORY_COPY[arMode ? 'ar' : 'en'] : '';
      document.getElementById('st-happens').textContent = copy ? copy : arMode
        ? H.arPunct(H.localized(s.synopsis) || s.description_ar || H.premise(s))
        : (H.localized(s.synopsis) || (s.description && s.description !== H.premise(s) ? s.description : H.premise(s)));
      // How it works, in three short lines (Completely Customised Story only)
      let how = document.getElementById('st-how');
      if (s.custom_story) {
        if (!how) { how = document.createElement('section'); how.id = 'st-how'; how.className = 'sec st-how'; document.getElementById('st-happens').closest('section').before(how); }
        how.innerHTML = `<h2 class="small">${esc(t('cs.how_t', 'How it works'))}</h2><ol>${[1, 2, 3].map(n => `<li>${esc(t('cs.how_' + n))}</li>`).join('')}</ol>`;
      } else if (how) how.remove();
      // learns
      document.getElementById('st-learns').innerHTML = [...new Set((s.moments || []).map(m => H.groupOf(m) || 'courage'))].slice(0, 4).map(g => `<li>${ico(g)}<span>${esc(H.groupLabel(g))}</span></li>`).join('');
      document.getElementById('learns-sec').hidden = !(s.moments || []).length;
      // personalised (matches the real personalisation steps)
      const rows = [['name', 'p_name'], ['photo', 'p_photo'], ['pronouns', 'p_pronouns'], ['dedication', 'p_dedication']];
      let html = rows.map(([i, k]) => `<li>${ico(i)}<div><b>${esc(t('pg.' + k))}</b><span>${esc(t('pg.' + k + '_d'))}</span></div></li>`).join('');
      if (s.has_extra_character && s.extra_character_name) html += `<li>${ico('extra')}<div><b>${esc(t('pg.p_extra'))}</b><span>${esc(tpl(t('pg.p_extra_d'), { who: s.extra_character_name }))}</span></div></li>`;
      if (s.custom_story) {
        html += `<li>${ico('dedication')}<div><b>${esc(t('cs.pdp_brief', 'Your story idea'))}</b><span>${esc(t('cs.pdp_brief_d', 'Write a short brief and we write the whole story from it.'))}</span></div></li>`;
        html += `<li>${ico('extra')}<div><b>${esc(t('cs.pdp_chars', 'Any characters you like'))}</b><span>${esc(t('cs.pdp_chars_d', 'Add as many people (or pets) as you want, with or without a photo.'))}</span></div></li>`;
      }
      document.getElementById('st-personal').innerHTML = html;
      // Every story opens with a message to the child; invite parents to write their own.
      const plist = document.getElementById('st-personal');
      let cta = document.getElementById('st-msg-cta');
      if (!cta) { cta = document.createElement('div'); cta.id = 'st-msg-cta'; cta.className = 'st-msg-cta'; plist.insertAdjacentElement('afterend', cta); }
      const msgHref = H.personaliseHref ? H.personaliseHref(s) : `personalize.html?story=${encodeURIComponent(s.slug)}`;
      // Completely Customised Story: the welcome note is required (not optional), so say so (30 Nov 2026).
      cta.innerHTML = s.custom_story
        ? `<p>${esc(t('cs.pdp_note_d', 'This story opens with your own welcome note to your child, which you write when you personalise it.'))}</p><a class="btn btn-secondary" href="${esc(msgHref)}">${esc(t('cs.pdp_note_btn', 'Start your story'))} <span aria-hidden="true">✎</span></a>`
        : `<p>${esc(t('qa.st_msg_d', 'This story opens with a message to your child. Want to write your own?'))}</p><a class="btn btn-secondary" href="${esc(msgHref + (msgHref.includes('?') ? '&' : '?') + 'msg=1')}">${esc(t('qa.st_msg_btn', 'Personalise the message'))} <span aria-hidden="true">✎</span></a>`;
      // Look inside: opens the full-screen page-turning book (front cover, up to 6 pages, back cover).
      let flipPages = (Array.isArray(s.preview_images) ? s.preview_images.filter(Boolean) : []).slice(0, 6);
      /* Completely Customised Story (2 Jan 2027): until it has its own sample pages (admin: preview images), "Look inside"
         shows four pages from collection books, and the viewer says so. Real look only: these pages are not 3D cartoon. */
      const borrowed = !!s.custom_story && !flipPages.length && pdpStyle !== 'cartoon3d';
      if (borrowed) flipPages = [['royal-garden-gathering', 0], ['grandpas-wild-safari', 1], ['leave-it-to-me', 1], ['door-of-a-thousand-stars', 2]]
        .map(([slug, i]) => { const x = all.find(b => b.slug === slug); return x && (x.preview_images || []).filter(Boolean)[i]; }).filter(Boolean);
      const canLook = !!(flipPages.length && s.cover_image_url && window.HikayaFlipbook);
      const lookIco = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5.5C5.5 4.5 8.5 4.5 12 6.5c3.5-2 6.5-2 9-1v13c-2.5-1-5.5-1-9 1-3.5-2-6.5-2-9-1z"/><path d="M12 6.5v13"/></svg>';
      if (canLook) main.insertAdjacentHTML('beforeend', `<button type="button" class="lx-badge" data-look-inside>${lookIco}<span>${esc(t('fb.open', 'Look inside'))}</span></button>`);
      const lookBtn = document.getElementById('st-look');
      lookBtn.hidden = !canLook;
      lookBtn.querySelector('span').textContent = t('fb.open', 'Look inside');
      // Arabic books open from the other side: turn right-to-left when the Arabic pages are shown.
      const rtlBook = H.lang() === 'ar' && (borrowed || (Array.isArray(s.preview_images_ar) && s.preview_images_ar.filter(Boolean).length > 0));
      const flipTexts = flipPages.map(u => (window.hikayaPreviewText ? window.hikayaPreviewText(u) : '')); // QA-05
      openLook = canLook ? () => window.HikayaFlipbook.open({ cover: s.cover_image_url, pages: flipPages, texts: flipTexts, back: s.back_cover_url || (borrowed ? (all.find(b => b.slug === 'royal-garden-gathering') || {}).back_cover_url : null), title: plain, sub: borrowed ? t('cs.look_sub', 'Sample pages from our collection books, to show the illustration and print style. Your book is written and drawn just for you.') : '', t, ctaHref: H.personaliseHref(s), rtl: rtlBook }) : null;
      // Story cards link here with "#inside": open the book straight away (once).
      if (canLook && location.hash === '#inside' && !lookOpenedFromHash) { lookOpenedFromHash = true; setTimeout(openLook, 300); }
      // Inside the book (side column): hidden when the story has its "Look inside" book. Only for stories
      // without inside pages yet: the open-book photo if there is one, otherwise a labelled example spread.
      const inside = document.getElementById('st-inside');
      const insideCol = document.getElementById('inside-col');
      const ob = s.open_book_image_url || null;
      if (canLook || s.custom_story) { // Completely Customised Story: written from scratch, so no sample spread
        inside.innerHTML = '';
        insideCol.hidden = true;
      } else if (ob) {
        const spread = ob ? `<button type="button" class="ob-spread" data-lb="0" aria-label="${esc(t('lx.open_book', 'Open the book photo'))}"><img src="${esc(ob)}" alt="${esc(tpl(t('lx.open_book_alt', '{title}, open to a two-page spread'), { title: plain }))}" loading="lazy"></button>` : '';
        inside.innerHTML = spread;
        insideCol.hidden = false;
      } else {
        /* No approved sample pages for this story yet: show a Hikaya spread, honestly labelled as an example. */
        const src = window.PREVIEW_IMAGES ? window.PREVIEW_IMAGES['sty-inside-01.webp'] : 'images/sty-inside-01.webp';
        inside.innerHTML = `<img src="${src}" srcset="images/sty-inside-01-900.webp 900w, images/sty-inside-01.webp 1800w" sizes="(max-width: 899px) 100vw, 50vw" alt="${esc(t('lx.example_alt', 'An open Hikaya book showing an illustrated spread'))}" loading="lazy"><p class="note">${esc(t('lx.inside_example', 'An example of a Hikaya spread. Your book is illustrated with your child as the hero.'))}</p>`;
        insideCol.hidden = false;
      }
      insideCol.parentElement.classList.toggle('one-col', insideCol.hidden);
      // structured data (Product) for this story
      if (!H.seoLang()) try {
        const r = (window.HIKAYA_REGIONS || {})[H.regionKey()] || { currency: 'AED', bookNow: 169 };
        let ld = document.getElementById('ld-product'); if (!ld) { ld = document.createElement('script'); ld.type = 'application/ld+json'; ld.id = 'ld-product'; document.head.appendChild(ld); }
        ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name: plain, description: H.premise(s), image: s.cover || undefined, brand: { '@type': 'Brand', name: 'Hikaya by Maison Jaber' },
          offers: { '@type': 'Offer', price: H.storyPriceValue(s), priceCurrency: r.currency, availability: 'https://schema.org/InStock', url: 'https://maison-jaber.com/hikaya/story.html?s=' + encodeURIComponent(s.slug) } });
      } catch (_) {}
      // they may also love
      const band = (s.age_bands || [])[0];
      const more = sortFeatured(all.filter(x => x.slug !== s.slug && (!band || H.inBand(x, band)))).slice(0, 10);
      document.getElementById('track-more').innerHTML = more.map(x => H.cardHtml(x)).join('');
      H.initCarousels();
    }
    function renderPrice() {
      /* 28 Dec 2026: collection stories show the price box under the title; the single price and the "written from
         scratch" line below would only repeat it. Fixed-price books keep their own price line. */
      const boxed = !(s.custom_story || Number(s.fixed_price_aed) > 0);
      const pb = document.getElementById('st-pbox'); if (pb) { pb.hidden = !boxed; if (window.hikayaRenderPriceBox) window.hikayaRenderPriceBox(); }
      document.getElementById('st-price').hidden = boxed && !!pb;
      const was = H.priceWas(s);
      document.getElementById('st-price').innerHTML = `<span class="now">${esc(H.priceNow(s))}</span>${was ? `<span class="was"><span class="sr-only">${esc(t('lx.was', 'Was'))} </span>${esc(was)}</span>` : ''}`;
      document.querySelectorAll('[data-st-price]').forEach(el => { el.innerHTML = H.priceHtml(s); });
      // 169 vs 199 (11 Dec 2026): say what the price covers. The Customised Story explains its 199; every
      // collection story offers the written-from-scratch option, so nobody mistakes one price for the other.
      let tier = document.getElementById('st-tier');
      if (!tier) { tier = document.createElement('p'); tier.id = 'st-tier'; tier.className = 'st-tier'; document.getElementById('st-price').after(tier); }
      tier.hidden = boxed && !!pb;
      if (s.custom_story) tier.textContent = t('cs.pdp_what', 'One price for everything: we write the script around your child, design every page, then print, gift-box and deliver it');
      else {
        const parts = t('cs.pdp_upsell', 'Want a story written from scratch instead? Completely Customised Story · {price}').split('{price}');
        tier.innerHTML = `<a href="story.html?s=completely-customised-story">${esc(parts[0])}<bdi>${esc(H.priceNow({ fixed_price_aed: 199 }))}</bdi>${esc(parts[1] || '')} <span aria-hidden="true">→</span></a>`;
      }
      // Outside the UAE: the full amount with delivery, before the order form (2 Jan 2027).
      const reg = (window.HIKAYA_REGIONS || {})[H.regionKey()], rate = reg && (window.HIKAYA_AED_RATES || {})[reg.currency];
      let tot = document.getElementById('st-total');
      if (!tot) { tot = document.createElement('p'); tot.id = 'st-total'; tot.className = 'st-total'; document.querySelector('.buy .hk-welcome-card').before(tot); }
      tot.hidden = !(reg && reg.deliveryFee > 0 && rate);
      if (!tot.hidden) {
        const sum = Math.round((Number(H.storyPriceValue(s)) + reg.deliveryFee) * 100) / 100;
        tot.textContent = t('cs.total', 'Total with delivery: {total}. Charged in UAE dirhams (about {aed})').replace('{total}', H.fmt ? H.fmt(sum, reg) : reg.currency + ' ' + sum).replace('{aed}', 'AED ' + Math.round(sum * rate));
      }
      // Tabby promo snippet under the price (UAE / AED only; hidden until Tabby is switched on, see region.js).
      if (window.hikayaTabbyWidget && window.hikayaRegion) window.hikayaTabbyWidget('promo', '#tabby-promo-product', H.storyPriceValue(s), 'product');
      // Tamara promo widget under the price too (UAE only; hidden until Tamara is switched on, see region.js).
      if (window.hikayaTamaraWidget && window.hikayaRegion) window.hikayaTamaraWidget('#tamara-promo-product', H.storyPriceValue(s));
    }
    document.getElementById('pdp-root').addEventListener('click', e => { if (e.target.closest('[data-look-inside]') && openLook) { e.preventDefault(); openLook(); } });
    document.getElementById('st-inside').addEventListener('click', e => {
      const b = e.target.closest('[data-lb]'); if (!b) return;
      const pv = images(); let i = Number(b.dataset.lb);
      const lb = document.createElement('div'); lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `<img alt=""><button class="x" aria-label="${esc(t('a11y.close', 'Close'))}">×</button>`;
      const show = () => { lb.querySelector('img').src = pv[i]; };
      const close = () => { lb.remove(); document.removeEventListener('keydown', key); b.focus(); };
      const key = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowRight') { i = (i + 1) % pv.length; show(); } if (ev.key === 'ArrowLeft') { i = (i - 1 + pv.length) % pv.length; show(); } };
      lb.addEventListener('click', ev => { if (ev.target === lb || ev.target.classList.contains('x')) close(); });
      document.addEventListener('keydown', key); document.body.appendChild(lb); show(); lb.querySelector('.x').focus();
    });
    render();
    document.addEventListener('hikaya:langchange', render);
    document.addEventListener('hikaya:regionchange', renderPrice);
  }

  function boot() { ({ stories, ages, story }[page] || (() => {}))(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
