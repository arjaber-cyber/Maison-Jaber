/* Hikaya — homepage (2026 redesign) translations.
   Loaded after i18n.js; merges a `home6` namespace into HIKAYA_TRANSLATIONS.
   EN + AR only for the GCC launch (DE falls back to EN automatically). */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.home6 = {
    skip: { en: 'Skip to content', ar: 'انتقل إلى المحتوى' },

    // Utility bar ({country} and {fee} are filled in by home6.js)
    del_uae: { en: 'Free delivery across the UAE', ar: 'توصيل مجاني لجميع أنحاء الإمارات' },
    del_uae_short: { en: 'Free UAE delivery', ar: 'توصيل مجاني بالإمارات' },
    del_gcc: { en: 'Delivery to {country}: {fee}', ar: 'التوصيل إلى {country}: {fee}' },

    nav_stories: { en: 'Stories', ar: 'القصص' },
    nav_ages: { en: 'Age Groups', ar: 'الفئات العمرية' },
    nav_world: { en: 'Our World', ar: 'عالمنا' },
    nav_gifts: { en: 'Gifts', ar: 'الهدايا' },
    nav_cover: { en: 'Free cover preview', ar: 'معاينة الغلاف مجانًا' },
    cp_try: { en: 'Not sure yet? Try their cover free', ar: 'لست متأكدًا بعد؟ جرّب غلاف طفلك مجانًا' },
    cp_learn: { en: 'How the free cover preview works', ar: 'كيف تعمل معاينة الغلاف المجانية' },
    nav_guides: { en: 'Gift guides', ar: 'أدلة الهدايا' },
    foot_deliver: { en: 'We deliver to', ar: 'نوصل إلى' },
    nav_home: { en: 'Home', ar: 'الرئيسية' },
    nav_about: { en: 'Our Story', ar: 'قصتنا' },
    nav_faq: { en: 'FAQs', ar: 'الأسئلة الشائعة' },
    nav_account: { en: 'Account', ar: 'حسابي' },

    cta_create: { en: 'Create Their Story', ar: 'أنشئ قصتهم' },
    cta_explore: { en: 'Explore Stories', ar: 'تصفّح القصص' },

    // Hero
    hero_h1: { en: 'Their name.<br>Their story.<br>A memory they\'ll keep.', ar: 'اسمهم<br>قصتهم<br>ذكرى تبقى معهم' },
    hero_sub: { en: 'Personalised hardcover storybooks with your child at the heart of the adventure. You choose the story, we make it theirs, then print it, gift-box it and deliver it.', ar: 'كتب قصص بغلاف فاخر يكون طفلك فيها بطل المغامرة، أنت تختار القصة، ونحن نجعلها له، ثم نطبعها ونغلّفها في علبة هدية ونوصلها إليك' },
    hero_alt: { en: 'A child reading an example personalised Hikaya hardcover with her name on the cover', ar: 'طفلة تقرأ نموذجًا لكتاب حكاية مخصّص واسمها على الغلاف' },
    hero_note: { en: 'Example book for illustration', ar: 'كتاب توضيحي للعرض فقط' },
    fact_hardcover: { en: 'Premium hardcover', ar: 'غلاف مقوّى فاخر' },
    fact_child: { en: 'Your child as the hero', ar: 'طفلك هو البطل' },
    fact_box: { en: 'Gift box included', ar: 'علبة الهدية مشمولة' },
    price_from: { en: 'Each book', ar: 'سعر الكتاب' },
    inset_t: { en: 'Arrives ready to give', ar: 'يصل جاهزًا للإهداء' },
    inset_s: { en: 'Every book comes in our signature Hikaya gift box.', ar: 'كل كتاب يصل في علبة هدايا حكاية المميزة' },

    // Journey
    how_title: { en: 'How their story comes to life', ar: 'كيف تولد قصتهم' },
    how_sub: { en: 'Choose an adventure, tell us about your child, and we create a story made especially for them.', ar: 'اختر مغامرة، وأخبرنا عن طفلك، ونصنع قصة خاصة به وحده' },
    s1_t: { en: 'Choose their story', ar: 'اختر قصتهم' },
    s1_d: { en: 'Explore our collection and pick the adventure, theme or moment that feels right for your child.', ar: 'تصفّح مجموعتنا واختر المغامرة أو الموضوع أو اللحظة الأنسب لطفلك' },
    s2_t: { en: 'Make it theirs', ar: 'اجعلها لهم' },
    s2_d: { en: 'Add your child\'s name, age and a photo, so we can place them inside the story.', ar: 'أضف اسم طفلك وعمره وصورته، لنضعه داخل القصة' },
    f_name: { en: 'Child\'s first name', ar: 'اسم الطفل' },
    f_name_sample: { en: 'Adam', ar: 'آدم' },
    f_age: { en: 'Age', ar: 'العمر' },
    f_photo: { en: 'Photo', ar: 'الصورة' },
    f_photo_ok: { en: 'Photo added', ar: 'تمت إضافة الصورة' },
    f_photo_del: { en: 'Deleted 15 days after delivery', ar: 'تُحذف بعد 15 يومًا من التوصيل' },
    f_next: { en: 'Next', ar: 'التالي' },
    chip_age: { en: 'Age 5', ar: 'العمر 5' },
    chip_photo: { en: 'Photo', ar: 'الصورة' },
    s3_t: { en: 'We create their story', ar: 'نصنع قصتهم' },
    s3_d: { en: 'We bring the story together with your child at the centre of the adventure.', ar: 'نجمع القصة ويكون طفلك في قلب المغامرة' },
    s4_t: { en: 'We print, pack and deliver', ar: 'نطبع ونغلّف ونوصل' },
    s4_d: { en: 'Their story is printed as a hardcover book, packed in our signature gift box and delivered ready for their moment.', ar: 'تُطبع قصتهم في كتاب بغلاف مقوّى، وتُغلّف في علبة الهدايا المميزة، وتصل جاهزة للحظتهم الخاصة' },
    s4_alt: { en: 'An open Hikaya gift box with cream tissue and a gold star seal', ar: 'علبة هدايا حكاية مفتوحة مع ورق ناعم وختم نجمة ذهبية' },
    privacy: { en: 'Your child\'s photo is only used to create their book, and is deleted 15 days after delivery.', ar: 'تُستخدم صورة طفلك لصنع كتابه فقط، وتُحذف بعد 15 يومًا من التوصيل' },

    // Shelves
    new_title: { en: 'Their next adventure', ar: 'مغامرتهم القادمة' },
    new_sub: { en: 'Fresh stories for little personalities, big feelings and everyday adventures.', ar: 'قصص جديدة لشخصيات صغيرة ومشاعر كبيرة ومغامرات كل يوم' },
    ages_label: { en: 'Stories for ages', ar: 'قصص للأعمار' },
    view_all: { en: 'View all stories', ar: 'كل القصص' },
    best_title: { en: 'Best sellers', ar: 'الأكثر طلبًا' },
    best_sub: { en: 'Stories families keep coming back to.', ar: 'قصص تعود إليها العائلات مرة بعد مرة' },
    ages: { en: 'Ages', ar: 'الأعمار' },
    sample_cover: { en: 'Sample cover', ar: 'غلاف تجريبي' },
    name_slot: { en: 'Name', ar: 'الاسم' },

    // Themes (story "moments")
    th_confidence: { en: 'Confidence', ar: 'الثقة' },
    th_new: { en: 'New things', ar: 'تجارب جديدة' },
    th_adventure: { en: 'Adventure', ar: 'مغامرة' },
    th_bedtime: { en: 'Bedtime', ar: 'وقت النوم' },
    th_kindness: { en: 'Kindness', ar: 'اللطف' },
    th_courage: { en: 'Courage', ar: 'الشجاعة' },
    th_change: { en: 'Change', ar: 'التغيير' },
    th_honesty: { en: 'Honesty', ar: 'الصدق' },
    th_friendship: { en: 'Friendship', ar: 'الصداقة' },
    th_screen: { en: 'Screen time', ar: 'وقت الشاشة' },
    th_family: { en: 'Family', ar: 'العائلة' },
    th_responsibility: { en: 'Responsibility', ar: 'المسؤولية' },
    th_growing: { en: 'Growing up', ar: 'النمو' },

    // Packaging
    pkg_title: { en: 'Every story arrives ready to feel special', ar: 'كل قصة تصل وكأنها هدية' },
    pkg_sub: { en: 'Every Hikaya book comes in our signature gift packaging, because opening their story should feel as special as reading it.', ar: 'كل كتاب من حكاية يصل في تغليف الهدايا المميز، لأن فتح قصتهم يجب أن يكون مميزًا كقراءتها' },
    pkg_1: { en: 'Their personalised hardcover', ar: 'كتابهم المخصّص بغلاف مقوّى' },
    pkg_2: { en: 'Rigid cream keepsake box', ar: 'علبة تذكارية متينة بلون كريمي' },
    pkg_3: { en: 'Caramel satin ribbon', ar: 'شريط ساتان بلون الكراميل' },
    pkg_4: { en: 'Tissue sealed with our gold star', ar: 'ورق ناعم مختوم بنجمتنا الذهبية' },
    pkg_5: { en: 'Included with every order, at no extra cost', ar: 'مشمول مع كل طلب دون أي تكلفة إضافية' },
    pkg_direct: { en: 'Giving it to someone else? We can deliver it straight to them, gift-boxed.', ar: 'تهديه لشخص آخر؟ يمكننا توصيله إليه مباشرة في علبة الهدية' },
    pkg_alt: { en: 'The Hikaya gift box opened, showing cream tissue sealed with a gold star, beside the ribbon-tied closed box', ar: 'علبة حكاية مفتوحة مع ورق ناعم مختوم بنجمة ذهبية بجانب العلبة المغلقة بالشريط' },
    pkg2_alt: { en: 'Close-up of a Hikaya card beside the ribbon-tied box', ar: 'بطاقة حكاية بجانب العلبة المربوطة بالشريط' },
    pkg3_alt: { en: 'Hikaya packaging with tissue and gold star seal', ar: 'تغليف حكاية مع الورق الناعم وختم النجمة الذهبية' },

    // Reviews (PLACEHOLDERS — replace before launch)
    rev_title: { en: 'Loved by little readers, and their parents', ar: 'يحبها القرّاء الصغار، وأهاليهم أيضًا' },
    rev_hand: { en: 'Made just for them ♡', ar: 'صُنعت لهم وحدهم ♡' },
    rev_alt: { en: 'Hikaya storybooks stacked beside a soft toy and a note card', ar: 'كتب حكاية بجانب دمية ناعمة وبطاقة' },
    r1: { en: 'She asked for “her book” every night for a week, and kept pointing at her own name.', ar: 'طلبت «كتابها» كل ليلة لأسبوع كامل، وكانت تشير إلى اسمها كل مرة' },
    r1_who: { en: 'Layla\'s mum, Dubai', ar: 'والدة ليلى، دبي' },
    r2: { en: 'The box alone made his birthday. The book itself is properly made. It will last.', ar: 'العلبة وحدها صنعت عيد ميلاده، والكتاب نفسه متقن الصنع وسيدوم طويلًا' },
    r2_who: { en: 'Omar\'s dad, Abu Dhabi', ar: 'والد عمر، أبوظبي' },
    r3: { en: 'We sent it straight to my niece in Riyadh. She recognised herself before she could read the title.', ar: 'أرسلناه مباشرة إلى ابنة أختي في الرياض، تعرّفت على نفسها قبل أن تقرأ العنوان' },
    r3_who: { en: 'Noor, Sharjah', ar: 'نور، الشارقة' },

    // Our story
    why_t1: { en: 'More than a book.', ar: 'أكثر من كتاب' },
    why_t2: { en: 'A story they can see themselves in.', ar: 'قصة يرون أنفسهم فيها' },
    why_p: { en: 'Children connect differently when they recognise themselves inside a story. Hikaya puts your child on the page, so they can see themselves as', ar: 'يتفاعل الأطفال بشكل مختلف عندما يرون أنفسهم داخل القصة، حكاية تضع طفلك على الصفحة ليرى نفسه' },
    tr_brave: { en: 'brave', ar: 'شجاعًا' },
    tr_capable: { en: 'capable', ar: 'قادرًا' },
    tr_curious: { en: 'curious', ar: 'فضوليًا' },
    tr_kind: { en: 'kind', ar: 'لطيفًا' },
    tr_confident: { en: 'confident', ar: 'واثقًا' },
    tr_imaginative: { en: 'imaginative', ar: 'مبدعًا' },
    why_themes: { en: 'Our stories cover real childhood moments: courage, big emotions, screen time, responsibility, family, friendship, change, growing up and imagination.', ar: 'تتناول قصصنا لحظات حقيقية من الطفولة: الشجاعة، والمشاعر الكبيرة، ووقت الشاشة، والمسؤولية، والعائلة، والصداقة، والتغيير، والنمو، والخيال' },
    why_cta: { en: 'Our story', ar: 'قصتنا' },
    why_alt: { en: 'A shelf of Hikaya storybooks with an open book on the desk', ar: 'رف من كتب حكاية مع كتاب مفتوح على المكتب' },

    // Final CTA
    final_title: { en: 'Every child has a story. Let\'s make theirs.', ar: 'لكل طفل قصة، لنصنع قصته' },
    final_sub: { en: 'Pick a story, add their name, age and photo. We\'ll take it from there.', ar: 'اختر قصة، وأضف الاسم والعمر والصورة، والباقي علينا' },
    final_hand: { en: 'Their story starts here.', ar: 'قصتهم تبدأ من هنا' },
    final_alt: { en: 'A Hikaya book and card on a warm desk', ar: 'كتاب وبطاقة من حكاية على مكتب دافئ' },

    // Footer
    foot_about: { en: 'Personalised hardcover storybooks, made for one child at a time and delivered gift-boxed across the UAE and GCC.', ar: 'كتب قصص مخصّصة بغلاف مقوّى، تُصنع لكل طفل على حدة وتصل في علبة هدية إلى الإمارات ودول الخليج' },
    foot_explore: { en: 'Explore', ar: 'استكشف' },
    foot_help: { en: 'Help', ar: 'المساعدة' },
    foot_track: { en: 'Track your order', ar: 'تتبّع طلبك' },
    foot_contact: { en: 'Contact us', ar: 'تواصل معنا' },
    foot_refund: { en: 'Returns and refunds', ar: 'الإرجاع والاسترداد' },
    foot_account: { en: 'Your account', ar: 'حسابك' },
    foot_signin: { en: 'Sign in', ar: 'تسجيل الدخول' },
    foot_cart: { en: 'Cart', ar: 'السلة' },
    foot_privacy: { en: 'Privacy', ar: 'الخصوصية' },
    foot_terms: { en: 'Terms', ar: 'الشروط' },
    foot_cookies: { en: 'Cookie settings', ar: 'إعدادات ملفات تعريف الارتباط' },
    foot_copy: { en: '© 2027 Maison Jaber. All rights reserved.', ar: '© 2027 ميزون جابر، جميع الحقوق محفوظة' },
  };

  // --- v2 (matches approved mockup) ---
  T.cmp = {
    t: { en: 'Two ways to make their book', ar: 'طريقتان لصنع كتابهم' },
    d1: { en: 'Same hardcover, same gift box. For', ar: 'الغلاف المقوّى نفسه وعلبة الهدية نفسها، ومقابل' },
    d2: { en: 'more, the story itself is written only for them', ar: 'إضافية تُكتب القصة نفسها لطفلك وحده' },
    a_t: { en: 'A story from our collection', ar: 'قصة من مجموعتنا' },
    a1: { en: 'You pick one of our ready stories, for ages 2 to 8', ar: 'تختار إحدى قصصنا الجاهزة، للأعمار من 2 إلى 8 سنوات' },
    a2: { en: 'Your child’s name and face on every page', ar: 'اسم طفلك وملامحه في كل صفحة' },
    a3: { en: 'Your own message on the first page', ar: 'رسالتك الخاصة في الصفحة الأولى' },
    a_b: { en: 'Choose their story', ar: 'اختر قصته' },
    b_t: { en: 'Completely Customised Story', ar: 'القصة المخصّصة بالكامل' },
    b1: { en: 'A new story written from your idea, for any age', ar: 'قصة جديدة نكتبها من فكرتك، لأي عمر' },
    b2: { en: 'Add family, friends or pets', ar: 'أضف العائلة أو الأصدقاء أو الحيوانات الأليفة' },
    b3: { en: 'Choose a real look or 3D cartoon', ar: 'اختر الشكل الواقعي أو الكرتوني ثلاثي الأبعاد' },
    b_b: { en: 'Start from your idea', ar: 'ابدأ من فكرتك' },
  };
  T.home6.hero_sub = { en: "Personalised children’s storybooks starring your child. Hardcover, gift-boxed and delivered across the UAE & GCC.", ar: "قصص أطفال مخصّصة بطلها طفلك، بغلاف مقوّى في علبة هدية، مع التوصيل في الإمارات والخليج" };
  T.home6.hero_hand = { en: "Little stories. Big memories.", ar: "قصص صغيرة، ذكريات كبيرة" };
  T.home6.how_title = { en: "From a story to their story.", ar: "من قصة… إلى قصتهم" };
  T.home6.s1_alt = { en: "Hikaya storybooks on a shelf, ready to choose from", ar: "كتب حكاية على الرف جاهزة للاختيار" };
  T.home6.s4_t = { en: "Printed, packed and delivered", ar: "نطبع ونغلّف ونوصل" };
  T.home6.s4_d = { en: "Printed as a hardcover book, packed in our signature gift box and delivered ready for their moment.", ar: "تُطبع في كتاب بغلاف مقوّى، وتُغلّف في علبة الهدايا المميزة، وتصل جاهزة للحظتهم" };
  T.home6.f_title = { en: "Tell us about your child", ar: "أخبرنا عن طفلك" };
  T.home6.new_title = { en: "Their Next Adventure", ar: "مغامرتهم القادمة" };
  T.home6.view_all = { en: "View all", ar: "عرض الكل" };
  T.home6.best_title = { en: "Best Sellers", ar: "الأكثر طلبًا" };
  T.home6.pkg_title = { en: "Beautiful from story to doorstep.", ar: "جميلة من القصة حتى باب البيت" };
  T.home6.pkg_sub = { en: "Every Hikaya book comes beautifully presented in our signature gift packaging.", ar: "كل كتاب من حكاية يصل بتغليف الهدايا المميز الخاص بنا" };
  T.home6.pkg_direct = { en: "Giving it to someone else? We can deliver it straight to them.", ar: "تهديه لشخص آخر؟ يمكننا توصيله إليه مباشرة" };
  T.home6.pkg_alt = { en: "The Hikaya gift box tied with a caramel satin ribbon and a Hikaya tag", ar: "علبة هدايا حكاية مربوطة بشريط ساتان وبطاقة حكاية" };
  T.home6.rev_title = { en: "Real stories. Real reactions.", ar: "قصص حقيقية، ردود فعل حقيقية" };
  T.home6.r1_who = { en: "Amira's mum", ar: "والدة أميرة" };
  T.home6.r1_city = { en: "Dubai", ar: "دبي" };
  T.home6.r2_who = { en: "Omar's dad", ar: "والد عمر" };
  T.home6.r2_city = { en: "Abu Dhabi", ar: "أبوظبي" };
  T.home6.r3_who = { en: "Lela's mum", ar: "والدة ليلى" };
  T.home6.r3_city = { en: "Sharjah", ar: "الشارقة" };
  T.home6.why_more = { en: "More", ar: "أكثر" };
  T.home6.why_t1 = { en: "than a book.", ar: "من كتاب" };
  T.home6.why_p = { en: "Every Hikaya story helps children see themselves as brave, kind, curious and capable, through real moments like big feelings, screen time, family, friendship and growing up.", ar: "كل قصة من حكاية تساعد الأطفال على رؤية أنفسهم شجعانًا ولطفاء وفضوليين وقادرين، من خلال لحظات حقيقية مثل المشاعر الكبيرة ووقت الشاشة والعائلة والصداقة والنمو" };
  T.home6.why_cta = { en: "Our Story", ar: "قصتنا" };
  T.home6.why_alt = { en: "A child in bed reading her Hikaya book, with the gift box beside her", ar: "طفلة في سريرها تقرأ كتاب حكاية وبجانبها علبة الهدية" };
  T.home6.final_title = { en: "Every child has a story.<br>Let's make theirs unforgettable.", ar: "لكل طفل قصة<br>لنجعل قصته لا تُنسى" };
  T.home6.final_alt = { en: "A child sitting outdoors with her soft toy, looking out over a glowing city", ar: "طفلة تجلس في الخارج مع دميتها وتنظر إلى مدينة مضيئة" };
  T.home6.foot_story = { en: "Hikaya", ar: "حكاية" };
  T.home6.foot_how = { en: "How it works", ar: "كيف تعمل" };
  T.home6.foot_search = { en: "Search", ar: "البحث" };
  T.home6.foot_custom = { en: "Completely customised story", ar: "القصة المخصّصة بالكامل" };
  T.home6.foot_adults = { en: "Storybooks for adults", ar: "قصص تُهدى لمن تحبون" };

  T.home6.s3_alt = { en: "A personalised Hikaya hardcover with the child's name and portrait on the cover", ar: 'كتاب حكاية مخصّص يحمل اسم الطفل وصورته على الغلاف' };

  // Country names for the region switcher / delivery bar
  T.home6_regions = {
    UAE: { en: 'UAE', ar: 'الإمارات' },
    Saudi: { en: 'Saudi Arabia', ar: 'السعودية' },
    Qatar: { en: 'Qatar', ar: 'قطر' },
    Kuwait: { en: 'Kuwait', ar: 'الكويت' },
    Bahrain: { en: 'Bahrain', ar: 'البحرين' },
    Oman: { en: 'Oman', ar: 'عُمان' },
  };
})();

