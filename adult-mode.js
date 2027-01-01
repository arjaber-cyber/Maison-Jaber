/* Hikaya — adult storybook wording (Dec 2026)
   "Your Story, Your Way" (slug your-story-your-way) uses the same order form, cart and checkout as the Completely
   Customised Story. This file only swaps the child wording for adult wording, and only when
   - the order form is open for that book (?story=your-story-your-way), or
   - every book in the cart is that book (cart, checkout, added-to-cart page).
   Load it after the translation files. Other books are never affected. */
(function () {
  'use strict';
  var SLUG = 'your-story-your-way', d = document.documentElement;
  var page = location.pathname.split('/').pop() || '';
  function on() {
    if (/^personalize(\.html)?$/.test(page)) return new URLSearchParams(location.search).get('story') === SLUG;
    try { var c = JSON.parse(localStorage.getItem('hikaya_cart_v1') || '[]'); return c.length > 0 && c.every(function (i) { return i && i.slug === SLUG; }); } catch (e) { return false; }
  }
  if (!on()) { d.classList.remove('adult-wait'); return; }
  d.classList.add('adult-book');
  var css = document.createElement('style');
  css.textContent = 'html.adult-book .field:has(#child-age),html.adult-book .summary-row:has(#summary-age),html.adult-book #cp-nudge,html.adult-book #summary-change-story,html.adult-book #change-story-btn,html.adult-book #sib-hint,html.adult-book #sibling,html.adult-book #sib-card,html.adult-book #cross-sell{display:none!important}'
    + '.am-start{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.am-start p{flex-basis:100%;margin:0;font-size:13.5px;color:var(--ink-soft,#5E4A3D)}.am-start button{min-height:44px;padding:0 15px;border-radius:22px;border:1px solid rgba(184,149,75,.55);background:#fff;font:inherit;font-size:14px;font-weight:600;cursor:pointer}';
  document.head.appendChild(css);

  var O = {
    'personalize.page_title': ['Let’s write their story', 'لنكتب قصتهم معاً'],
    'personalize.page_sub_v2': ['A name, a photo and a few memories. We take it from there.', 'اسم وصورة وبضع ذكريات، ونحن نكمل الباقي'],
    'personalize.summary_name': ['Who it’s about', 'عن'],
    'personalize.child_name': ['Their first name', 'الاسم الأول'],
    'personalize.child_name_ph': ['e.g. Layla', 'مثال: ليلى'],
    'personalize.gender_label': ['How should we write about them? (optional)', 'كيف نكتب عنهم؟ (اختياري)'],
    'personalize.gender_boy': ['He / him', 'هو'],
    'personalize.gender_girl': ['She / her', 'هي'],
    'personalize.photos_label': ['A photo of them', 'صورة الشخص'],
    'personalize.photo_g5': ['Shows one person, not a group', 'يظهر فيها شخص واحد، وليست صورة جماعية'],
    'a11y.child_photo': ['Add a photo of them', 'أضيفوا صورة الشخص'],
    'bl.photo_consent': ['I have permission to share the photo(s) I upload, and I authorise Hikaya by Maison Jaber to use them only to create this personalised book. They will not be used for any other purpose, and they are automatically deleted from our records 15 days after delivery.', 'لدي إذن بمشاركة الصور التي أرفعها، وأوافق على أن تستخدمها حكاية من ميزون جابر فقط لإنشاء هذا الكتاب المخصص، ولن تُستخدم لأي غرض آخر، وتُحذف تلقائياً من سجلاتنا بعد 15 يوماً من التوصيل'],
    'ph.card_t': ['Your photos are safe with us', 'صوركم في أمان معنا'],
    'ph.early_t': ['Keeping it a surprise?', 'تريدونها مفاجأة؟'],
    'ph.early_d': ['You can add the photo after ordering', 'يمكنكم إضافة الصورة بعد الطلب'],
    'ph.later_link': ['Keeping it a surprise? Add the photo after ordering', 'تريدونها مفاجأة؟ أضيفوا الصورة بعد الطلب'],
    'qa.name_req': ['Please enter their first name', 'يرجى كتابة الاسم الأول'],
    'qa.msg_d': ['These are the first words they will read, so they should come from you.', 'هذه أول كلمات سيقرؤونها، فلتكن منكم'],
    'lx.check_note': ['Once you order, we write, illustrate and print the full book, so please check the names, the photo and your message now. Need a change after ordering? Contact us quickly and we will update it if production has not started.', 'بعد الطلب نكتب الكتاب كاملاً ونرسمه ونطبعه، لذا راجعوا الأسماء والصورة ورسالتكم الآن، وإذا احتجتم إلى تعديل بعد الطلب فتواصلوا معنا سريعاً وسنعدّله إن لم يبدأ الإنتاج'],
    'lx.nx2': ['We write, illustrate and print: our team turns your memories of {name} into a new story and prints the hardcover.', 'نكتب ونرسم ونطبع: يحوّل فريقنا ذكرياتكم مع {name} إلى قصة جديدة ويطبعها بغلاف مقوّى'],
    'lx.st_child': ['Them', 'الشخص'],
    'lx.tr_private': ['Your photos stay private', 'صوركم تبقى خاصة'],
    'lx.od_n2': ['Our team writes and illustrates your story and prints the hardcover. Need a change? Contact us quickly, before production starts.', 'يكتب فريقنا قصتكم ويرسمها ويطبع الكتاب بغلاف مقوّى، وإن احتجتم إلى تعديل فتواصلوا معنا سريعاً قبل بدء الإنتاج'],
    'pg.wz_details_t': ['Who is this book about?', 'عمّن هذا الكتاب؟'],
    'pg.wz_details_s': ['Just a name to begin with. You can add everyone else in a moment.', 'نبدأ بالاسم، ويمكنكم إضافة الباقين بعد قليل'],
    'pg.wz_photo_s': ['A clear photo of their face, so they recognise themselves in the book.', 'صورة واضحة للوجه ليعرفوا أنفسهم في الكتاب'],
    'pg.wz_review_s': ['Add your words for the first page, then check the details.', 'أضيفوا كلماتكم للصفحة الأولى ثم راجعوا التفاصيل'],
    'ux.ph_sub': ['One clear photo of their face. An old favourite is fine, if it’s sharp.', 'صورة واحدة واضحة للوجه، ويمكن أن تكون صورة قديمة تحبونها إذا كانت واضحة'],
    'ux.rv_starring': ['A story about {name}', 'قصة عن {name}'],
    'cs.wz_t': ['Tell us your story', 'احكوا لنا قصتكم'],
    'cs.wz_s': ['Messy is fine. We do the writing.', 'اكتبوها كما هي ونحن نتولى الصياغة'],
    'cs.brief_t': ['The memories (optional)', 'الذكريات (اختياري)'],
    'cs.brief_d': ['Moments, places, inside jokes, the way they say your name. Not sure yet? Leave it empty and we will contact you on WhatsApp or email.', 'لحظات وأماكن ونكات خاصة بكم، وطريقتهم في مناداتكم، لم تقرروا بعد؟ اتركوها فارغة وسنتواصل معكم عبر واتساب أو البريد الإلكتروني'],
    'cs.brief_ph': ['e.g. We met in a tiny café in Deira. He ordered for me and got it wrong. Ten years later he still orders it, on purpose.', 'مثلاً: التقينا في مقهى صغير في ديرة، طلب لي القهوة وأخطأ، وبعد عشر سنوات ما زال يطلبها كما هي عمداً'],
    'cs.chars_t': ['Who else is in the story? (optional)', 'من أيضاً في القصة؟ (اختياري)'],
    'cs.chars_d': ['Add yourself, your family, friends, even the cat. A photo is optional, without one we illustrate them for you.', 'أضيفوا أنفسكم أو العائلة أو الأصدقاء أو حتى القطة، الصورة اختيارية ومن دونها نرسم الشخصية لكم'],
    'cs.add': ['Add someone', 'أضيفوا شخصاً'],
    'cs.name_ph': ['Name (e.g. Omar)', 'الاسم (مثلاً: عمر)'],
    'cs.rel_ph': ['Who are they? (e.g. me, her sister, our cat)', 'من يكون؟ (مثلاً: أنا، أختها، قطتنا)'],
    'cs.row_none': ['No one added', 'لم يُضف أحد'],
    'cs.st_real_d': ['Illustrated to look true to life, so they recognise themselves.', 'رسومات قريبة من الحقيقة ليعرفوا أنفسهم فيها'],
    'cs.st_toon_d': ['Everyone in the story becomes a warm 3D cartoon character. Photos are only used to capture their likeness.', 'يتحوّل كل من في القصة إلى شخصية كرتونية ثلاثية الأبعاد، ونستخدم الصور فقط لالتقاط الملامح'],
    'cs.msg_req': ['Your words on the first page are required.', 'كلماتكم في الصفحة الأولى مطلوبة'],
    'cs.row_note': ['Your first-page words', 'كلماتكم في الصفحة الأولى']
  };
  var T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  Object.keys(O).forEach(function (k) { var p = k.split('.'); T[p[0]] = T[p[0]] || {}; T[p[0]][p[1]] = { en: O[k][0], ar: O[k][1] }; });

  /* "Inspire me" and the example in the message box, for adults. No names of parents, no "little hero". */
  var BL = window.HikayaBookLangs;
  var IDEAS = {
    en: ['For {name}. I would choose you again, every ordinary day of it.', '{name}, we have told this story out loud for years. It was time to write it down.', 'For {name}, who remembers it differently. This is my version, with love.'],
    ar: ['إلى {name}، لو عاد بي الزمن لاخترت الطريق نفسه معك', '{name}، حكينا هذه القصة لسنوات، وحان الوقت أن نكتبها', 'إلى {name}، هذه حكايتنا كما أتذكرها، مع كل الحب'],
    de: ['Für {name}. Ich würde dich wieder wählen, an jedem ganz normalen Tag.', '{name}, wir erzählen diese Geschichte seit Jahren. Es war Zeit, sie aufzuschreiben.'],
    fr: ['Pour {name}. Je te choisirais encore, chaque jour ordinaire.', '{name}, nous racontons cette histoire depuis des années. Il était temps de l’écrire.'],
    zh: ['致{name}：如果重来一次，我还是会选择你。', '{name}，这个故事我们讲了很多年，是时候把它写下来了。'],
    ru: ['{name}, я бы снова прожил этот путь вместе с тобой.', '{name}, мы рассказываем эту историю много лет. Пришло время её записать.']
  };
  IDEAS.ru[0] = '{name}, спасибо за каждый наш обычный день.'; // no gendered verb
  if (BL) {
    BL.ideas = function (c) { return IDEAS[BL.norm(c)]; };
    BL.hero = function (c) { return { en: 'you', ar: 'من نحب', de: 'dich', fr: 'toi', zh: '你', ru: 'Любимый человек' }[BL.norm(c)]; };
    BL.placeholder = function (c, name) { return (d.lang === 'ar' ? 'مثال: ' : 'e.g. ') + BL.ideas(c)[0].replace('{name}', name || (BL.norm(c) === 'ar' ? 'ليلى' : BL.norm(c) === 'zh' ? '莉拉' : BL.norm(c) === 'ru' ? 'Лейла' : 'Layla')); };
  }

  /* Three ways to start writing, under the memories box. */
  var START = [['The first time I saw you, ', 'أول مرة رأيتك فيها، '], ['The story we always tell is ', 'القصة التي نرويها دائماً هي '], ['What I never told you is ', 'ما لم أقله لك يوماً هو ']];
  function starters() {
    var ta = document.getElementById('cs-brief'), old = document.getElementById('am-start'); if (!ta) return;
    var i = d.lang === 'ar' ? 1 : 0, box = old || document.createElement('div');
    box.id = 'am-start'; box.className = 'am-start';
    box.innerHTML = '<p>' + ['Stuck? Start from one of these', 'لا تعرفون من أين تبدؤون؟ اختاروا بداية'][i] + '</p>';
    START.forEach(function (s) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s[i].trim().replace(/[,،]$/, '') + '…';
      b.addEventListener('click', function () { ta.value = ((ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n' : '') + s[i]).slice(0, 2000); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); });
      box.appendChild(b);
    });
    if (!old) document.getElementById('cs-brief-count').after(box);
  }
  function ready() { starters(); if (window.hikayaApplyTranslations) window.hikayaApplyTranslations(); d.classList.remove('adult-wait'); }
  if (document.readyState === 'complete') ready(); else document.addEventListener('DOMContentLoaded', ready);
  document.addEventListener('hikaya:langchange', starters);
})();
