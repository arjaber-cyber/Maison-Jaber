/* Story finder (11 Dec 2026): "Find their story in 3 taps" on the homepage.
   1 age band → 2 occasion → 3 who joins them in the story → the 2 best stories from the live catalogue
   (Hikaya.loadCatalog), scored on age, occasion and loved-one match, then the shop order. EN + AR. */
(function () {
  'use strict';
  var card = document.querySelector('[data-sf-card]'); if (!card) return;
  var sec = card.closest('section');
  var T = {
    en: {
      k: 'Not sure which story?', h: 'Find their story in 3 taps',
      q: ['How old are they?', 'What’s the occasion?', 'Who joins them in the story?'],
      ages: [['2-4', '2–4 years'], ['4-6', '4–6 years'], ['6-8', '6–8 years']],
      occ: [['birthday', 'Birthday'], ['eid', 'Eid'], ['christmas', 'Christmas'], ['newbaby', 'New baby'], ['justbecause', 'Just because']],
      who: [['', 'Just my child'], ['father', 'Dad'], ['mother', 'Mum'], ['grand', 'Grandpa or Grandma']],
      res: 'Our picks for you', back: 'Back', again: 'Start again', step: 'Step {n} of 3',
      cs: 'Want something completely unique? We write a story just for them: Completely Customised Story'
    },
    ar: {
      k: 'لست متأكدًا أي قصة تختار؟', h: 'اعثر على قصته في 3 خطوات',
      q: ['كم عمر الطفل؟', 'ما المناسبة؟', 'من يشاركه القصة؟'],
      ages: [['2-4', '2–4 سنوات'], ['4-6', '4–6 سنوات'], ['6-8', '6–8 سنوات']],
      occ: [['birthday', 'عيد ميلاد'], ['eid', 'العيد'], ['christmas', 'الكريسماس'], ['newbaby', 'مولود جديد'], ['justbecause', 'بدون مناسبة']],
      who: [['', 'طفلي فقط'], ['father', 'الأب'], ['mother', 'الأم'], ['grand', 'الجد أو الجدة']],
      res: 'اخترنا لك', back: 'رجوع', again: 'ابدأ من جديد', step: 'الخطوة {n} من 3',
      cs: 'تريد شيئًا فريدًا تمامًا؟ نكتب قصة خاصة له: القصة المخصّصة بالكامل'
    }
  };
  var pick = [], H = null;
  function L() { return (window.hikayaLang && window.hikayaLang() === 'ar') ? 'ar' : 'en'; }
  function t() { return T[L()]; }
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(name, p) { try { if (window.hikayaTrackEvent) window.hikayaTrackEvent(name, p || {}); } catch (e) {} }

  function head() {
    var k = sec.querySelector('[data-sf-k]'), h = sec.querySelector('[data-sf-h]');
    if (k) k.textContent = t().k; if (h) h.textContent = t().h;
  }
  function render() {
    head();
    var s = pick.length;
    if (s >= 3) return results();
    var opts = [t().ages, t().occ, t().who][s];
    var html = '<p class="sf-step">' + esc(t().step.replace('{n}', s + 1)) + '</p><p class="sf-q">' + esc(t().q[s]) + '</p><div class="sf-opts">';
    opts.forEach(function (o, i) { html += '<button type="button" class="sf-opt" data-i="' + i + '">' + esc(o[1]) + '</button>'; });
    html += '</div>' + (s ? '<button type="button" class="sf-back" data-back>' + esc(t().back) + '</button>' : '');
    card.innerHTML = html;
  }
  function score(st) {
    var age = pick[0], occ = pick[1], who = pick[2], sc = 0;
    if (H.inBand(st, age)) sc += 10; else return -1;
    if (H.inOccasion(st, occ)) sc += 6;
    var roles = H.familyRoles ? H.familyRoles(st.slug) : [];
    if (!who) sc += roles.length ? 0 : 3;
    else if (who === 'grand') sc += roles.some(function (r) { return /^grand/.test(r); }) ? 8 : 0;
    else sc += roles.indexOf(who) > -1 ? 8 : 0;
    return sc;
  }
  function results() {
    card.innerHTML = '<p class="sf-q">' + esc(t().res) + '</p><div class="sf-loading" aria-hidden="true"></div>';
    H.loadCatalog().then(function (rows) {
      var list = rows.filter(function (s) { return !s.custom_story; })
        .map(function (s, i) { return { s: s, sc: score(s), r: H.shopRank ? H.shopRank(s) : 2, i: i }; })
        .filter(function (x) { return x.sc >= 0; })
        .sort(function (a, b) { return b.sc - a.sc || a.r - b.r || a.i - b.i; })
        .slice(0, 2).map(function (x) { return x.s; });
      var html = '<p class="sf-q">' + esc(t().res) + '</p><ul class="sf-res">';
      list.forEach(function (s) { html += H.cardHtml(s); });
      html += '</ul><a class="sf-cs" href="story.html?s=completely-customised-story" data-hero-cta="finder_cs">' + esc(t().cs) + ' <span class="arr" aria-hidden="true">→</span></a>'
        + '<button type="button" class="sf-back" data-again>' + esc(t().again) + '</button>';
      card.innerHTML = html;
      if (H.initCarousels) try { H.initCarousels(card); } catch (e) {}
      track('story_finder_done', { step: pick.join('|') });
    });
  }
  card.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-back')) { pick.pop(); return render(); }
    if (b.hasAttribute('data-again')) { pick = []; return render(); }
    var s = pick.length, opts = [t().ages, t().occ, t().who][s]; if (!opts) return;
    pick.push(opts[+b.getAttribute('data-i')][0]);
    if (pick.length === 1) track('story_finder_start', {});
    render();
  });
  function boot() { H = window.Hikaya; if (!H || !H.loadCatalog) return setTimeout(boot, 100); render(); }
  document.addEventListener('hikaya:langchange', function () { if (H) render(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
