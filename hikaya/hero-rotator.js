/* Phone hero rotator (Dec 2026)
   Phones only (html.hx-rot, set in the homepage <head>): the hero photo becomes a 4-photo story card that explains
   Hikaya in a few seconds: 1 the real child → 2 the same child illustrated as the hero → 3 the child holding their
   own book → 4 the book in the gift box. Changes every 2.5 s, tap to skip. Desktop and tablets are unchanged.
   A/B test: each phone visitor gets the girl set or the boy set at random, kept on the device (hikaya_hero_kid),
   counted as hero_rot_view / hero_rot_done / hero_rot_tap with step = girl|boy. Preview: ?kid=girl or ?kid=boy.
   Photos 3 and 4 show the book cover, so they come in English and Arabic; 1 and 2 are shared. */
(function () {
  var html = document.documentElement;
  if (!/\bhx-rot\b/.test(html.className)) return;
  var kid = window.hkKid === 'boy' ? 'boy' : 'girl';
  var CAP = {
    girl: {
      en: [['This is Lara.', 'One photo from your phone'], ['Now she’s the hero.', 'Drawn into every page of her story'], ['Her very own book.', 'Her name and face on the cover'], ['Ready to give.', 'Hardcover in our luxury gift box']],
      ar: [['هذه لارا', 'صورة واحدة من هاتفك'], ['والآن هي البطلة', 'مرسومة في كل صفحة من قصتها'], ['كتابها الخاص', 'اسمها وصورتها على الغلاف'], ['جاهز للإهداء', 'غلاف مقوّى في علبة هدية فاخرة']]
    },
    boy: {
      en: [['This is Adam.', 'One photo from your phone'], ['Now he’s the hero.', 'Drawn into every page of his story'], ['His very own book.', 'His name and face on the cover'], ['Ready to give.', 'Hardcover in our luxury gift box']],
      ar: [['هذا آدم', 'صورة واحدة من هاتفك'], ['والآن هو البطل', 'مرسوم في كل صفحة من قصته'], ['كتابه الخاص', 'اسمه وصورته على الغلاف'], ['جاهز للإهداء', 'غلاف مقوّى في علبة هدية فاخرة']]
    }
  };
  var H1 = { en: 'A storybook where your child is the hero', ar: 'قصة يكون طفلك بطلها' };
  var ALT = { en: 'Example photos: a child, the same child illustrated as the hero, holding their book, and the book in its gift box', ar: 'صور توضيحية: طفل، ثم الطفل نفسه مرسومًا بطل القصة، ثم يحمل كتابه، ثم الكتاب في علبة الهدية' };
  var NEXT = { en: 'Next photo', ar: 'الصورة التالية' };
  // Corner note: photos 1–2 show no book, so they say "photos"; 3–4 keep the page's usual "Example book" note.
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

    // Frame 1 is the page's own hero photo (already loading); make sure it is this visitor's child.
    var srcEl = media.querySelector('picture source[media]');
    if (srcEl && srcEl.getAttribute('srcset') !== src(1, L)) srcEl.setAttribute('srcset', src(1, L));
    base.style.objectPosition = '50% ' + FOCUS[0];
    base.setAttribute('alt', ALT[L]);

    var frames = [null];
    for (var n = 2; n <= 4; n++) {
      var im = document.createElement('img');
      im.className = 'hx-rot-f'; im.alt = ''; im.decoding = 'async'; im.setAttribute('aria-hidden', 'true');
      im.style.objectPosition = '50% ' + FOCUS[n - 1];
      im.src = src(n, L);
      media.appendChild(im); frames.push(im);
    }
    var bars = document.createElement('div'); bars.className = 'hx-rot-bars'; bars.setAttribute('aria-hidden', 'true');
    bars.innerHTML = '<i></i><i></i><i></i><i></i>';
    media.appendChild(bars);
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
      if (note) note.textContent = NOTE[lang()][i < 2 ? 0 : 1];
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
      if (srcEl) srcEl.setAttribute('srcset', src(1, l));
      for (var f = 1; f < 4; f++) frames[f].src = src(f + 1, l);
      base.setAttribute('alt', ALT[l]); media.setAttribute('aria-label', NEXT[l]);
      if (h1) h1.textContent = H1[l];
      show(i);
    });

    show(0); start(); track('hero_rot_view');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
