/* Inside a real book (11 Dec 2026): the sample pages under the phone hero follow the hero's girl/boy set (boy set: the UAE
   National Day story; everyone else: the royal garden story) and the page language (Arabic pages for Arabic visitors). */
(function () {
  var row = document.querySelector('[data-ins-row]'); if (!row) return;
  var sec = row.closest('section');
  var tag = window.hkKid === 'boy' ? 'boy' : 'girl';
  var slug = tag === 'boy' ? 'uae-national-day' : 'royal-garden-gathering';
  function lang() { return (window.hikayaLang && window.hikayaLang() === 'ar') ? 'ar' : 'en'; }
  function apply() {
    var l = lang();
    row.querySelectorAll('img').forEach(function (im, i) { im.src = 'images/inside-' + tag + '-' + (i + 1) + '-' + l + '.webp'; });
    sec.querySelectorAll('a[href*="story.html"]').forEach(function (a) { a.href = 'story.html?s=' + slug + '#inside'; });
  }
  apply();
  document.addEventListener('hikaya:langchange', apply);
})();