/* Oct 2026: photo→illustration reveal, shop by occasion, WhatsApp help (no full stops in Arabic copy). */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.rvl = {
    kicker: { en: 'The Hikaya moment', ar: 'لحظة حكاية' },
    title: { en: 'One photo. Their very own storybook.', ar: 'صورة واحدة، وقصة خاصة بهم' },
    sub: { en: 'Share one clear photo and we illustrate your child as the hero, recognisably them, on every page of their book.', ar: 'شارك صورة واضحة واحدة، وسنرسم طفلك بطلًا للقصة، يشبهه تمامًا، في كل صفحة من كتابه' },
    hint: { en: 'Drag to reveal', ar: 'اسحب لترى التحوّل' },
    photo: { en: 'Your photo', ar: 'صورتك' },
    book: { en: 'In their book', ar: 'في كتابه' },
    slider: { en: 'Compare the photo with the illustrated page', ar: 'قارن الصورة بالرسم في الكتاب' },
    p1: { en: 'Name, age and one photo, that’s all we need', ar: 'الاسم والعمر وصورة واحدة، هذا كل ما نحتاجه' },
    p2: { en: 'Your child’s photo stays private', ar: 'صورة طفلك تبقى خاصة' },
    p3: { en: 'Printed as a keepsake hardcover', ar: 'يُطبع كتابًا فاخرًا بغلاف مقوّى يدوم للذكرى' },
    alt_photo: { en: 'A photo of a smiling girl with curly hair', ar: 'صورة لطفلة مبتسمة بشعر مجعّد' },
    alt_book: { en: 'The same girl illustrated on the cover of her Hikaya book', ar: 'الطفلة نفسها مرسومة على غلاف كتابها من حكاية' },
    note: { en: 'Example shown with a sample photo', ar: 'المثال المعروض بصورة توضيحية' },
  };
  T.occ = {
    title: { en: 'Find the perfect gift', ar: 'اختر الهدية المناسبة' },
    sub: { en: 'A story made for one child, for the moments you want them to remember.', ar: 'قصة مصنوعة لطفل واحد، للحظات التي تريده أن يتذكرها' },
    shop: { en: 'Shop by occasion', ar: 'تسوّق حسب المناسبة' },
    birthday: { en: 'Birthday', ar: 'عيد الميلاد' },
    birthday_d: { en: 'A gift with their name on every page', ar: 'هدية تحمل اسمه في كل صفحة' },
    eid: { en: 'Eid & Ramadan', ar: 'العيد ورمضان' },
    eid_d: { en: 'An Eidiya they’ll keep for years', ar: 'عيدية تبقى معهم سنوات' },
    christmas: { en: 'Christmas', ar: 'الكريسماس' },
    christmas_d: { en: 'The story they’ll ask for every night', ar: 'القصة التي سيطلبونها كل ليلة' },
    newbaby: { en: 'New baby', ar: 'مولود جديد' },
    newbaby_d: { en: 'For big brothers and big sisters', ar: 'للأخ الأكبر والأخت الكبرى' },
    school: { en: 'First day of school', ar: 'أول يوم في المدرسة' },
    school_d: { en: 'Courage for new beginnings', ar: 'شجاعة للبدايات الجديدة' },
    justbecause: { en: 'Just because', ar: 'بلا مناسبة' },
    justbecause_d: { en: 'Because every child deserves their story', ar: 'لأن كل طفل يستحق قصته' },
    banner: { en: 'Gifts for {occasion}', ar: 'هدايا {occasion}' },
    banner_d: { en: 'Every story arrives gift-boxed, and we can deliver straight to the child. Add a gift message at checkout.', ar: 'تصل كل قصة في علبة هدية، ويمكننا توصيلها مباشرة إلى الطفل، وأضف رسالة الإهداء عند الدفع' },
    all: { en: 'See all occasions', ar: 'كل المناسبات' },
    clear: { en: 'Show all stories', ar: 'عرض كل القصص' },
    f_all: { en: 'All occasions', ar: 'كل المناسبات' },
    f_label: { en: 'Occasion', ar: 'المناسبة' },
  };
  T.wa = {
    btn: { en: 'Chat on WhatsApp', ar: 'تواصل عبر واتساب' },
    short: { en: 'Need help?', ar: 'تحتاج مساعدة؟' },
    msg: { en: 'Hi Hikaya, I have a question', ar: 'مرحبًا حكاية، لدي سؤال' },
    msg_page: { en: 'Hi Hikaya, I have a question about {page}', ar: 'مرحبًا حكاية، لدي سؤال عن {page}' },
    label: { en: 'WhatsApp', ar: 'واتساب' },
    hours: { en: 'A real person replies, usually within a few hours', ar: 'يرد عليك شخص حقيقي، عادةً خلال ساعات قليلة' },
  };

  // --- Homepage hero, mobile conversion update (Nov 2026) ---
  // Headline lines are spans so phones can set "Their name. Their story." on one line (spans stay block lines on larger screens).
  T.home6.hero_h1 = { en: '<span class="hx-l hx-l1">Their name.</span> <span class="hx-l hx-l2">Their story.</span> <span class="hx-l hx-l3">A memory they\'ll keep.</span>', ar: '<span class="hx-l hx-l1">اسمهم</span> <span class="hx-l hx-l2">قصتهم</span> <span class="hx-l hx-l3">ذكرى تبقى معهم</span>' };
  T.home6.cta_cover_free = { en: 'Try Your Child’s Cover FREE', ar: 'جرّب غلاف طفلك مجانًا' };
  T.home6.cta_explore_ours = { en: 'Explore Our Stories', ar: 'اكتشف قصصنا' };
  T.home6.fact_luxbox = { en: 'Luxury gift box included', ar: 'علبة هدية فاخرة مشمولة' };
  T.home6.del_gcc_short = { en: 'Delivery to {country}: {fee}', ar: 'التوصيل إلى {country}: {fee}' };
  // Installment line under the price (UAE / AED only, where Tabby and Tamara are offered): "Or 4 payments of AED 42.25 with [Tabby] or [Tamara]"
  T.home6.bnpl_pre = { en: 'Or 4 payments of', ar: 'أو 4 دفعات بقيمة' };
  T.home6.bnpl_with = { en: 'with', ar: 'مع' };
  T.home6.bnpl_or = { en: 'or', ar: 'أو' };

  // --- Story page (11 Dec 2026): gift buyers without a photo yet ---
  T.sp2 = {
    gift_later: { en: 'Buying as a gift? You can add the child’s photo after ordering', ar: 'تشتريها هدية؟ يمكنك إضافة صورة الطفل بعد الطلب' },
  };

  // --- Inside a real book (11 Dec 2026, phone homepage under the hero): 4 sample pages, tap to look inside the whole book ---
  T.ins = {
    kicker: { en: 'Inside a real Hikaya book', ar: 'من داخل كتاب حكاية حقيقي' },
    title: { en: 'Your child, on every page', ar: 'طفلك في كل صفحة' },
    note: { en: 'Sample pages: your child takes the hero’s place, with their name in the story', ar: 'صفحات توضيحية: يأخذ طفلك مكان البطل واسمه في القصة' },
    open: { en: 'Look inside the whole book', ar: 'تصفّح الكتاب كاملًا' },
    alt: { en: 'Sample inside page from a Hikaya storybook', ar: 'صفحة توضيحية من داخل قصة حكاية' },
  };

  // --- Value-first homepage (Nov 2026): hero value lines + "Everything that arrives at your door" price card ---
  T.vx = {
    h1: { en: '<b>20 illustrated pages</b> in a keepsake hardcover, with your child as the hero', ar: '<b>20 صفحة مرسومة</b> بغلاف مقوّى يبقى ذكرى، وطفلك بطل كل صفحة' },
    h2: { en: '<b>Your own message</b> to them on the very first page', ar: '<b>رسالتك الخاصة</b> له في أول صفحة من القصة' },
    h3: { en: 'Arrives in our <b>luxury gift box</b>, wrapped and ready to give', ar: 'تصل في <b>علبة هدية فاخرة</b>، مغلّفة وجاهزة للإهداء' },
    protect: { en: 'How we protect your photo', ar: 'كيف نحمي صورة طفلك؟' },
    see_box: { en: 'See what’s inside the box', ar: 'شاهد ما في العلبة' },
    pay_from: { en: 'Pay in 4 from', ar: 'ادفع على 4 دفعات تبدأ من' },
    kicker: { en: 'Everything that arrives at your door', ar: 'كل ما يصل إلى بابك' },
    title: { en: 'Made for one child.<br>Wrapped like a treasure.', ar: 'صُنعت لطفل واحد<br>وغُلّفت ككنز' },
    img_alt: { en: 'An example Hikaya hardcover in the open gift box with star tissue, beside the ribbon-tied box lid and the Hikaya gift bag', ar: 'كتاب حكاية توضيحي داخل علبة الهدية المفتوحة بورق مزيّن بالنجوم، بجانب غطاء العلبة بالشريطة وحقيبة هدايا حكاية' },
    l1_t: { en: '20 carefully illustrated pages', ar: '20 صفحة مرسومة بعناية' },
    l1_d: { en: 'Your child is the hero on every single page', ar: 'طفلك هو البطل في كل صفحة' },
    l2_t: { en: 'Your own message to them', ar: 'رسالتك الخاصة له' },
    l2_d: { en: 'The story opens with your words on the first page, or we write it for you', ar: 'تبدأ القصة بكلماتك في الصفحة الأولى، أو نكتبها نحن لك' },
    l3_t: { en: 'Premium square hardcover', ar: 'غلاف مقوّى مربّع فاخر' },
    l3_d: { en: '21×21 cm, in Arabic, English, German, French, Mandarin Chinese or Russian, made to be read again and again', ar: 'بمقاس 21×21 سم، بالعربية أو الإنجليزية أو الألمانية أو الفرنسية أو الصينية (الماندرين) أو الروسية، ليُقرأ مرة بعد مرة' },
    l4_t: { en: 'Luxury Hikaya gift box', ar: 'علبة هدية حكاية الفاخرة' },
    l4_d: { en: 'Tissue-wrapped and sealed, ready to give', ar: 'مغلّفة بورق ناعم ومختومة، جاهزة للإهداء' },
    all_for: { en: 'A story from our collection, all of this for', ar: 'قصة من مجموعتنا، كل هذا مقابل' },
    incl: { en: 'Any story from our collection · gift-boxed & wrapped', ar: 'أي قصة من مجموعتنا · في علبة هدية مغلّفة' },
    cs_hero: { en: 'Written from scratch:', ar: 'تُكتب من البداية:' },
    cs_short: { en: 'Customised Story', ar: 'القصة المخصّصة' },
    /* 169 vs 199 (11 Dec 2026): 169 is any story from the collection; the Completely Customised Story is 199. */
    cs_line: { en: 'Want a story written just for your child?', ar: 'تريد قصة تُكتب لطفلك من البداية؟' },
    cs_name: { en: 'Completely Customised Story', ar: 'القصة المخصّصة بالكامل' },
    cs_d: { en: 'We write the script around your child, design every page, then print, gift-box and deliver it', ar: 'نكتب النص حول طفلك ونصمّم كل صفحة، ثم نطبعها ونغلّفها في علبة هدية ونوصلها' },
    cs_link: { en: 'See the Customised Story', ar: 'شاهد القصة المخصّصة' },
    sib: { en: 'Two little ones?', ar: 'عندك طفلان؟' },
    sib_link: { en: '2 books 10% off', ar: 'كتابان بخصم 10%' },
    sib_each: { en: '2 books: {amount} each', ar: 'كتابان: {amount} للكتاب' },
    help_q: { en: 'Questions before you order?', ar: 'عندك سؤال قبل الطلب؟' },
    help_wa: { en: 'We reply on WhatsApp within a few hours', ar: 'نرد عليك على واتساب خلال ساعات قليلة' },
    wa_msg: { en: 'Hi Hikaya, I have a question before I order', ar: 'مرحبًا حكاية، عندي سؤال قبل الطلب' },
    family: { en: '✦ A UAE-based family business, every book made with love', ar: '✦ مشروع عائلي من الإمارات، كل كتاب نصنعه بحب' },
    free: { en: 'FREE', ar: 'مجانًا' },
    cp_story_sub: { en: 'Upload one photo and see your child on this cover. No payment needed.', ar: 'ارفع صورة واحدة وشاهد طفلك على هذا الغلاف، بدون أي دفع' },
    or_cover: { en: 'or try their cover free first', ar: 'أو جرّب غلاف طفلك مجانًا أولًا' },
  };
  /* Dec 2026 design batch (checkout summary, story proof, photo + review steps, Christmas cut-off,
     sibling card, welcome back, homepage rating). Arabic without full stops, as everywhere else. */
  T.ux = {
    arrive_by: { en: 'Arrives by {date}', ar: 'يصل بحلول {date}' },
    co_upd_t: { en: 'Where should we send order updates?', ar: 'أين نرسل لك تحديثات الطلب؟' },
    co_or_signin: { en: 'or sign in to save your details for next time', ar: 'أو سجّل الدخول لحفظ بياناتك للمرة القادمة' },
    co_your_order: { en: 'Your order', ar: 'طلبك' },
    co_for: { en: 'For {name}', ar: 'لـ{name}' },
    co_box: { en: 'Gift box included', ar: 'علبة الهدية مشمولة' },
    co_more: { en: '+ {n} more', ar: '+ {n} أخرى' },
    co_total: { en: 'Total', ar: 'المجموع' },
    co_delivery: { en: 'Delivery', ar: 'التوصيل' },
    co_free: { en: 'Free', ar: 'مجانًا' },
    co_xmas: { en: 'in time for Christmas', ar: 'قبل الكريسماس' },
    co_ny: { en: 'in time for New Year', ar: 'قبل رأس السنة' },
    xm_bar: { en: 'Christmas delivery to {country}: order by {date}', ar: 'ليصل قبل الكريسماس إلى {country}: اطلب حتى {date}' },
    xm_bar_short: { en: 'For Christmas: order by {date}', ar: 'للكريسماس: اطلب حتى {date}' },
    ny_bar: { en: 'Still in time for New Year: order by {date}', ar: 'ما زال هناك وقت لرأس السنة: اطلب حتى {date}' },
    ny_bar_short: { en: 'For New Year: order by {date}', ar: 'لرأس السنة: اطلب حتى {date}' },
    xm_t: { en: 'Under the tree by Christmas', ar: 'يصل قبل الكريسماس ليكون تحت الشجرة' },
    ny_t: { en: 'Still in time for New Year', ar: 'ما زال هناك وقت لرأس السنة' },
    left_n: { en: 'Order by {date} · {n} days left', ar: 'اطلب حتى {date} · باقي {n} أيام' },
    left_1: { en: 'Order by {date} · 1 day left', ar: 'اطلب حتى {date} · باقي يوم واحد' },
    left_0: { en: 'Last day to order: today', ar: 'آخر يوم للطلب: اليوم' },
    sp_try_t: { en: 'Your child here, not {name}', ar: 'طفلك هنا بدلًا من {name}' },
    co_book1: { en: '1 book', ar: 'كتاب واحد' },
    co_book2: { en: '2 books', ar: 'كتابان' },
    co_books: { en: '{n} books', ar: '{n} كتب' },
    also_like: { en: 'You might also like', ar: 'قد يعجبكم أيضًا' },
    sp_try_t0: { en: 'Your child on this cover', ar: 'طفلك على هذا الغلاف' },
    sp_try_d: { en: 'See them on this cover, free, in about a minute', ar: 'شاهده على هذا الغلاف مجانًا خلال دقيقة تقريبًا' },
    sp_try_btn: { en: 'Try free', ar: 'جرّب مجانًا' },
    sp_rating: { en: '· {n} reviews from Hikaya families', ar: '· {n} تقييمات من عائلات حكاية' },
    hp_read: { en: 'read them', ar: 'اقرأ التقييمات' },
    ph_title: { en: 'Add a photo of {name}', ar: 'أضف صورة {name}' },
    ph_sub: { en: 'One clear, front-facing photo is all we need.', ar: 'كل ما نحتاجه صورة واحدة واضحة للوجه' },
    ph_choose: { en: 'Choose a photo', ar: 'اختر صورة' },
    ph_from: { en: 'From your gallery or camera', ar: 'من معرض الصور أو الكاميرا' },
    ph_private: { en: 'Used only for this book by our team and secure service providers, deleted 15 days after delivery.', ar: 'تُستخدم لهذا الكتاب فقط من فريقنا ومزوّدي خدماتنا الآمنين، وتُحذف بعد 15 يومًا من التوصيل' },
    ph_details: { en: 'Details', ar: 'التفاصيل' },
    ph_later: { en: 'Add photo after ordering', ar: 'أضف الصورة بعد الطلب' },
    ph_email: { en: 'Email me a link', ar: 'أرسل لي رابطًا بالبريد' },
    ph_tips_more: { en: 'Photo tips', ar: 'نصائح للصورة' },
    ph_cp: { en: 'Not sure? See them on the cover first, free', ar: 'لست متأكدًا؟ شاهد طفلك على الغلاف أولًا مجانًا' },
    rv_title: { en: '{name}’s book is ready to order', ar: 'كتاب {name} جاهز للطلب' },
    rv_starring: { en: 'Starring {name}, age {age}', ar: 'بطولة {name}، العمر {age}' },
    rv_with: { en: 'With {who}', ar: 'مع {who}' },
    rv_meta: { en: '{lang} · 20 pages · gift box', ar: '{lang} · 20 صفحة · علبة هدية' },
    rv_illus: { en: 'Illustrated for you, no photo needed', ar: 'نرسمه لك، بدون حاجة لصورة' },
    rv_add: { en: 'Add {name}’s book to cart', ar: 'أضف كتاب {name} إلى السلة' },
    sib_t: { en: 'Another little one at home?', ar: 'عندك طفل آخر في البيت؟' },
    sib_d2: { en: 'Add a second book and both get 10% off. You save {save}. Three or more: 15% off.', ar: 'أضف كتابًا ثانيًا واحصل على خصم 10% على الكتابين، وتوفّر {save}، و15% على ثلاثة كتب أو أكثر' },
    sib_d3: { en: 'Add a third book and all three get 15% off.', ar: 'أضف كتابًا ثالثًا واحصل على خصم 15% على الكتب الثلاثة' },
    sib_btn: { en: '+ Add a book for a sibling', ar: '+ أضف كتابًا لأخيه أو أخته' },
    wb_t: { en: 'Welcome back, {name}’s book is waiting', ar: 'أهلًا بعودتك، كتاب {name} بانتظارك' },
    wb_t0: { en: 'Welcome back, your book is waiting', ar: 'أهلًا بعودتك، كتابك بانتظارك' },
    wb_cover: { en: 'Welcome back, {name}’s cover is still here', ar: 'أهلًا بعودتك، غلاف {name} ما زال هنا' },
    wb_d: { en: '{story} · all details saved', ar: '{story} · كل التفاصيل محفوظة' },
    wb_btn: { en: 'Continue', ar: 'أكمل' },
    wb_story: { en: 'Welcome back, {name}’s story is waiting', ar: 'أهلًا بعودتك، قصة {name} بانتظارك' },
    wb_story0: { en: 'Welcome back, pick up where you left off', ar: 'أهلًا بعودتك، أكمل من حيث توقفت' },
    wb_kept: { en: '{story} · we kept what you typed', ar: '{story} · احتفظنا بما كتبته' },
    wb_code: { en: 'First order? {code} takes {amt} off', ar: 'أول طلب؟ الكود {code} يخصم {amt}' },
    wb_close: { en: 'Dismiss', ar: 'إغلاق' },
  };
  T.reels = {
    kick: { en: 'Seen on Instagram', ar: 'من إنستغرام' },
    title: { en: 'Hikaya moments', ar: 'لحظات حكاية' },
    play: { en: 'Play video', ar: 'تشغيل الفيديو' },
    view: { en: 'View on Instagram', ar: 'شاهد على إنستغرام' },
    close: { en: 'Close', ar: 'إغلاق' },
    prev: { en: 'Previous video', ar: 'الفيديو السابق' },
    next: { en: 'Next video', ar: 'الفيديو التالي' },
  };
})();
