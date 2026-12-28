/* Hikaya Birthday Stars — entry page (Dec 2026). Server: netlify/functions/birthday-enter.js
   The child's name is never asked for. No tracking of any kind on this page.
   BEFORE LAUNCH: replace the two highlighted "to be confirmed" lines in RULES and update birthday_settings.rules_version. */
(function () {
  'use strict';
  var T = {
    en: {
      title: 'Hikaya Birthday Stars', sub: 'Win a storybook starring you or your child', alt: 'A mother and daughter laughing together, each holding a personalised Hikaya book',
      who: 'Who is the book for?', me: 'For me', me_b: 'Enter for myself', kid: 'For my child', kid_b: 'Enter for my child',
      name: 'Your name', phone: 'Your WhatsApp', age: 'Child’s age', month: 'Birthday month', pick: 'Select', under1: 'Under 1',
      agree_child: 'I am 18 or older and the child’s parent or guardian, and I agree to the {r} and {p}', agree_self: 'I am 18 or older and I agree to the {r} and {p}', rules: 'draw rules', priv: 'privacy notice',
      offers: 'Send me Hikaya offers on WhatsApp (optional)', go: 'Enter free', sending: 'Entering…',
      top: 'Please complete the missing fields to enter', e_name: 'Enter your name', e_phone: 'Enter a UAE mobile number, like 50 123 4567', e_age: 'Choose an age', e_month: 'Choose a month', e_agree: 'Please tick this box to enter',
      e_server: 'Something went wrong. Please try again', e_busy: 'Too many tries. Please try again in an hour', e_closed: 'Entries are closed right now',
      ok_t: 'You’re in!', ok_d: 'You are entered in the {m} draw. If you win, we’ll message you on WhatsApp', more: 'Add another entry',
      rules_t: 'Draw rules', priv_t: 'Privacy notice', wait: 'One moment…', soon_t: 'Coming soon', soon_d: 'Something lovely for birthdays is on its way', stories: 'See our stories',
      review: 'Private review page. Customers cannot see this, and entries here are only tests',
    },
    ar: {
      title: 'نجوم حكاية', sub: 'اربح كتابا البطل فيه أنت أو طفلك', alt: 'أم وابنتها تضحكان معا وكل منهما تحمل كتابا مخصصا من حكاية',
      who: 'لمن الكتاب؟', me: 'لي', me_b: 'أسجّل لنفسي', kid: 'لطفلي', kid_b: 'أسجّل لطفلي',
      name: 'اسمك', phone: 'واتساب الخاص بك', age: 'عمر الطفل', month: 'شهر الميلاد', pick: 'اختر', under1: 'أقل من سنة',
      agree_child: 'عمري 18 سنة أو أكثر وأنا أحد والدي الطفل أو وليّ أمره، وأوافق على {r} و&#8288;{p}', agree_self: 'عمري 18 سنة أو أكثر وأوافق على {r} و&#8288;{p}', rules: 'شروط السحب', priv: 'إشعار الخصوصية',
      offers: 'أرغب في عروض حكاية عبر واتساب (اختياري)', go: 'شارك مجانا', sending: 'جارٍ التسجيل…',
      top: 'يرجى إكمال الحقول الناقصة للمشاركة', e_name: 'اكتب اسمك', e_phone: 'اكتب رقم هاتف إماراتي صحيح', e_age: 'اختر العمر', e_month: 'اختر الشهر', e_agree: 'يرجى وضع علامة هنا للمشاركة',
      e_server: 'حدث خطأ، يرجى المحاولة مرة أخرى', e_busy: 'محاولات كثيرة، يرجى المحاولة بعد ساعة', e_closed: 'المشاركة مغلقة حاليا',
      ok_t: 'تم تسجيلك', ok_d: 'أنت الآن في سحب شهر {m}، وإذا فزت سنراسلك عبر واتساب', more: 'إضافة مشاركة أخرى',
      rules_t: 'شروط السحب', priv_t: 'إشعار الخصوصية', wait: 'لحظة من فضلك…', soon_t: 'قريبا', soon_d: 'مفاجأة جميلة لأعياد الميلاد في الطريق', stories: 'شاهد قصصنا',
      review: 'صفحة مراجعة خاصة لا يراها العملاء، والمشاركات هنا للتجربة فقط',
    }
  };
  var RULES = {
    en: ['Entry is free. No purchase is needed', 'Open to UAE residents aged 18 or older. For a child, only a parent or legal guardian can enter', 'One entry per person for each birthday. Extra entries are counted once', 'Each entry goes into the draw for its birthday month. The winner is picked at random', 'The prize is a Hikaya book made for the winner. It cannot be exchanged for cash', '<span class="tbc">To be confirmed before launch: number of books each month, closing and draw dates, and the time to claim</span>', '<span class="tbc">To be confirmed before launch: draw permit details</span>', 'We message the winner on WhatsApp. We never publish names or photos without permission'],
    ar: ['المشاركة مجانية ولا يلزم الشراء', 'السحب مفتوح للمقيمين في الإمارات بعمر 18 سنة أو أكثر، وللطفل يسجّل أحد والديه أو وليّ أمره القانوني فقط', 'مشاركة واحدة لكل شخص عن كل عيد ميلاد، والمشاركات المكررة تُحسب مرة واحدة', 'تدخل كل مشاركة سحب شهر الميلاد الخاص بها ويتم اختيار الفائز عشوائيا', 'الجائزة كتاب من حكاية يُصنع خصيصا للفائز، ولا يمكن استبدالها بالمال', '<span class="tbc">يُؤكد قبل الإطلاق: عدد الكتب كل شهر ومواعيد الإغلاق والسحب ومهلة استلام الجائزة</span>', '<span class="tbc">يُؤكد قبل الإطلاق: بيانات تصريح السحب</span>', 'نراسل الفائز عبر واتساب، ولا ننشر الأسماء أو الصور من دون إذن']
  };
  var MAIL = '<a href="mailto:hello@maison-jaber.com" dir="ltr">hello@maison-jaber.com</a>';
  var PRIV = {
    en: ['Maison Jaber FZ-LLC runs this draw', 'We keep your name, your WhatsApp number, the birthday month and, for a child, their age. We never ask for the child’s name here', 'We use these details only to run the draw and contact the winner', 'We delete them 90 days after the end of your draw month. If you asked for offers, we keep only your own name and number until you tell us to stop', 'We do not use a child’s details for advertising or share them with advertisers', 'To withdraw or have your details deleted at any time, write to ' + MAIL],
    ar: ['تدير هذا السحب شركة Maison Jaber FZ-LLC', 'نحفظ اسمك ورقم واتساب الخاص بك وشهر الميلاد، وعمر الطفل إن كانت المشاركة لطفل، ولا نطلب اسم الطفل هنا أبدا', 'نستخدم هذه البيانات فقط لإجراء السحب والتواصل مع الفائز', 'نحذفها بعد 90 يوما من نهاية شهر السحب، وإذا طلبت عروضنا نحتفظ باسمك ورقمك فقط إلى أن تطلب التوقف', 'لا نستخدم بيانات الطفل في الإعلانات ولا نشاركها مع المعلنين', 'للانسحاب أو حذف بياناتك في أي وقت راسلنا على ' + MAIL]
  };
  var API = '/.netlify/functions/birthday-enter';
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return document.documentElement.lang === 'ar' ? 'ar' : 'en'; };
  var t = function (k) { return T[lang()][k]; };
  var busy = false, shown = {}, lastMonth = 0, key = '';
  try { key = new URLSearchParams(location.search).get('key') || localStorage.getItem('hk_bd_key') || ''; if (key) localStorage.setItem('hk_bd_key', key); } catch (e) {}
  var headers = function () { var h = { 'Content-Type': 'application/json' }; if (key) h['x-birthday-key'] = key; return h; };
  var kind = function () { return document.querySelector('[name=kind]:checked').value; };
  var monthName = function (m) { return new Intl.DateTimeFormat(lang() === 'ar' ? 'ar-AE' : 'en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2027, m - 1, 15))); };
  var ageName = function (n) { if (!n) return t('under1'); if (lang() === 'en') return String(n); return n === 1 ? 'سنة' : n === 2 ? 'سنتان' : n <= 10 ? n + ' سنوات' : n + ' سنة'; };

  function fill(sel, from, to, label) {
    var keep = sel.value; sel.innerHTML = '';
    var add = function (v, l) { var o = document.createElement('option'); o.value = v; o.textContent = l; sel.appendChild(o); };
    add('', t('pick')); for (var i = from; i <= to; i++) add(String(i), label(i));
    sel.value = keep;
  }
  function paint() {
    document.title = t('title');
    document.querySelectorAll('[data-b]').forEach(function (el) { el.textContent = t(el.getAttribute('data-b')); });
    document.querySelector('[data-balt]').alt = t('alt');
    if (busy) $('bd-go').textContent = t('sending');
    fill($('bd-age'), 0, 17, ageName); fill($('bd-month'), 1, 12, monthName);
    var link = function (id, k) { return '<button type="button" data-open="' + id + '">' + t(k) + '</button>'; };
    $('bd-agree-t').innerHTML = t(kind() === 'child' ? 'agree_child' : 'agree_self').replace('{r}', link('bd-rules', 'rules')).replace('{p}', link('bd-priv', 'priv')) + '<em aria-hidden="true">*</em>';
    $('bd-rules-l').innerHTML = RULES[lang()].map(function (x) { return '<li>' + x + '</li>'; }).join('');
    $('bd-priv-l').innerHTML = PRIV[lang()].map(function (x) { return '<li>' + x + '</li>'; }).join('');
    if (lastMonth) $('bd-ok-d').textContent = t('ok_d').replace('{m}', monthName(lastMonth));
    var child = kind() === 'child';
    document.querySelector('[data-f=age]').hidden = !child; $('bd-two').classList.toggle('one', !child);
    errors(shown, true);
  }
  function errors(f, quiet) {
    shown = f; var first = null;
    ['name', 'phone', 'age', 'month', 'agree'].forEach(function (k) {
      var box = document.querySelector('[data-f=' + k + ']'), inp = box.querySelector('input,select'), id = 'bd-' + k + '-e', e = $(id);
      box.classList.toggle('bad', !!f[k]);
      if (!f[k]) { if (e) e.remove(); inp.removeAttribute('aria-invalid'); inp.removeAttribute('aria-describedby'); return; }
      if (!e) { e = document.createElement('span'); e.id = id; e.className = 'bd-e'; box.appendChild(e); }
      e.textContent = t('e_' + k); inp.setAttribute('aria-invalid', 'true'); inp.setAttribute('aria-describedby', id);
      if (!first) first = inp;
    });
    top(first ? 'top' : ''); if (first && !quiet) first.focus();
    return !first;
  }
  function top(k) { $('bd-top').hidden = !k; $('bd-top').textContent = k ? t(k) : ''; }
  function mobile(v) { v = v.replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/\D/g, '').replace(/^00/, '').replace(/^971/, '').replace(/^0/, ''); return /^5\d{8}$/.test(v) ? '+971' + v : ''; }
  function clear(k) { if (shown[k]) { var f = Object.assign({}, shown); delete f[k]; errors(f, true); } }

  function open(access, childOn) {
    $('bd-wait').hidden = true;
    var on = access === 'live' || access === 'review';
    $('bd-open').hidden = !on; $('bd-closed').hidden = on; $('bd-review').hidden = access !== 'review';
    if (on && childOn === false) { $('bd-kid').hidden = true; document.querySelector('[value=self]').checked = true; $('bd-pick').style.gridTemplateColumns = '1fr'; paint(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    paint();
    document.addEventListener('hikaya:langchange', paint);
    fetch(API, { headers: headers() }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { open(j.access, j.childOn); }).catch(function () { open('closed'); });
    $('bd-pick').addEventListener('change', function () { errors({}, true); $('bd-agree').checked = false; paint(); });
    [['name', 'input'], ['phone', 'input'], ['age', 'change'], ['month', 'change'], ['agree', 'change']].forEach(function (p) { $('bd-' + p[0]).addEventListener(p[1], function () { clear(p[0]); }); });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-open]'); if (!b) return;
      e.preventDefault(); var d = $(b.getAttribute('data-open')); d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); d.querySelector('summary').focus({ preventScroll: true });
    });
    $('bd-f').addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var child = kind() === 'child', f = {}, phone = mobile($('bd-phone').value), name = $('bd-name').value.trim();
      if (name.length < 2) f.name = 1; if (!phone) f.phone = 1; if (child && $('bd-age').value === '') f.age = 1; if (!$('bd-month').value) f.month = 1; if (!$('bd-agree').checked) f.agree = 1;
      if (!errors(f)) return;
      busy = true; $('bd-go').disabled = true; $('bd-go').textContent = t('sending');
      fetch(API, { method: 'POST', headers: headers(), body: JSON.stringify({ kind: kind(), name: name, phone: phone, age: child ? Number($('bd-age').value) : null, month: Number($('bd-month').value), agree: true, offers: $('bd-offers').checked, lang: lang() }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (r) {
          if (r.ok && r.j.ref) {
            lastMonth = r.j.month; $('bd-ref').textContent = r.j.ref; paint();
            $('bd-fields').hidden = true; $('bd-pick').hidden = true; $('bd-ok').hidden = false; $('bd-ok').focus({ preventScroll: true }); $('bd-ok').scrollIntoView({ block: 'center' });
          } else if (r.j.error === 'fields') errors(r.j.fields || {}); else top(r.j.error === 'busy' ? 'e_busy' : r.j.error === 'closed' ? 'e_closed' : 'e_server');
        }).catch(function () { top('e_server'); })
        .then(function () { busy = false; $('bd-go').disabled = false; $('bd-go').textContent = t('go'); });
    });
    $('bd-more').addEventListener('click', function () {
      $('bd-age').value = ''; $('bd-month').value = ''; $('bd-agree').checked = false; $('bd-offers').checked = false; lastMonth = 0;
      $('bd-ok').hidden = true; $('bd-fields').hidden = false; $('bd-pick').style.display = ''; $('bd-pick').hidden = false; paint(); $('bd-pick').scrollIntoView({ block: 'center' });
    });
  });
})();
