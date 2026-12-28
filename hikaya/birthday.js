/* Hikaya Birthday Stars — entry page (Dec 2026). Server: netlify/functions/birthday-enter.js
   GCC customers; a parent can add up to 8 children in one go. The child's name is never asked for. No tracking on this page. */
(function () {
  'use strict';
  var T = {
    en: {
      title: 'Hikaya Birthday Stars', sub: 'Win a storybook starring you or your child', alt: 'A mother and daughter laughing together, each holding a personalised Hikaya book',
      who: 'Who is the book for?', me: 'For me', me_b: 'Enter for myself', kid: 'For my child', kid_b: 'Enter for my children',
      name: 'Your name', phone: 'Your WhatsApp', cc: 'Country code', age: 'Child’s age', month: 'Birthday month', pick: 'Select', under1: 'Under 1', child: 'Child {n}', add: '+ Add another child', remove: 'Remove',
      agree_child: 'I’m 18 or older and their parent or guardian, and I’m happy for Hikaya to use these details for the birthday draw', agree_self: 'I’m 18 or older, and I’m happy for Hikaya to use these details for the birthday draw',
      offers: 'Send me Hikaya offers on WhatsApp (optional)', go: 'Enter free', sending: 'Entering…',
      top: 'Please complete the missing fields to enter', e_name: 'Enter your name', e_phone: 'Enter a valid mobile number', e_age: 'Choose an age', e_month: 'Choose a month', e_agree: 'Please tick this box to enter',
      e_server: 'Something went wrong. Please try again', e_busy: 'Too many tries. Please try again in an hour', e_closed: 'Entries are closed right now',
      ok_t: 'You’re in!', ok_d: 'If you win, we’ll message you on WhatsApp', draw: '{m} draw', more: 'Enter someone else',
      wait: 'One moment…', soon_t: 'Coming soon', soon_d: 'Something lovely for birthdays is on its way', stories: 'See our stories',
      review: 'Private review page. Customers cannot see this, and entries here are only tests',
    },
    ar: {
      title: 'نجوم حكاية', sub: 'اربح كتابا البطل فيه أنت أو طفلك', alt: 'أم وابنتها تضحكان معا وكل منهما تحمل كتابا مخصصا من حكاية',
      who: 'لمن الكتاب؟', me: 'لي', me_b: 'أسجّل لنفسي', kid: 'لطفلي', kid_b: 'أسجّل لأطفالي',
      name: 'اسمك', phone: 'واتساب الخاص بك', cc: 'رمز الدولة', age: 'عمر الطفل', month: 'شهر الميلاد', pick: 'اختر', under1: 'أقل من سنة', child: 'الطفل {n}', add: '+ إضافة طفل آخر', remove: 'إزالة',
      agree_child: 'عمري 18 سنة أو أكثر وأنا أحد والديهم أو وليّ أمرهم، وأوافق على أن تستخدم حكاية هذه البيانات لسحب أعياد الميلاد', agree_self: 'عمري 18 سنة أو أكثر، وأوافق على أن تستخدم حكاية هذه البيانات لسحب أعياد الميلاد',
      offers: 'أرغب في عروض حكاية عبر واتساب (اختياري)', go: 'شارك مجانا', sending: 'جارٍ التسجيل…',
      top: 'يرجى إكمال الحقول الناقصة للمشاركة', e_name: 'اكتب اسمك', e_phone: 'اكتب رقم هاتف صحيح', e_age: 'اختر العمر', e_month: 'اختر الشهر', e_agree: 'يرجى وضع علامة هنا للمشاركة',
      e_server: 'حدث خطأ، يرجى المحاولة مرة أخرى', e_busy: 'محاولات كثيرة، يرجى المحاولة بعد ساعة', e_closed: 'المشاركة مغلقة حاليا',
      ok_t: 'تم تسجيلك', ok_d: 'إذا فزت سنراسلك عبر واتساب', draw: 'سحب شهر {m}', more: 'تسجيل شخص آخر',
      wait: 'لحظة من فضلك…', soon_t: 'قريبا', soon_d: 'مفاجأة جميلة لأعياد الميلاد في الطريق', stories: 'شاهد قصصنا',
      review: 'صفحة مراجعة خاصة لا يراها العملاء، والمشاركات هنا للتجربة فقط',
    }
  };
  /* iso: [dial code, mobile pattern, example, English, Arabic] — same rules as gccMobile() on the server */
  var GCC = {
    AE: ['971', /^5\d{8}$/, '50 123 4567', 'UAE', 'الإمارات'], SA: ['966', /^5\d{8}$/, '50 123 4567', 'Saudi Arabia', 'السعودية'],
    QA: ['974', /^[3567]\d{7}$/, '3312 3456', 'Qatar', 'قطر'], KW: ['965', /^[4569]\d{7}$/, '5012 3456', 'Kuwait', 'الكويت'],
    BH: ['973', /^[36]\d{7}$/, '3612 3456', 'Bahrain', 'البحرين'], OM: ['968', /^[79]\d{7}$/, '9212 3456', 'Oman', 'عُمان']
  };
  var MAX = 8, API = '/.netlify/functions/birthday-enter';
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; };
  var t = function (k) { return T[lang()][k]; };
  var busy = false, shown = {}, kids = [{ age: '', month: '' }], done = [], key = '';
  try { key = new URLSearchParams(location.search).get('key') || localStorage.getItem('hk_bd_key') || ''; if (key) localStorage.setItem('hk_bd_key', key); } catch (e) {}
  var headers = function () { var h = { 'Content-Type': 'application/json' }; if (key) h['x-birthday-key'] = key; return h; };
  var isKid = function () { return document.querySelector('[name=kind]:checked').value === 'child'; };
  var monthName = function (m) { return new Intl.DateTimeFormat(lang() === 'ar' ? 'ar-AE' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, m - 1, 15))); };
  var ageName = function (n) { if (!n) return t('under1'); if (lang() === 'en') return n + (n === 1 ? ' year' : ' years'); return n === 1 ? 'سنة' : n === 2 ? 'سنتان' : n <= 10 ? n + ' سنوات' : n + ' سنة'; };
  var opts = function (from, to, label, val) { var h = '<option value="">' + t('pick') + '</option>'; for (var i = from; i <= to; i++) h += '<option value="' + i + '"' + (String(i) === String(val) ? ' selected' : '') + '>' + label(i) + '</option>'; return h; };
  var STAR = '<em aria-hidden="true">*</em>';

  function paintKids() {
    var many = kids.length > 1;
    $('bd-kids').innerHTML = kids.map(function (k, i) {
      var f = (shown.kids || {})[i] || {}, label = t('child').replace('{n}', i + 1);
      var box = function (n, from, to, nm) {
        var id = 'bd-k' + i + '-' + n, err = f[n] ? '<span class="bd-e" id="' + id + '-e">' + t('e_' + n) + '</span>' : '';
        return '<div class="bd-f' + (f[n] ? ' bad' : '') + '"><label for="' + id + '">' + t(n) + STAR + '</label><select id="' + id + '" data-i="' + i + '" data-n="' + n + '" autocomplete="off" required' + (f[n] ? ' aria-invalid="true" aria-describedby="' + id + '-e"' : '') + '>' + opts(from, to, nm, k[n]) + '</select>' + err + '</div>';
      };
      return '<fieldset class="bd-kid"' + (many ? '' : ' aria-label="' + label + '"') + '>' + (many ? '<div class="bd-kh"><span>' + label + '</span><button type="button" data-rm="' + i + '" aria-label="' + t('remove') + ' ' + label + '">' + t('remove') + '</button></div>' : '') + '<div class="bd-two">' + box('age', 0, 17, ageName) + box('month', 1, 12, monthName) + '</div></fieldset>';
    }).join('');
  }
  function paintCc() {
    var sel = $('bd-cc'), v = sel.value || 'AE';
    sel.innerHTML = Object.keys(GCC).map(function (i) { return '<option value="' + i + '">' + GCC[i][lang() === 'ar' ? 4 : 3] + ' (+' + GCC[i][0] + ')</option>'; }).join('');
    sel.value = v; sel.setAttribute('aria-label', t('cc'));
    $('bd-cc-t').textContent = '+' + GCC[v][0]; $('bd-phone').placeholder = GCC[v][2];
  }
  function paint() {
    document.title = t('title');
    document.querySelectorAll('[data-b]').forEach(function (el) { el.textContent = t(el.getAttribute('data-b')); });
    document.querySelector('[data-balt]').alt = t('alt');
    if (busy) $('bd-go').textContent = t('sending');
    var kid = isKid();
    $('bd-month').innerHTML = opts(1, 12, monthName, $('bd-month').value);
    $('bd-self').hidden = kid; $('bd-kids').hidden = !kid; $('bd-add').hidden = !kid || kids.length >= MAX; $('bd-add').textContent = t('add');
    $('bd-agree-t').innerHTML = t(kid ? 'agree_child' : 'agree_self') + STAR;
    $('bd-ok-l').innerHTML = done.map(function (p) { return '<li>' + (p.age === null ? '' : ageName(p.age) + ' · ') + t('draw').replace('{m}', monthName(p.month)) + '</li>'; }).join('');
    paintCc(); errors(shown, true);
  }
  function errors(f, quiet) {
    shown = f; paintKids();
    ['name', 'phone', 'month', 'agree'].forEach(function (k) {
      var box = document.querySelector('[data-f=' + k + ']'), inp = k === 'phone' ? $('bd-phone') : box.querySelector('input,select'), id = 'bd-' + k + '-e', e = $(id);
      box.classList.toggle('bad', !!f[k]);
      if (!f[k]) { if (e) e.remove(); inp.removeAttribute('aria-invalid'); inp.removeAttribute('aria-describedby'); return; }
      if (!e) { e = document.createElement('span'); e.id = id; e.className = 'bd-e'; box.appendChild(e); }
      e.textContent = t('e_' + k); inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', id);
    });
    var first = document.querySelector('#bd-fields [aria-invalid=true]');
    top(first ? 'top' : ''); if (first && !quiet) first.focus();
    return !first;
  }
  function top(k) { $('bd-top').hidden = !k; $('bd-top').textContent = k ? t(k) : ''; }
  function mobileOk(v) {
    var c = GCC[$('bd-cc').value], d = v.replace(/[٠-٩]/g, function (x) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(x); }).replace(/\D/g, '').replace(/^00/, '');
    return c[1].test(d.replace(/^0/, '')) || (d.indexOf(c[0]) === 0 && c[1].test(d.slice(3).replace(/^0/, '')));
  }
  function clear(k) { if (shown[k]) { var f = Object.assign({}, shown); delete f[k]; errors(f, true); } }
  function open(access, childOn) {
    $('bd-wait').hidden = true;
    var on = access === 'live' || access === 'review';
    $('bd-open').hidden = !on; $('bd-closed').hidden = on; $('bd-review').hidden = access !== 'review';
    if (on && childOn === false) { $('bd-kid').hidden = true; document.querySelector('[value=self]').checked = true; $('bd-pick').style.gridTemplateColumns = '1fr'; paint(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    paintCc();
    var region = function () { try { var r = window.hikayaRegion && window.hikayaRegion(), iso = r && r.countryCodes && r.countryCodes[0]; if (GCC[iso] && !$('bd-phone').value) { $('bd-cc').value = iso; paintCc(); } } catch (e) {} };
    region(); document.addEventListener('hikaya:regionchange', region);
    paint();
    document.addEventListener('hikaya:langchange', paint);
    fetch(API, { headers: headers() }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { open(j.access, j.childOn); }).catch(function () { open('closed'); });
    $('bd-pick').addEventListener('change', function () { shown = {}; $('bd-agree').checked = false; paint(); });
    $('bd-cc').addEventListener('change', function () { paintCc(); clear('phone'); });
    [['name', 'input'], ['phone', 'input'], ['month', 'change'], ['agree', 'change']].forEach(function (p) { $('bd-' + p[0]).addEventListener(p[1], function () { clear(p[0]); }); });
    $('bd-kids').addEventListener('change', function (e) {
      var s = e.target, i = +s.dataset.i, n = s.dataset.n; kids[i][n] = s.value;
      if (s.value && shown.kids && shown.kids[i] && shown.kids[i][n]) { var f = JSON.parse(JSON.stringify(shown)); delete f.kids[i][n]; errors(f, true); $(s.id).focus(); }
    });
    $('bd-kids').addEventListener('click', function (e) {
      var b = e.target.closest('[data-rm]'); if (!b) return;
      kids.splice(+b.dataset.rm, 1); var f = Object.assign({}, shown); delete f.kids; shown = f; paint(); $('bd-add').focus();
    });
    $('bd-add').addEventListener('click', function () { if (kids.length >= MAX) return; kids.push({ age: '', month: '' }); paint(); $('bd-k' + (kids.length - 1) + '-age').focus(); });
    $('bd-f').addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var kid = isKid(), f = {}, name = $('bd-name').value.trim();
      if (name.length < 2) f.name = 1; if (!mobileOk($('bd-phone').value)) f.phone = 1;
      if (kid) kids.forEach(function (k, i) { var x = {}; if (k.age === '') x.age = 1; if (!k.month) x.month = 1; if (x.age || x.month) { f.kids = f.kids || {}; f.kids[i] = x; } });
      else if (!$('bd-month').value) f.month = 1;
      if (!$('bd-agree').checked) f.agree = 1;
      if (!errors(f)) return;
      var body = { kind: kid ? 'child' : 'self', name: name, country: $('bd-cc').value, phone: $('bd-phone').value, agree: true, offers: $('bd-offers').checked, lang: lang() };
      if (kid) body.kids = kids.map(function (k) { return { age: Number(k.age), month: Number(k.month) }; }); else body.month = Number($('bd-month').value);
      busy = true; $('bd-go').disabled = true; $('bd-go').textContent = t('sending');
      fetch(API, { method: 'POST', headers: headers(), body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) {
          if (r.ok && r.j.ok) {
            done = kid ? body.kids : [{ age: null, month: body.month }]; paint();
            $('bd-fields').hidden = true; $('bd-pick').hidden = true; $('bd-ok').hidden = false; $('bd-ok').focus({ preventScroll: true }); $('bd-ok').scrollIntoView({ block: 'center' });
          } else if (r.j.error === 'fields') errors(r.j.fields || {}); else top(r.j.error === 'busy' ? 'e_busy' : r.j.error === 'closed' ? 'e_closed' : 'e_server');
        }).catch(function () { top('e_server'); })
        .then(function () { busy = false; $('bd-go').disabled = false; $('bd-go').textContent = t('go'); });
    });
    $('bd-more').addEventListener('click', function () {
      kids = [{ age: '', month: '' }]; done = []; $('bd-month').value = ''; $('bd-agree').checked = false; $('bd-offers').checked = false;
      $('bd-ok').hidden = true; $('bd-fields').hidden = false; $('bd-pick').hidden = false; paint(); $('bd-pick').scrollIntoView({ block: 'center' });
    });
  });
})();
