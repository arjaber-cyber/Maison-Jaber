/* Phone hero rotator (Dec 2026)
   Phones only (html.hx-rot, set in the homepage <head>): the hero photo becomes a 4-photo story card that explains
   Hikaya in a few seconds: 1 the real child → 2 the same child illustrated as the hero → 3 the child holding their
   own book → 4 the book in the gift box. Changes every 2.5 s, tap to skip. Desktop and tablets are unchanged.
   A/B test: each phone visitor gets the girl set or the boy set at random, kept on the device (hikaya_hero_kid),
   counted as hero_rot_view / hero_rot_done / hero_rot_tap with step = girl|boy. Preview: ?kid=girl or ?kid=boy.
   Photos 3 and 4 show the book cover, so they come in English and Arabic; 1 and 2 are shared. */
(function () {
  var html = document.documentElement;
  // Hero test (Dec 2026): phone visitors on the classic hero are counted too (step = classic), so the three groups compare.
  if (window.hkHeroAB === 'classic') {
    var once = function () { try { if (window.hikayaTrackEvent) window.hikayaTrackEvent('hero_rot_view', { step: 'classic' }); } catch (e) {} };
    if (document.readyState === 'complete') setTimeout(once, 0); else window.addEventListener('load', once);
    return;
  }
  if (!/\bhx-rot\b/.test(html.className)) return;
  var kid = window.hkKid === 'boy' ? 'boy' : 'girl';
  // Order (11 Dec 2026, mums panel): the book first, so the product is clear in the first second, then how it is made.
  // ORDER[k] = which photo (1 real child, 2 illustrated hero, 3 holding their book, 4 gift box) slide k shows.
  var ORDER = [3, 1, 2, 4];
  var CAP = {
    girl: {
      en: [['Lara’s very own book.', 'Her name and face on the cover'], ['It started with one photo.', 'Just one from your phone'], ['We drew her as the hero.', 'On every page of her story'], ['Ready to give.', 'Hardcover in our luxury gift box']],
      ar: [['كتاب لارا الخاص', 'اسمها وصورتها على الغلاف'], ['البداية صورة واحدة', 'صورة واحدة فقط من هاتفك'], ['رسمناها بطلة القصة', 'في كل صفحة من قصتها'], ['جاهز للإهداء', 'غلاف مقوّى في علبة هدية فاخرة']]
    },
    boy: {
      en: [['Adam’s very own book.', 'His name and face on the cover'], ['It started with one photo.', 'Just one from your phone'], ['We drew him as the hero.', 'On every page of his story'], ['Ready to give.', 'Hardcover in our luxury gift box']],
      ar: [['كتاب آدم الخاص', 'اسمه وصورته على الغلاف'], ['البداية صورة واحدة', 'صورة واحدة فقط من هاتفك'], ['رسمناه بطل القصة', 'في كل صفحة من قصته'], ['جاهز للإهداء', 'غلاف مقوّى في علبة هدية فاخرة']]
    }
  };
  var H1 = { en: 'A storybook where your child is the hero', ar: 'قصة يكون طفلك بطلها' };
  var ALT = { en: 'Example photos: a child holding their personalised book, the child’s photo, the same child illustrated as the hero, and the book in its gift box', ar: 'صور توضيحية: طفل يحمل كتابه المخصص، ثم صورته، ثم الطفل نفسه مرسومًا بطل القصة، ثم الكتاب في علبة الهدية' };
  var BUY = { en: 'Try your child’s cover free', ar: 'جرّب غلاف طفلك مجانًا' };
  var NEXT = { en: 'Next photo', ar: 'الصورة التالية' };
  // Corner note: photos 1–2 show no book, so they say "photos"; 3–4 keep the page's usual "Example book" note (by photo number).
  var NOTE = { en: ['Example photos for illustration', 'Example book for illustration'], ar: ['صور توضيحية للعرض فقط', 'كتاب توضيحي للعرض فقط'] };
  // Where each photo's subject sits (object-position y), so the face and the book stay in view on short screens.
  var FOCUS = ['30%', '34%', '70%', '60%'];
  var PERIOD = 2500;

  function lang() { return (window.hikayaLang && window.hikayaLang() === 'ar') ? 'ar' : 'en'; }
  function src(n, l) { return 'images/rot-' + kid + '-' + n + (n >= 3 ? '-' + l : '') + '.webp'; }
  function track(ev) { try { if (window.hikayaTrackEvent) window.hikayaTrackEvent(ev, { step: kid }); } catch (e) {} }

  function init() {
    var hero = document.querySelector('.hero.hx'); if (!hero) return;
    var media = hero.querySelector('.hero-media'), copy = hero.querySelector('.hero-copy'), h1 = hero.querySelector('h1');
    var base = media && media.querySelector('picture img'); if (!media || !copy || !base) return;
    var L = lang();

    // Slide 1 is the page's own hero photo (already loading): this visitor's child holding their book, in the page language.
    var srcEl = media.querySelector('picture source[media]');
    if (srcEl && srcEl.getAttribute('srcset') !== src(ORDER[0], L)) srcEl.setAttribute('srcset', src(ORDER[0], L));
    base.style.objectPosition = '50% ' + FOCUS[ORDER[0] - 1];
    base.setAttribute('alt', ALT[L]);

    var frames = [null];
    for (var k = 1; k < 4; k++) {
      var n = ORDER[k], im = document.createElement('img');
      im.className = 'hx-rot-f'; im.alt = ''; im.decoding = 'async'; im.setAttribute('aria-hidden', 'true');
      im.style.objectPosition = '50% ' + FOCUS[n - 1];
      im.src = src(n, L);
      media.appendChild(im); frames.push(im);
    }
    var bars = document.createElement('div'); bars.className = 'hx-rot-bars'; bars.setAttribute('aria-hidden', 'true');
    bars.innerHTML = '<i></i><i></i><i></i><i></i>';
    media.appendChild(bars);

    // On the photo (11 Dec 2026, mums panel): the star rating at the top and the price + free cover button at the bottom,
    // so both are in the first screen even though the photo is full width. Rating filled by reviews.js (data-hk-rating="chip").
    var stars = document.createElement('a'); stars.className = 'hx-rot-stars'; stars.href = '#hk-reviews';
    stars.setAttribute('data-hk-rating', 'chip'); stars.hidden = true;
    media.appendChild(stars);
    var buy = document.createElement('a'); buy.className = 'hx-rot-buy'; buy.href = 'cover-preview.html';
    buy.setAttribute('data-cp-entry', 'home_hero_photo'); buy.setAttribute('data-hero-cta', 'cover_photo');
    buy.innerHTML = '<span class="hx-rot-p"></span><span class="hx-rot-t"></span><span class="arr" aria-hidden="true">→</span>';
    media.appendChild(buy);
    var priceSrc = hero.querySelector('.vx-hero-price .hk-now bdi') || hero.querySelector('.hk-now bdi');
    function syncBuy() {
      var p = priceSrc ? priceSrc.textContent.trim() : '';
      buy.firstChild.textContent = p; buy.firstChild.hidden = !p;
      buy.children[1].textContent = BUY[lang()];
    }
    syncBuy();
    if (priceSrc && window.MutationObserver) new MutationObserver(syncBuy).observe(hero.querySelector('.vx-hero-price') || priceSrc, { childList: true, subtree: true, characterData: true });
    media.setAttribute('role', 'button'); media.setAttribute('tabindex', '0'); media.setAttribute('aria-label', NEXT[L]);

    var cap = document.createElement('div'); cap.className = 'hx-rot-cap';
    cap.innerHTML = '<p class="hx-rot-line"></p><p class="hx-rot-sub"></p>';
    copy.insertBefore(cap, copy.firstChild);
    if (h1) { h1.removeAttribute('data-i18n-html'); h1.textContent = H1[L]; }

    var note = hero.querySelector('.hero-note'); if (note) note.removeAttribute('data-i18n');
    var i = 0, done = false, tapped = false, timer = null;
    function show(k) {
      i = (k + 4) % 4;
      for (var f = 1; f < 4; f++) frames[f].classList.toggle('on', f === i);
      var b = bars.children; for (var j = 0; j < 4; j++) b[j].classList.toggle('on', j <= i);
      var c = CAP[kid][lang()][i];
      cap.firstChild.textContent = c[0]; cap.lastChild.textContent = c[1];
      if (note) note.textContent = NOTE[lang()][ORDER[i] < 3 ? 0 : 1];
      if (i === 3 && !done) { done = true; track('hero_rot_done'); }
    }
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function start() { if (still || timer) return; timer = setInterval(function () { if (!document.hidden) show(i + 1); }, PERIOD); }
    function restart() { if (timer) { clearInterval(timer); timer = null; } start(); }
    function next() { show(i + 1); restart(); if (!tapped) { tapped = true; track('hero_rot_tap'); } }
    media.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a,button')) return; next(); });
    media.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });

    document.addEventListener('hikaya:langchange', function () {
      var l = lang();
      if (srcEl) srcEl.setAttribute('srcset', src(ORDER[0], l));
      for (var f = 1; f < 4; f++) frames[f].src = src(ORDER[f], l);
      base.setAttribute('alt', ALT[l]); media.setAttribute('aria-label', NEXT[l]);
      if (h1) h1.textContent = H1[l];
      syncBuy();
      show(i);
    });

    show(0); start(); track('hero_rot_view');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
