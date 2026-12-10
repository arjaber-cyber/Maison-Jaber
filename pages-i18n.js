/* Hikaya — page copy for the 2026 redesign (everything except the homepage). EN + AR. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.pg = {
    // Stories collection
    col_title: { en: 'Find their next story.', ar: 'اعثر على قصتهم القادمة' },
    col_sub: { en: 'Explore adventures created around childhood moments, big feelings and little milestones.', ar: 'استكشف مغامرات صُنعت حول لحظات الطفولة والمشاعر الكبيرة والإنجازات الصغيرة' },
    f_age: { en: 'Age', ar: 'العمر' },
    f_all_ages: { en: 'All ages', ar: 'كل الأعمار' },
    f_theme: { en: 'Theme', ar: 'الموضوع' },
    f_all_themes: { en: 'All themes', ar: 'كل المواضيع' },
    f_sort: { en: 'Sort by', ar: 'ترتيب حسب' },
    s_featured: { en: 'Featured', ar: 'المميزة' },
    s_newest: { en: 'Newest', ar: 'الأحدث' },
    s_az: { en: 'A–Z', ar: 'أ–ي' },
    f_reset: { en: 'Clear filters', ar: 'مسح الفلاتر' },
    count: { en: '{n} stories', ar: 'عدد القصص: {n}' },
    count_one: { en: '1 story', ar: 'قصة واحدة' },
    empty_t: { en: 'No stories match these filters', ar: 'لا توجد قصص تطابق هذا الاختيار' },
    empty_d: { en: 'Try another age or theme, or clear the filters to see everything.', ar: 'جرّب عمرًا أو موضوعًا آخر، أو امسح الفلاتر لرؤية كل القصص' },
    help_t: { en: 'Not sure where to start?', ar: 'لا تعرف من أين تبدأ؟' },
    help_d: { en: 'Explore by age to find the right story for them.', ar: 'تصفّح حسب العمر لتجد القصة المناسبة لهم' },
    ages_2_4: { en: 'Ages 2–4', ar: 'من 2 إلى 4 سنوات' },
    ages_4_6: { en: 'Ages 4–6', ar: 'من 4 إلى 6 سنوات' },
    ages_6_8: { en: 'Ages 6–8', ar: 'من 6 إلى 8 سنوات' },

    // Theme groups
    tg_emotions: { en: 'Emotions', ar: 'المشاعر' },
    tg_emotions_d: { en: 'Big feelings, honesty and change', ar: 'المشاعر الكبيرة والصدق والتغيير' },
    tg_friendship: { en: 'Friendship', ar: 'الصداقة' },
    tg_friendship_d: { en: 'Kindness and joining in', ar: 'اللطف والمشاركة' },
    tg_confidence: { en: 'Confidence', ar: 'الثقة' },
    tg_confidence_d: { en: 'Courage and new things', ar: 'الشجاعة والتجارب الجديدة' },
    tg_everyday: { en: 'Everyday adventures', ar: 'مغامرات كل يوم' },
    tg_everyday_d: { en: 'Bedtime, family and big days out', ar: 'وقت النوم والعائلة والرحلات' },

    // Age group page
    age_title: { en: 'Stories for ages {band}', ar: 'قصص للأعمار {band}' },
    age_sub_2_4: { en: 'First words, cosy routines and big little feelings.', ar: 'كلمات أولى وروتين دافئ ومشاعر صغيرة كبيرة' },
    age_sub_4_6: { en: 'Big imaginations, growing independence and plenty of questions.', ar: 'خيال واسع واستقلالية تكبر وأسئلة لا تنتهي' },
    age_sub_6_8: { en: 'Stronger readers, bigger adventures and real-world lessons.', ar: 'قرّاء أقوى ومغامرات أكبر ودروس من الحياة' },
    age_pick: { en: 'Choose an age group', ar: 'اختر الفئة العمرية' },
    age_popular: { en: 'Popular in this age group', ar: 'الأكثر طلبًا في هذه الفئة' },
    age_quote_2_4: { en: 'At this age, children learn their world through rhythm, repetition and the people they love. Seeing themselves on the page makes every reading feel like theirs.', ar: 'في هذا العمر يتعرّف الأطفال على عالمهم من خلال الإيقاع والتكرار ومن يحبونهم، رؤية أنفسهم على الصفحة تجعل كل قراءة خاصة بهم' },
    age_quote_4_6: { en: 'At this age, children are beginning to explore independence, emotions and friendships. Being the hero lets them try out being brave.', ar: 'في هذا العمر يبدأ الأطفال باستكشاف الاستقلالية والمشاعر والصداقات، أن يكونوا الأبطال يمنحهم فرصة تجربة الشجاعة' },
    age_quote_6_8: { en: 'At this age, children want stories that take them seriously: real problems, real choices, and a hero who looks like them.', ar: 'في هذا العمر يريد الأطفال قصصًا تأخذهم بجدية: مشكلات حقيقية واختيارات حقيقية وبطلًا يشبههم' },
    age_browse: { en: 'Browse all ages {band}', ar: 'تصفّح كل قصص {band}' },

    // Story detail
    crumbs_stories: { en: 'Stories', ar: 'القصص' },
    incl_box: { en: 'Includes our signature gift packaging', ar: 'يشمل تغليف الهدايا المميز' },
    create_this: { en: 'Create This Story', ar: 'أنشئ هذه القصة' },
    bundle: { en: 'Ordering for siblings? 2 books get 10% off each. 3 or more get 15% off.', ar: 'تطلب للإخوة؟ كتابان بخصم 10% لكل كتاب، و3 كتب أو أكثر بخصم 15%' },
    happens: { en: 'What happens in this story?', ar: 'ماذا يحدث في هذه القصة؟' },
    learns: { en: 'What your child learns', ar: 'ماذا يتعلم طفلك' },
    personalised: { en: 'What gets personalised', ar: 'ما الذي نخصّصه' },
    p_name: { en: "Your child's name", ar: 'اسم طفلك' },
    p_name_d: { en: 'Woven through the title and the story', ar: 'في العنوان وعلى امتداد القصة' },
    p_photo: { en: 'Their look', ar: 'ملامحهم' },
    p_photo_d: { en: 'Illustrated from the photo you share', ar: 'نرسمها من الصورة التي تشاركها' },
    p_pronouns: { en: 'Pronouns', ar: 'الضمائر' },
    p_pronouns_d: { en: 'So the story speaks about them the right way', ar: 'لتتحدث القصة عنهم بالشكل الصحيح' },
    p_dedication: { en: 'Your message on the first page', ar: 'رسالتك في الصفحة الأولى' },
    p_dedication_d: { en: 'Every story opens with a message to your child, or write your own', ar: 'تبدأ كل قصة برسالة لطفلك، أو اكتب رسالتك الخاصة' },
    p_extra: { en: 'An extra character', ar: 'شخصية إضافية' },
    p_extra_d: { en: 'Optional: add {who} from a real photo', ar: 'اختياري: أضف {who} من صورة حقيقية' },
    inside: { en: 'Inside the book', ar: 'داخل الكتاب' },
    inside_note: { en: 'Sample pages. Your copy is illustrated with your child as the hero.', ar: 'صفحات نموذجية، نسختك مرسومة وطفلك بطل القصة' },
    included: { en: "What's included", ar: 'ماذا يتضمن' },
    inc_book: { en: 'Personalised hardcover', ar: 'كتاب مخصّص بغلاف مقوّى' },
    inc_print: { en: 'Premium print quality', ar: 'طباعة فاخرة' },
    inc_box: { en: 'Signature gift box', ar: 'علبة الهدايا المميزة' },
    inc_tissue: { en: 'Tissue and gold star seal', ar: 'ورق ناعم وختم النجمة الذهبية' },
    inc_ribbon: { en: 'Satin ribbon', ar: 'شريط ساتان' },
    inc_delivery: { en: 'Delivered to your door', ar: 'توصيل حتى بابك' },
    also_love: { en: 'They may also love', ar: 'قد يحبون أيضًا' },
    pages: { en: '{n} pages', ar: '{n} صفحة' },
    not_found_t: { en: "We couldn't find that story", ar: 'لم نجد هذه القصة' },
    not_found_d: { en: 'It may have moved. Browse the full collection instead.', ar: 'ربما نُقلت، تصفّح المجموعة كاملة' },
    sib_title: { en: 'Add another story for a sibling?', ar: 'هل تضيف قصة أخرى للأخ أو الأخت؟' },
    // Order confirmation
    od_title: { en: "Your story is on its way", ar: "قصّتكم في الطريق إليكم" },
    od_sub: { en: "Thank you for creating a Hikaya story for {name}.", ar: "شكرًا لك على صنع قصة من حكاية لـ{name}" },
    od_sub_plain: { en: "Thank you for creating a Hikaya story.", ar: "شكرًا لك على صنع قصة من حكاية" },
    od_number: { en: "Order number", ar: "رقم الطلب" },
    od_number_email: { en: "Sent to your email", ar: "أُرسل إلى بريدك" },
    od_eta: { en: "Estimated delivery", ar: "موعد التوصيل المتوقع" },
    od_eta_v: { en: "About 5 working days in the UAE, about 7 in the rest of the GCC", ar: "نحو 5 أيام عمل في الإمارات ونحو 7 أيام في باقي دول الخليج" },
    od_track: { en: "Track Your Order", ar: "تتبّع طلبك" },
    od_more: { en: "Explore More Stories", ar: "اكتشف المزيد من القصص" },
    // About, Our World, FAQ, Contact
    abt_title: { en: "Stories made to feel personal.", ar: "قصص صُنعت لتكون شخصية" },
    abt_sub: { en: "Hikaya means “story” in Arabic. We make storybooks where your child is the hero, so every page feels like it was written for them, because it was.", ar: "«حكاية» تعني القصة، نصنع كتب قصص يكون طفلك فيها البطل، لتشعر كل صفحة أنها كُتبت له، لأنها فعلًا كذلك" },
    abt_cta: { en: "Explore Stories", ar: "تصفّح القصص" },
    abt_why_t: { en: "Why Hikaya", ar: "لماذا حكاية" },
    abt_why_p: { en: "Children connect differently when they recognise themselves inside a story. We build every book around real childhood moments, from big feelings and screen time to friendship, family and growing up, and put your child at the centre of it.", ar: "يتفاعل الأطفال بشكل مختلف عندما يرون أنفسهم داخل القصة، نبني كل كتاب حول لحظات حقيقية من الطفولة، من المشاعر الكبيرة ووقت الشاشة إلى الصداقة والعائلة والنمو، ونضع طفلك في قلبها" },
    v_thoughtful: { en: "Thoughtful", ar: "مدروسة" },
    v_thoughtful_d: { en: "Stories about real moments in their lives", ar: "قصص عن لحظات حقيقية في حياتهم" },
    v_personal: { en: "Personal", ar: "شخصية" },
    v_personal_d: { en: "Their name, their look, their story", ar: "اسمهم وملامحهم وقصتهم" },
    v_made: { en: "Beautifully made", ar: "مصنوعة بإتقان" },
    v_made_d: { en: "A premium hardcover, gift-boxed", ar: "كتاب فاخر بغلاف مقوّى في علبة هدية" },
    v_keep: { en: "Made to keep", ar: "تبقى معهم" },
    v_keep_d: { en: "A book they'll come back to for years", ar: "كتاب يعودون إليه لسنوات" },
    abt_how_t: { en: "How we make each book", ar: "كيف نصنع كل كتاب" },
    abt_how_p: { en: "You choose the story and tell us about your child. We create their personalised version, print it as a hardcover and pack it in our signature gift box before it's delivered across the UAE and GCC.", ar: "تختار القصة وتخبرنا عن طفلك، نصنع نسخته المخصّصة، ونطبعها بغلاف مقوّى، ونغلّفها في علبة الهدايا المميزة قبل توصيلها في الإمارات ودول الخليج" },
    wld_title: { en: "Stories for real childhood moments.", ar: "قصص للحظات الطفولة الحقيقية" },
    wld_sub: { en: "From big feelings to everyday adventures, our stories are inspired by the moments that shape who they become.", ar: "من المشاعر الكبيرة إلى مغامرات كل يوم، قصصنا مستوحاة من اللحظات التي تشكّل من يصبحون" },
    w_courage: { en: "Courage", ar: "الشجاعة" },
    w_courage_d: { en: "Trying new things and finding out they're braver than they knew.", ar: "تجربة أشياء جديدة واكتشاف أنهم أشجع مما ظنّوا" },
    w_kindness: { en: "Kindness", ar: "اللطف" },
    w_kindness_d: { en: "Helping, sharing and joining in.", ar: "المساعدة والمشاركة واللعب مع الآخرين" },
    w_emotions: { en: "Emotions", ar: "المشاعر" },
    w_emotions_d: { en: "Big feelings, honesty and making things right.", ar: "المشاعر الكبيرة والصدق وإصلاح الأخطاء" },
    w_imagination: { en: "Imagination", ar: "الخيال" },
    w_imagination_d: { en: "Adventures that start in bed and end among the stars.", ar: "مغامرات تبدأ في السرير وتنتهي بين النجوم" },
    w_family: { en: "Family", ar: "العائلة" },
    w_family_d: { en: "Grandparents, siblings and the people who love them most.", ar: "الأجداد والإخوة ومن يحبونهم أكثر" },
    w_growing: { en: "Growing Up", ar: "النمو" },
    w_growing_d: { en: "Moving house, screen time and new routines.", ar: "الانتقال إلى بيت جديد ووقت الشاشة والعادات الجديدة" },
    wld_cta_t: { en: "Every story starts with your child.", ar: "كل قصة تبدأ بطفلك" },
    faq_title: { en: "Frequently asked questions", ar: "الأسئلة الشائعة" },
    faq_sub: { en: "Personalisation, delivery, photos and gifting. Can't find your answer? We're happy to help.", ar: "التخصيص والتوصيل والصور والهدايا، لم تجد إجابتك؟ يسعدنا مساعدتك" },
    faq_contact: { en: "Contact us", ar: "تواصل معنا" },
    fg_personal: { en: "Personalisation", ar: "التخصيص" },
    fg_delivery: { en: "Delivery and format", ar: "التوصيل والشكل" },
    fg_gifts: { en: "Gifts and orders", ar: "الهدايا والطلبات" },
    fg_privacy: { en: "Photos and privacy", ar: "الصور والخصوصية" },
    fg_language: { en: "Language", ar: "اللغة" },
    fq1: { en: "How does personalisation work?", ar: "كيف يعمل التخصيص؟" },
    fa1: { en: "Choose a story, then add your child's first name, age and a clear photo. We create the story with your child as the hero and print it as a hardcover book.", ar: "اختر قصة، ثم أضف اسم طفلك وعمره وصورة واضحة له، نصنع القصة ويكون طفلك بطلها، ثم نطبعها في كتاب بغلاف مقوّى" },
    fq2: { en: "Which photo works best?", ar: "ما الصورة الأنسب؟" },
    fa2: { en: "A clear, front-facing photo in good natural light, with no filters and nothing covering the face.", ar: "صورة واضحة من الأمام بإضاءة طبيعية جيدة، دون فلاتر أو أي شيء يغطي الوجه" },
    fq3: { en: "How closely will the illustration look like my child?", ar: "إلى أي حد ستشبه الرسومات طفلي؟" },
    fa3: { en: "Your child is drawn in the Hikaya storybook style: recognisable, but illustrated rather than a photo pasted onto the page.", ar: "يُرسم طفلك بأسلوب حكاية: يمكن التعرّف عليه، لكنه رسم وليس صورة ملصقة على الصفحة" },
    fq4: { en: "Can I see the book before it's printed?", ar: "هل يمكنني رؤية الكتاب قبل الطباعة؟" },
    fa4: { en: "Yes, for the cover: our free cover preview shows your child on a sample cover before you order, and our team refines the final cover by hand so the printed one is even more beautiful.", ar: "نعم للغلاف، فمعاينة الغلاف المجانية تُريك طفلك على غلاف تجريبي قبل الطلب، ويحسّن فريقنا الغلاف النهائي يدويًا ليكون المطبوع أجمل" },
    fq5: { en: "Can I order for siblings?", ar: "هل يمكنني الطلب للإخوة؟" },
    fa5: { en: "Yes. Add a book for each child to the same order. Two books get 10% off each; three or more get 15% off.", ar: "نعم، أضف كتابًا لكل طفل في الطلب نفسه، كتابان بخصم 10% لكل كتاب، و3 كتب أو أكثر بخصم 15%" },
    fq6: { en: "Can I make changes after ordering?", ar: "هل يمكنني التعديل بعد الطلب؟" },
    fa6: { en: "Contact us as soon as possible and we'll do our best to update the name, dedication or photo before production starts.", ar: "تواصل معنا بأسرع وقت وسنبذل جهدنا لتعديل الاسم أو الإهداء أو الصورة قبل بدء الإنتاج" },
    fq7: { en: "Which ages are the stories for?", ar: "لأي الأعمار هذه القصص؟" },
    fa7: { en: "Our stories are made for ages 2–4, 4–6 and 6–8. You'll find the age on every story.", ar: "قصصنا مصمّمة للأعمار من 2 إلى 4، ومن 4 إلى 6، ومن 6 إلى 8 سنوات، ستجد العمر المناسب على كل قصة" },
    fq8: { en: "Where do you deliver, and how much does it cost?", ar: "إلى أين توصلون، وكم تكلفة التوصيل؟" },
    fa8: { en: "We deliver across the UAE and the GCC. Delivery is free across the UAE. For Saudi Arabia, Qatar, Kuwait, Bahrain and Oman it's AED 30, shown in your local currency.", ar: "نوصل إلى الإمارات ودول الخليج، التوصيل مجاني داخل الإمارات، وللسعودية وقطر والكويت والبحرين وعُمان 30 درهمًا تُعرض بعملتك المحلية" },
    fq9: { en: "How long does delivery take?", ar: "كم يستغرق التوصيل؟" },
    fa9: { en: "About 5 working days in the UAE and about 7 in the rest of the GCC.", ar: "نحو 5 أيام عمل في الإمارات ونحو 7 أيام في باقي دول الخليج" },
    fq10: { en: "Can I send it as a gift?", ar: "هل يمكنني إرساله كهدية؟" },
    fa10: { en: "Yes. Every book arrives in our signature gift box, and we can deliver it straight to the person you're gifting. You can also add a dedication.", ar: "نعم، كل كتاب يصل في علبة الهدايا المميزة، ويمكننا توصيله مباشرة لمن تهديه، ويمكنك أيضًا إضافة إهداء" },
    fq11: { en: "Can I return or cancel a personalised book?", ar: "هل يمكنني إرجاع أو إلغاء كتاب مخصّص؟" },
    fa11: { en: "Because each book is made for one child, personalised orders have special cancellation and return conditions. See our returns policy or contact us.", ar: "لأن كل كتاب يُصنع لطفل واحد، للطلبات المخصّصة شروط خاصة للإلغاء والإرجاع، راجع سياسة الإرجاع أو تواصل معنا" },
    fq12: { en: "What if my book arrives damaged or incorrect?", ar: "ماذا لو وصل الكتاب تالفًا أو غير صحيح؟" },
    fa12: { en: "Contact us with your order number and photos of the issue, and we'll make it right.", ar: "تواصل معنا برقم الطلب وصور المشكلة، وسنصلح الأمر" },
    fq13: { en: "How are uploaded photos used?", ar: "كيف تُستخدم الصور المرفوعة؟" },
    fa13: { en: "Only to create the book you ordered. Photos are never used for advertising or shared beyond what's needed to make your book.", ar: "فقط لصنع الكتاب الذي طلبته، لا تُستخدم الصور في الإعلانات ولا تُشارك إلا بالقدر اللازم لصنع كتابك" },
    fq14: { en: "How long are photos kept?", ar: "إلى متى تُحفظ الصور؟" },
    fa14: { en: "Uploaded photos are deleted automatically 15 days after your book is delivered, or within 15 days of upload if the order is not completed. You can ask us to delete them sooner at any time.", ar: "تُحذف الصور المرفوعة تلقائيًا بعد 15 يومًا من توصيل الكتاب، أو خلال 15 يومًا من رفعها إذا لم يكتمل الطلب، ويمكنك طلب حذفها قبل ذلك في أي وقت" },
    fq15: { en: "Who can upload a child's photo?", ar: "من يمكنه رفع صورة الطفل؟" },
    fa15: { en: "Only a parent or legal guardian, using a photo they have the right to use.", ar: "الوالدان أو الوصي القانوني فقط، بصورة يحق لهم استخدامها" },
    fq16: { en: "Which languages are available?", ar: "ما اللغات المتاحة؟" },
    fa16: { en: "Hikaya is available in English, Arabic, German, French, Mandarin Chinese and Russian, with a right-to-left layout for Arabic.", ar: "حكاية متاحة بالعربية والإنجليزية والألمانية والفرنسية والصينية (الماندرين) والروسية، مع تصميم من اليمين إلى اليسار للعربية" },
    ct_title: { en: "Get in touch", ar: "تواصل معنا" },
    ct_sub: { en: "Questions about an order, a photo or delivery? We're here to help.", ar: "لديك سؤال عن طلب أو صورة أو توصيل؟ نحن هنا للمساعدة" },
    ct_name: { en: "Name", ar: "الاسم" },
    ct_email: { en: "Email", ar: "البريد الإلكتروني" },
    ct_order: { en: "Order number (optional)", ar: "رقم الطلب (اختياري)" },
    ct_message: { en: "Message", ar: "الرسالة" },
    ct_send: { en: "Send Message", ar: "إرسال الرسالة" },
    ct_sending: { en: "Sending…", ar: "جارٍ الإرسال…" },
    ct_ok: { en: "Thanks! We'll get back to you soon.", ar: "شكرًا! سنرد عليك قريبًا" },
    ct_missing: { en: "Please fill in your name, email and a short message.", ar: "يرجى إدخال الاسم والبريد الإلكتروني ورسالة قصيرة" },
    ct_err: { en: "Something went wrong. Please try again.", ar: "حدث خطأ ما، يرجى المحاولة مرة أخرى" },
    ct_other: { en: "Other ways to reach us", ar: "طرق أخرى للتواصل" },
    ct_email_l: { en: "Email", ar: "البريد الإلكتروني" },
    ct_resp: { en: "Response time", ar: "وقت الرد" },
    ct_resp_v: { en: "Usually within a day", ar: "عادة خلال يوم" },
    ct_based: { en: "Based in", ar: "مقرّنا" },
    ct_based_v: { en: "United Arab Emirates", ar: "الإمارات العربية المتحدة" },
    ct_track: { en: "Checking on an order?", ar: "تتابع طلبًا؟" },
    ct_track_a: { en: "Track your order", ar: "تتبّع طلبك" },
    next: { en: 'Continue →', ar: 'متابعة ←' },
    change_story: { en: 'Change story', ar: 'تغيير القصة' },
    wz_story_t: { en: "Choose their story", ar: "اختر قصتهم" },
    wz_story_s: { en: "Pick the adventure you want to make theirs.", ar: "اختر المغامرة التي تريد أن تجعلها لهم" },
    wz_details_t: { en: "Tell us about them", ar: "أخبرنا عن طفلك" },
    wz_details_s: { en: "Their first name, age, and how the story should talk about them.", ar: "الاسم الأول والعمر، وكيف تتحدث القصة عنهم" },
    wz_photo_t: { en: "Add a photo of them", ar: "أضف صورة لهم" },
    wz_photo_s: { en: "A clear, front-facing photo so we can illustrate them as the hero.", ar: "صورة واضحة من الأمام لنرسمهم أبطالًا للقصة" },
    wz_extra_t: { en: "One more character", ar: "شخصية إضافية" },
    wz_extra_s: { en: "This story has a special character you can add.", ar: "في هذه القصة شخصية مميزة يمكنك إضافتها" },
    wz_review_t: { en: "Check and add to cart", ar: "راجع وأضف إلى السلة" },
    wz_review_s: { en: "Make sure everything looks right. You can also write your own message for the first page.", ar: "تأكد أن كل شيء صحيح، ويمكنك أيضًا كتابة رسالتك الخاصة للصفحة الأولى" },
    powered: { en: 'Powered by Maison Jaber FZ-LLC', ar: 'يُدار هذا الموقع من قِبل Maison Jaber FZ-LLC' },
    pay_ziina: { en: "Pay by card", ar: "الدفع بالبطاقة" },
    ziina_title: { en: "Pay by card", ar: "الدفع بالبطاقة" },
    ziina_body: { en: "Visa, Mastercard, Apple Pay or Google Pay. You'll pay on Ziina's secure page, and we never see your card details.", ar: "فيزا أو ماستركارد أو Apple Pay أو Google Pay، ستدفع عبر صفحة Ziina الآمنة ولا نطّلع أبدًا على بيانات بطاقتك" },
    err_choose_pay: { en: "Please choose a payment method.", ar: "يرجى اختيار طريقة الدفع" },
    pay_secure_note: { en: "All transactions are secure and encrypted.", ar: "جميع المعاملات آمنة ومشفّرة" },
    ziina_redirect_note: { en: "You'll pay on Ziina's secure page with card, Apple Pay or Google Pay.", ar: "ستدفع في صفحة Ziina الآمنة بالبطاقة أو Apple Pay أو Google Pay" },
    ziina_conv: { en: "You'll be charged {aed} (about {local}).", ar: "سيتم خصم {aed} (ما يعادل تقريبًا {local})" },
    ziina_btn: { en: "Continue to secure payment", ar: "المتابعة إلى الدفع الآمن" },
    ziina_redirect: { en: "Taking you to secure payment\u2026", ar: "جارٍ تحويلك إلى صفحة الدفع الآمن…" },
    ziina_confirming: { en: "Confirming your payment\u2026", ar: "جارٍ تأكيد الدفع…" },
    ziina_cancelled: { en: "Payment cancelled. Your cart is still here whenever you are ready.", ar: "تم إلغاء الدفع، سلتك ما زالت محفوظة متى ما كنت جاهزًا" },
    ziina_failed: { en: "Your payment didn't go through, so you haven't been charged. Please try again.", ar: "لم تتم عملية الدفع، ولم يتم خصم أي مبلغ، يرجى المحاولة مرة أخرى" },
    ziina_slow: { en: "We're still confirming your payment with the bank. We'll email you as soon as it's confirmed. Your reference is {order}.", ar: "ما زلنا نؤكد الدفع مع البنك، وسنراسلك فور التأكيد، رقم طلبك {order}" },
    pay_tabby: { en: "Pay later with Tabby", ar: "ادفع لاحقًا مع تابي" },
    tabby_title: { en: "Pay later with Tabby", ar: "ادفع لاحقًا مع تابي" },
    tabby_body: { en: "4 interest-free payments of {amount}. No fees. You'll finish on Tabby's secure page.", ar: "4 دفعات بدون فوائد بقيمة {amount} لكل دفعة، بدون رسوم، وتُكمل الدفع عبر صفحة تابي الآمنة" },
    tabby_btn: { en: "Continue to Tabby", ar: "المتابعة إلى تابي" },
    tabby_redirect: { en: "Taking you to Tabby…", ar: "جارٍ تحويلك إلى تابي…" },
    tabby_failed: { en: "Sorry, Tabby is unable to approve this purchase. Please use an alternative payment method for your order.", ar: "نأسف، تابي غير قادرة على الموافقة على هذه العملية، الرجاء استخدام طريقة دفع أخرى" },
    tabby_test: { en: "Test mode: use a Tabby test buyer (e.g. otp.success@tabby.ai, +971500000001, code 8888). No real money.", ar: "وضع التجربة: استخدم بيانات تابي التجريبية، بدون أموال حقيقية" },
    tabby_redirect_note: { en: "You'll finish on Tabby's secure page.", ar: "ستُكمل الدفع عبر صفحة تابي الآمنة" },
    tabby_static: { en: "4 payments of {amount}/mo or up to 12 months.", ar: "4 دفعات بقيمة {amount} شهريًا أو حتى 12 شهرًا" },
    tabby_checking: { en: "Checking availability…", ar: "جارٍ التحقق من التوفر…" },
    tabby_cancelled: { en: "You aborted the payment. Please retry or choose another payment method.", ar: "لقد ألغيت الدفعة، فضلاً حاول مجددًا أو اختر طريقة دفع أخرى" },
    pay_tamara: { en: "Pay later with Tamara", ar: "ادفع لاحقًا مع تمارا" },
    tamara_desc: { en: "Monthly payments. No late fees.", ar: "دفعات شهرية، بدون رسوم تأخير" },
    tamara_btn: { en: "Continue to Tamara", ar: "المتابعة إلى تمارا" },
    tamara_redirect: { en: "Taking you to Tamara…", ar: "جارٍ تحويلك إلى تمارا…" },
    tamara_redirect_note: { en: "You'll finish on Tamara's secure page.", ar: "ستُكمل الدفع عبر صفحة تمارا الآمنة" },
    tamara_test: { en: "Test mode (Tamara sandbox): no real money. Use the test details from the Tamara testing guide.", ar: "وضع التجربة (بيئة تمارا التجريبية): لا يتم خصم أي مبلغ حقيقي، استخدم بيانات الاختبار من دليل تمارا" },
    tamara_cancelled: { en: "You cancelled the Tamara payment. Your cart is still here, please try again or choose another payment method.", ar: "لقد ألغيت الدفع عبر تمارا، سلتك محفوظة، حاول مجددًا أو اختر طريقة دفع أخرى" },
    tamara_failed: { en: "Tamara could not approve this purchase. Please choose another payment method.", ar: "تعذّر على تمارا الموافقة على هذه العملية، يُرجى اختيار طريقة دفع أخرى" },
    co_title: { en: 'Checkout', ar: 'إتمام الطلب' },
    cart_items: { en: 'Stories in your cart', ar: 'القصص في سلتك' },
    abt_family: { en: 'Made with family, for families', ar: 'صُنعت مع العائلة، للعائلات' },
    // Our Story (owner-supplied copy, verbatim)
    os_eyebrow: { en: "Our Story", ar: "قصتنا" },
    os_h1: { en: "We grew up keeping things.", ar: "كبرنا ونحن نحتفظ بأشياء بسيطة" },
    os_lede: { en: "Old books. Little notes. School photos. Birthday cards. Things that probably meant very little when we first received them, but somehow became more valuable with time.", ar: "كتب قديمة، رسائل صغيرة، صور مدرسية، بطاقات أعياد ميلاد، أشياء ربما لم تكن تعني لنا الكثير وقتها، لكنها مع مرور السنوات أصبحت أغلى بكثير" },
    os_p2: { en: "You know that feeling when you find an old box at home and suddenly lose an hour going through it? You open a book you had as a child, see your name written inside, and suddenly remember a person, a moment, a feeling you had almost forgotten.", ar: "تعرفون ذلك الشعور عندما تفتحون صندوقاً قديماً في البيت، ثم تكتشفون أن ساعة كاملة مرّت وأنتم تتصفّحون ما فيه؟ كتاب قديم يحمل اسمكم، صورة، ورقة صغيرة… وفجأة تعود إليكم ذكرى شخص، أو لحظة، أو شعور ظننتم أنكم نسيتموه" },
    os_p3: { en: "Wherever life takes us, somehow those memories reconnect us. They bring us back to our families, to where we came from, and to the little moments that shaped us.", ar: "مهما أخذتنا الحياة إلى أماكن مختلفة، هناك دائماً ذكريات تعيدنا إلى عائلتنا، إلى بداياتنا، وإلى التفاصيل الصغيرة التي صنعت جزءاً ممن نحن اليوم" },
    os_p4: { en: "That feeling is a big part of what Maison Jaber means to us. And it is also where Hikaya began.", ar: "هذا الشعور هو جزء كبير مما تعنيه لنا <strong>Maison Jaber</strong>، ومن هنا بدأت أيضاً حكاية" },
    os_p5: { en: "We kept thinking about our children growing up today. Their childhood is full of incredible things, but so much of it lives on a screen. Photos on phones. Videos somewhere in the cloud. Games, messages and moments that can disappear almost as quickly as they happened.", ar: "بدأنا نفكر في أطفالنا وهم يكبرون اليوم، طفولتهم مليئة بأشياء جميلة ومذهلة، لكن جزءاً كبيراً منها أصبح يعيش على شاشة، صور في الهاتف، فيديوهات في السحابة، ألعاب ورسائل ولحظات قد تختفي تقريباً بالسرعة نفسها التي جاءت بها" },
    os_pull: { en: "And we thought: they deserve something they can keep too.", ar: "وفكرنا: <strong>هم أيضاً يستحقون شيئاً يبقى معهم</strong>" },
    os_p6: { en: "We wanted to create books that belong completely to the child. Not simply because their name appears inside, but because they can actually see themselves in the story.", ar: "أردنا أن نصنع كتباً يشعر الطفل أنها تخصّه فعلاً، ليس فقط لأن اسمه موجود داخلها، بل لأنه يرى نفسه في القصة" },
    os_p7: { en: "The visuals matter to us just as much as the words.", ar: "ولهذا، الصورة عندنا مهمة بقدر الكلمة" },
    os_p8: { en: "We want a child to open a Hikaya book and see themselves exploring, solving problems, helping others, being brave, making mistakes and finding their way.", ar: "نريد للطفل أن يفتح كتاباً من حكاية ويرى نفسه يستكشف، يحاول، يساعد، يخطئ، يتعلّم، يتحلّى بالشجاعة، ويجد طريقه بطريقته الخاصة" },
    os_capes: { en: "Because heroes do not always wear capes.", ar: "لأن البطل لا يحتاج دائماً إلى رداء" },
    os_b1: { en: "Sometimes they are the child who tries again. The child who tells the truth. The child who helps someone. The child who is scared but still takes one more step.", ar: "أحياناً يكون البطل هو الطفل الذي يحاول من جديد، أو الذي يقول الحقيقة، أو الذي يساعد شخصاً آخر، أو الذي يشعر بالخوف، لكنه يأخذ خطوة إضافية رغم ذلك" },
    os_b2: { en: "And yes, sometimes our heroes really do wear capes too.", ar: "وأحياناً… نعم، أبطالنا يرتدون رداء البطل أيضاً" },
    os_b3: { en: "We want children to grow up seeing themselves that way.", ar: "المهم بالنسبة لنا أن يرى الطفل نفسه بطلاً في قصته، بطريقته هو" },
    os_p9: { en: "And maybe one day, many years from now, they will find that same book on a shelf or inside an old box. They might smile at the pictures. Remember who used to read it with them. Remember the people around them and the moments they shared.", ar: "وربما بعد سنوات طويلة، يجد نفس الكتاب على رف قديم أو داخل صندوق في البيت، ينظر إلى الصور ويبتسم، يتذكر من كان يقرأ له القصة، ويتذكر الأشخاص واللحظات التي عاشها معهم" },
    os_p10: { en: "That thought means a lot to us.", ar: "هذه الفكرة تعني لنا الكثير" },
    os_care_t: { en: "Made with care", ar: "نصنعها بعناية" },
    os_c1: { en: "We use new technology to help us do something very old-fashioned: make a beautiful storybook worth keeping.", ar: "نستخدم التقنيات الحديثة لنفعل شيئاً بسيطاً وقديماً جداً: نصنع كتاباً جميلاً يستحق أن يبقى" },
    os_c2: { en: "Every Hikaya story is written, edited and refined with care. We want the stories to be fun, but we also want something meaningful to sit quietly inside them — courage, kindness, curiosity, responsibility or confidence.", ar: "كل قصة في حكاية تُكتب وتُراجع وتُطوّر بعناية، نريدها أن تكون ممتعة أولاً، لكننا نريد أيضاً أن تحمل في داخلها شيئاً له معنى — شجاعة، لطفاً، فضولاً، مسؤولية أو ثقة بالنفس" },
    os_c3: { en: "We never want the lesson to feel like a lesson. It should just feel like a really good story.", ar: "ولا نريد أبداً أن يشعر الطفل أن القصة تحاول أن تعطيه درساً، نريدها فقط أن تكون قصة جميلة يحب أن يعود إليها مرة بعد مرة" },
    os_fam_t: { en: "From our family to yours", ar: "من عائلتنا إلى عائلتكم" },
    os_f1: { en: "Hikaya is part of Maison Jaber, our family business.", ar: "حكاية هي جزء من <strong>Maison Jaber</strong>، مشروعنا العائلي" },
    os_f2: { en: "For us, Maison Jaber is not only a name. It is about the things that keep a family connected even when life takes us to different places.", ar: "بالنسبة لنا، Maison Jaber ليست مجرد اسم، هي عن الأشياء التي تبقي العائلة قريبة، حتى عندما تأخذ الحياة كل واحد منا إلى مكان مختلف" },
    os_f3: { en: "An old photograph. A familiar story. Something kept from childhood. Small things that somehow bring everyone back together again.", ar: "صورة قديمة، قصة نعرفها جميعاً، شيء احتفظنا به منذ الطفولة، تفاصيل صغيرة لديها قدرة غريبة على جمعنا من جديد" },
    os_f4: { en: "That is what we want Maison Jaber to carry forward.", ar: "وهذا ما نريد أن تحمله Maison Jaber معها" },
    os_f5: { en: "Things made with meaning. Things worth keeping. Things that one day become part of a family's story.", ar: "أشياء صُنعت بمعنى، أشياء تستحق أن نحتفظ بها، وأشياء تصبح، مع الوقت، جزءاً من قصة عائلة" },
    os_f6: { en: "Hikaya is our first way of doing that.", ar: "وحكاية هي أول طريقة نعبّر بها عن ذلك" },
    os_f7: { en: "A little imagination. A little technology. A lot of care.", ar: "قليل من الخيال، قليل من التكنولوجيا، والكثير من الاهتمام" },
    os_f8: { en: "And hopefully, a memory your child keeps long after they have outgrown the book.", ar: "وعلى أمل أن يبقى هذا الكتاب مع طفلكم… حتى بعد أن يكبر عنه" },
    os_sign: { en: "Let's build their memories together.", ar: "لنصنع ذكرياتهم معاً" },
    // Search, 404
    srch_title: { en: "Search", ar: "البحث" },
    srch_ph: { en: "Search stories, themes or ages", ar: "ابحث عن قصة أو موضوع أو عمر" },
    srch_go: { en: "Search", ar: "بحث" },
    srch_try: { en: "Try:", ar: "جرّب:" },
    srch_results: { en: "Results for “{q}”", ar: "نتائج «{q}»" },
    srch_stories: { en: "Stories", ar: "القصص" },
    srch_pages: { en: "Pages", ar: "الصفحات" },
    srch_none: { en: "No stories match “{q}”. Try a theme like courage or bedtime, or browse them all.", ar: "لا توجد قصص تطابق «{q}»، جرّب موضوعًا مثل الشجاعة أو وقت النوم، أو تصفّح كل القصص" },
    srch_all: { en: "Browse all stories", ar: "تصفّح كل القصص" },
    nf_title: { en: "This page wandered off on an adventure.", ar: "هذه الصفحة ذهبت في مغامرة" },
    nf_sub: { en: "The link may be old or mistyped. Let's get you back to the stories.", ar: "ربما الرابط قديم أو مكتوب بشكل خاطئ، لنعدك إلى القصص" },
    nf_home: { en: "Back to Hikaya", ar: "العودة إلى حكاية" },
  };
})();

/* QA fixes, Oct 2026: tracking, legal headers, accessible names, page titles,
   age ranges and personalisation messages. EN + AR. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.a11y = {
    child_photo: { en: 'Add a photo of your child', ar: 'أضف صورة طفلك' },
    extra_photo: { en: 'Add a photo of the extra character', ar: 'أضف صورة الشخصية الإضافية' },
    breadcrumb: { en: 'Breadcrumb', ar: 'مسار التنقل' },
    book_images: { en: 'Book images', ar: 'صور الكتاب' },
    prev_stories: { en: 'Previous stories', ar: 'القصص السابقة' },
    next_stories: { en: 'Next stories', ar: 'القصص التالية' },
    close: { en: 'Close', ar: 'إغلاق' },
    loading: { en: 'Loading', ar: 'جارٍ التحميل' },
    loading_story: { en: 'Loading your story', ar: 'جارٍ تحميل قصتك' },
    how_we_make: { en: 'How we make Hikaya', ar: 'كيف نصنع حكاية' },
    choose_age: { en: 'Choose an age group', ar: 'اختر الفئة العمرية' },
    themes: { en: 'Themes', ar: 'المواضيع' },
    about_age: { en: 'About this age', ar: 'عن هذه المرحلة العمرية' },
    map: { en: 'Delivery location map', ar: 'خريطة موقع التوصيل' },
    collection: { en: 'Story collection', ar: 'مجموعة القصص' },
    utility: { en: 'Delivery and region', ar: 'التوصيل والمنطقة' },
    region: { en: 'Choose your country and currency', ar: 'اختر بلدك والعملة' },
    home: { en: 'Hikaya by Maison Jaber, home', ar: 'حكاية من ميزون جابر، الصفحة الرئيسية' },
    main_nav: { en: 'Main', ar: 'القائمة الرئيسية' },
    mobile_nav: { en: 'Menu', ar: 'القائمة' },
    search: { en: 'Search stories', ar: 'ابحث في القصص' },
    account: { en: 'Account', ar: 'حسابي' },
    cart: { en: 'Cart', ar: 'السلة' },
    menu_open: { en: 'Open menu', ar: 'افتح القائمة' },
    menu_close: { en: 'Close menu', ar: 'أغلق القائمة' },
    suggestions: { en: 'Suggestions', ar: 'اقتراحات' },
    // QA010: ranges read youngest-to-oldest in Arabic
    age_range: { en: 'Ages {a}–{b}', ar: 'من {a} إلى {b} سنوات' },
    band_words: { en: '{a}–{b}', ar: 'من {a} إلى {b} سنوات' },
  };
  T.ttl = {
    index: { en: "Hikaya by Maison Jaber | Personalised Kids' Books & Gifts UAE", ar: "حكاية من ميزون جابر | قصص أطفال مخصصة باسم طفلك وصورته" },
    stories: { en: "Personalised Storybooks for Kids | All Stories | Hikaya", ar: "قصص أطفال مخصصة | جميع القصص | حكاية" },
    story: { en: 'Story | Hikaya', ar: 'القصة | حكاية' },
    age_groups: { en: "Personalised Books by Age: 2–4, 4–6 and 6–8 | Hikaya", ar: "قصص مخصصة حسب العمر من 2 إلى 8 سنوات | حكاية" },
    our_world: { en: "Personalised Gift Books by Theme & Occasion | Hikaya", ar: "هدايا قصص مخصصة حسب الموضوع والمناسبة | حكاية" },
    about: { en: "About Hikaya by Maison Jaber | Our Story", ar: "عن حكاية من ميزون جابر | قصتنا" },
    help: { en: "FAQs: Personalisation, Delivery & Gifting | Hikaya", ar: "الأسئلة الشائعة: التخصيص والتوصيل والهدايا | حكاية" },
    contact: { en: "Contact Hikaya by Maison Jaber | WhatsApp & Email", ar: "تواصل مع حكاية من ميزون جابر | واتساب والبريد" },
    search: { en: 'Search | Hikaya', ar: 'البحث | حكاية' },
    account: { en: 'My account | Hikaya', ar: 'حسابي | حكاية' },
    login: { en: 'Sign in | Hikaya', ar: 'تسجيل الدخول | حكاية' },
    cart: { en: 'Your cart | Hikaya', ar: 'السلة | حكاية' },
    checkout: { en: 'Checkout | Hikaya', ar: 'إتمام الطلب | حكاية' },
    book_added: { en: 'Added to your cart | Hikaya', ar: 'أُضيف إلى السلة | حكاية' },
    personalize: { en: 'Create their story | Hikaya', ar: 'اصنع حكاية طفلك | حكاية' },
    cover_preview: { en: 'See your child on the cover, free | Hikaya', ar: 'شاهد طفلك على الغلاف مجانًا | حكاية' },
    track_order: { en: 'Track your order | Hikaya', ar: 'تتبّع طلبك | حكاية' },
    privacy: { en: 'Privacy Policy | Hikaya', ar: 'سياسة الخصوصية | حكاية' },
    terms: { en: 'Terms of Service | Hikaya', ar: 'شروط الخدمة | حكاية' },
    refund_policy: { en: 'Refund Policy | Hikaya', ar: 'سياسة الاسترداد | حكاية' },
    gifts: { en: "Personalised Gifts for Kids UAE | Storybooks | Hikaya", ar: "هدايا مخصصة للأطفال في الإمارات | قصص باسم طفلك | حكاية" },
    gift_birthday: { en: "Personalised Birthday Gifts for Kids UAE | Hikaya", ar: "هدايا عيد ميلاد مخصصة للأطفال | قصة باسم طفلك | حكاية" },
    gift_eid_ramadan: { en: "Personalised Eid & Ramadan Gifts for Kids | Hikaya", ar: "هدايا العيد ورمضان للأطفال | عيدية مخصصة باسم طفلك | حكاية" },
    gift_christmas: { en: "Personalised Christmas Gifts for Kids UAE | Hikaya", ar: "هدايا الكريسماس المخصصة للأطفال | حكاية" },
    gift_new_sibling: { en: "New Sibling Gift: Personalised Big Sibling Book | Hikaya", ar: "هدية الأخ الأكبر بقدوم مولود جديد | قصة مخصصة | حكاية" },
    gift_first_day_of_school: { en: "First Day of School Gift: Personalised Storybook | Hikaya", ar: "هدية أول يوم مدرسة | قصة مخصصة باسم طفلك | حكاية" },
    guide_eid_gift_ideas: { en: "Eid Gift Ideas for Kids: 10 Thoughtful Presents | Hikaya", ar: "أفكار هدايا العيد للأطفال: 10 هدايا مميزة لا تُنسى | حكاية" },
    guide_birthday_gift_ideas: { en: "Birthday gift ideas for kids who have everything | Hikaya", ar: "أفكار هدايا عيد ميلاد لطفل لديه كل شيء | حكاية" },
    guide_new_sibling: { en: "Preparing Your Child for a New Baby: A Parent's Guide | Hikaya", ar: "تهيئة طفلك لقدوم مولود جديد: دليل لطيف للأهل | حكاية" },
    guide_first_day_of_school: { en: "First Day of School: 8 Ways to Help Kids Feel Brave | Hikaya", ar: "أول يوم في المدرسة: 8 طرق لمساعدة طفلك على الشجاعة | حكاية" },
    guides: { en: "Gift Guides & Tips for Parents | Hikaya by Maison Jaber", ar: "أدلة الهدايا ونصائح للأهل | حكاية من ميزون جابر" },
    guide_christmas_gift_ideas: { en: "Christmas Gift Ideas for Kids: 10 Magical Presents | Hikaya", ar: "أفكار هدايا الكريسماس للأطفال: 10 هدايا ساحرة | حكاية" },
    guide_gifts_from_grandparents: { en: "Gifts from Grandparents: Meaningful Ideas | Hikaya", ar: "هدايا من الأجداد: أفكار يعتز بها الأحفاد | حكاية" },
    personalised_books_uae: { en: "Personalised Children's Books UAE | Dubai & Abu Dhabi | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في الإمارات | دبي وأبوظبي | حكاية" },
    personalised_books_saudi_arabia: { en: "Personalised Children's Books in Saudi Arabia | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في السعودية | حكاية" },
    personalised_books_qatar: { en: "Personalised Kids' Books in Qatar | Doha Delivery | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في قطر | التوصيل للدوحة | حكاية" },
    personalised_books_kuwait: { en: "Personalised Children's Books in Kuwait | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في الكويت | حكاية" },
    personalised_books_bahrain: { en: "Personalised Children's Books in Bahrain | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في البحرين | حكاية" },
    personalised_books_oman: { en: "Personalised Kids' Books in Oman | Muscat Delivery | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك في عُمان | التوصيل لمسقط | حكاية" },
    guide_uae_national_day_gift_ideas: { en: "UAE National Day Gift Ideas for Kids | Hikaya", ar: "أفكار هدايا عيد الاتحاد للأطفال | حكاية" },
    free_cover_preview: { en: "Free Personalised Book Cover Preview UAE | Hikaya", ar: "معاينة غلاف قصة مخصصة لطفلك مجاناً | حكاية" },
    guide_arabic_stories_for_kids: { en: "Arabic Stories for Kids: 8 Ways to Love Reading | Hikaya", ar: "قصص أطفال بالعربية: 8 طرق لتحبيب طفلك في القراءة بالعربية | حكاية" },
    guide_personalised_gifts_for_kids: { en: "Personalised Gifts for Kids: 10 Keepsake Ideas | Hikaya", ar: "هدايا مخصصة للأطفال: 10 أفكار يحتفظون بها لسنوات | حكاية" },
    guide_new_year_reading_resolutions: { en: "New Year Reading Resolutions for Kids: 8 Ideas | Hikaya", ar: "قرارات القراءة للعام الجديد: 8 طرق لبناء عادة القراءة في العائلة | حكاية" },
    personalised_books_for_adults: { en: "Personalised Books for Adults UAE | Custom Storybook | Hikaya", ar: "كتب مخصصة للكبار في الإمارات | قصة مكتوبة عنهم | حكاية" },
    personalised_books_for_children: { en: "Personalised Books for Children UAE | Ages 2–8 | Hikaya", ar: "قصص أطفال مخصصة باسم طفلك وصورته | من 2 إلى 8 سنوات | حكاية" },
    customised_storybooks: { en: "Customised Storybooks: Written From Scratch | Hikaya UAE", ar: "قصص مخصّصة بالكامل تُكتب من البداية | حكاية" },
    personalised_books_for_couples: { en: "Personalised Books for Couples UAE | Your Story | Hikaya", ar: "كتاب قصة مخصص للأزواج في الإمارات | قصتكما | حكاية" },
    our_love_story_book: { en: "Our Love Story Book: Personalised & Illustrated | Hikaya", ar: "كتاب قصة حبنا مخصص ومرسوم | حكاية" },
    anniversary_gifts: { en: "Personalised Anniversary Gifts UAE | Story Book | Hikaya", ar: "هدية ذكرى الزواج مخصصة في الإمارات | كتاب قصتكما | حكاية" },
    birthday_gifts_for_adults: { en: "Personalised Birthday Gifts for Adults UAE | Hikaya", ar: "هدية عيد ميلاد مخصصة للكبار في الإمارات | حكاية" },
    gifts_for_husband_and_wife: { en: "Personalised Gifts for Husband & Wife UAE | Hikaya", ar: "هدية مخصصة للزوج والزوجة في الإمارات | حكاية" },
    family_memory_books: { en: "Family Memory Books: Your Family as a Story | Hikaya", ar: "كتاب ذكريات العائلة كقصة مرسومة | حكاية" },
    gifts_for_parents_and_grandparents: { en: "Gifts for Parents & Grandparents: A Story Book | Hikaya", ar: "هدية للوالدين والأجداد: كتاب قصة عنهم | حكاية" },
    '404': { en: 'Page not found | Hikaya', ar: 'الصفحة غير موجودة | حكاية' },
  };
  T.trk = {
    title: { en: 'Track Your Order', ar: 'أين وصل طلبك؟' },
    intro: { en: 'Enter your order number and the email you used at checkout.', ar: 'أدخل رقم الطلب والبريد الإلكتروني الذي استخدمته عند الشراء' },
    order_label: { en: 'Order Number', ar: 'رقم الطلب' },
    email_label: { en: 'Email', ar: 'البريد الإلكتروني' },
    action: { en: 'Track Order', ar: 'تتبّع الطلب' },
    pending: { en: 'Checking…', ar: 'نبحث عن طلبك…' },
    not_found: { en: 'We could not find that order. Double-check your order number and email, then try again.', ar: 'لم نجد طلبًا بهذه البيانات، تحقّق من رقم الطلب والبريد الإلكتروني، ثم جرّب مرة أخرى' },
    err_order: { en: 'Please enter your order number.', ar: 'يرجى إدخال رقم الطلب' },
    err_email_missing: { en: 'Please enter the email you used at checkout.', ar: 'يرجى إدخال البريد الإلكتروني الذي استخدمته عند الشراء' },
    err_email: { en: 'Please enter a valid email address, like name@example.com.', ar: 'يرجى إدخال بريد إلكتروني صحيح، مثل name@example.com' },
    err_generic: { en: 'Something went wrong. Please try again.', ar: 'حدث خطأ ما، يرجى المحاولة مرة أخرى' },
    err_timeout: { en: 'This is taking longer than usual. Please try again.', ar: 'يستغرق الأمر وقتًا أطول من المعتاد، يرجى المحاولة مرة أخرى' },
    invoice: { en: 'View Invoice →', ar: 'عرض الفاتورة ←' },
    item_for: { en: '{story} for {name}', ar: '{story} لـ{name}' },
    st_received: { en: 'Order received', ar: 'استلمنا طلبك' },
    st_preparing: { en: 'Personalisation in progress', ar: 'نعمل على تخصيص الكتاب' },
    st_awaiting_approval: { en: 'Final checks', ar: 'المراجعة الأخيرة' },
    st_sent_to_printing: { en: 'Printing', ar: 'قيد الطباعة' },
    st_received_from_printing: { en: 'Packed', ar: 'تم التغليف' },
    st_shipped: { en: 'Shipped', ar: 'تم الشحن' },
    st_delivered: { en: 'Delivered', ar: 'تم التوصيل' },
  };
  T.pz = {
    age_err: { en: 'Please enter a whole-number age from {min} to {max} for this story.', ar: 'يرجى إدخال عمر ضمن الفئة المناسبة لهذه القصة (من {min} إلى {max} سنوات)' },
    extra_q: { en: 'This story has a {name} character', ar: 'في هذه القصة شخصية إضافية: {name}' },
    extra_sub: { en: 'Would you like to use a real photo of the {name_lc}, or keep it generated for you? Using a real photo adds AED {fee}.', ar: 'هل تريد استخدام صورة حقيقية لهذه الشخصية، أم نرسمها لك؟ استخدام صورة حقيقية يضيف {fee} درهم' },
    extra_yes: { en: 'Yes, use a real photo (+AED {fee})', ar: 'نعم، استخدموا صورة حقيقية (+{fee} درهم)' },
    extra_no: { en: 'No, keep it generated', ar: 'لا، ارسموها لي' },
  };
  const P = T.pg = T.pg || {};
  P.legal_eyebrow = { en: 'Legal', ar: 'الشؤون القانونية' };
  P.legal_privacy_t = { en: 'Privacy Policy', ar: 'سياسة الخصوصية' };
  P.legal_terms_t = { en: 'Terms of Service', ar: 'شروط الخدمة' };
  P.legal_refund_t = { en: 'Refund Policy', ar: 'سياسة الاسترداد' };
  P.legal_updated = { en: 'Last updated: October 2026', ar: 'آخر تحديث: أكتوبر 2026' };
  P.privacy_updated = { en: 'Last updated: November 2026', ar: 'آخر تحديث: نوفمبر 2026' };
  P.terms_updated = { en: 'Last updated: December 2026', ar: 'آخر تحديث: ديسمبر 2026' };
})();
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.home6 = T.home6 || {};
  // Theme IDs the dashboard can assign that had no label of their own yet.
  T.home6.th_emotions = T.home6.th_emotions || { en: 'Emotions', ar: 'المشاعر' };
  T.home6.th_imagination = T.home6.th_imagination || { en: 'Imagination', ar: 'الخيال' };
})();
/* Launch QA pass (Oct 2026): shared launch copy. Arabic strings carry no full stops by brand rule. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.lx = {
    foot_team: { en: 'A real team, based in the UAE', ar: 'فريق حقيقي مقرّه الإمارات' },
    follow_t: { en: 'Follow our stories', ar: 'تابعوا قصصنا' },
    follow_l: { en: 'Follow us', ar: 'تابعونا' },
    follow_ig: { en: 'Hikaya on Instagram (opens in a new tab)', ar: 'حكاية على إنستغرام (تفتح في نافذة جديدة)' },
    follow_tt: { en: 'Hikaya on TikTok (opens in a new tab)', ar: 'حكاية على تيك توك (تفتح في نافذة جديدة)' },
    cover_alt: { en: 'Cover of {title}', ar: 'غلاف قصة {title}' },
    photo_alt: { en: '{title}, photo {n} of {total}', ar: 'قصة {title}، الصورة {n} من {total}' },
    photo_show: { en: 'Show photo {n}', ar: 'اعرض الصورة {n}' },
    cover: { en: 'Cover', ar: 'الغلاف' },
    sample_n: { en: 'Sample page {n}', ar: 'صفحة نموذجية {n}' },
    open_sample: { en: 'Open sample page {n}', ar: 'افتح الصفحة النموذجية {n}' },
    open_book: { en: 'Open the book photo', ar: 'افتح صورة الكتاب' },
    open_book_alt: { en: '{title}, open to a two-page spread', ar: 'قصة {title} مفتوحة على صفحتين' },
    page_alt: { en: 'Sample page {n} from {title}', ar: 'صفحة نموذجية {n} من قصة {title}' },
    example_alt: { en: 'An open Hikaya book showing an illustrated spread', ar: 'كتاب من حكاية مفتوح على صفحتين مرسومتين' },
    inside_example: { en: 'An example of a Hikaya spread. Your book is illustrated with your child as the hero.', ar: 'مثال على صفحتين من كتب حكاية، وكتابك يُرسم وطفلك بطل القصة' },
    was: { en: 'Was', ar: 'كان' },
    now: { en: 'now', ar: 'الآن' },
    personalise: { en: 'Personalise this story', ar: 'خصّص هذه القصة' },
    see_inside: { en: 'See inside', ar: 'نظرة إلى الداخل' },
    collection_tag: { en: 'any story from our collection', ar: 'أي قصة من مجموعتنا' },
    price_line: { en: 'Personalised hardcover · {price} · Gift packaging included', ar: 'كتاب مخصّص بغلاف مقوّى · {price} · يشمل تغليف الهدية' },
    eta: { en: 'Delivery to {country}: about {n} working days', ar: 'التوصيل إلى {country}: نحو {n} أيام عمل' },
    eta_short: { en: 'About {n} working days', ar: 'نحو {n} أيام عمل' },
    offer_eta: { en: 'Delivered in about {n} working days', ar: 'يصلك خلال نحو {n} أيام عمل' },
    pay_aed: { en: 'Charged in AED', ar: 'المبلغ المخصوم بالدرهم' },
    pay_aed_note: { en: 'Prices are shown in {cur}. Our payment partner charges the equivalent in UAE dirhams (AED); your bank may show a small conversion fee.', ar: 'الأسعار معروضة بعملة {cur} ويخصم شريك الدفع المبلغ المعادل بالدرهم الإماراتي وقد يضيف بنكك رسوم تحويل بسيطة' },
    catalog_wait: { en: 'New stories are on their way. Please check back soon.', ar: 'قصص جديدة في الطريق، عُد إلينا قريبًا' },
    filter_aria: { en: 'Filter stories', ar: 'تصفية القصص' },
    empty_t: { en: 'No stories match these filters', ar: 'لا توجد قصص تطابق هذا الاختيار' },
    fact_format: { en: 'Personalised square hardcover · 20 pages · 21×21 cm', ar: 'كتاب مخصّص مربّع بغلاف مقوّى · 20 صفحة · 21×21 سم' },
    close: { en: 'Close', ar: 'إغلاق' },
    trust_t: { en: 'Why parents trust Hikaya', ar: 'لماذا يثق الأهل بحكاية' },
    tr_book: { en: 'Personalised hardcover', ar: 'كتاب مخصّص بغلاف مقوّى' },
    tr_private: { en: "Your child's photo stays private", ar: 'صورة طفلك تبقى خاصة' },
    tr_secure: { en: 'Secure payment', ar: 'دفع آمن' },
    tr_box: { en: 'Gift packaging included', ar: 'تغليف الهدية مشمول' },
    tr_gcc: { en: 'Delivered across the UAE & GCC', ar: 'توصيل إلى الإمارات ودول الخليج' },
    tr_team: { en: 'Support from a real UAE-based team', ar: 'دعم من فريق حقيقي في الإمارات' },
    tr_uae: { en: 'Personalised children’s books in the UAE', ar: 'كتب أطفال مخصّصة في الإمارات' },
    /* Photo privacy */
    pv_title: { en: "How we protect your child's photo", ar: 'كيف نحمي صورة طفلك' },
    pv_lede: { en: 'You are trusting us with something precious. Here is exactly what happens to the photo you upload.', ar: 'أنت تأتمننا على شيء ثمين، وهذا بالضبط ما يحدث للصورة التي ترفعها' },
    pv_why_t: { en: 'Why we ask for a photo', ar: 'لماذا نطلب صورة' },
    pv_why: { en: 'We need one clear photo so we can illustrate your child as the hero of their book. That is the only reason we ask for it.', ar: 'نحتاج إلى صورة واضحة واحدة لنرسم طفلك بطلًا لكتابه، وهذا هو السبب الوحيد لطلبها' },
    pv_use_t: { en: 'How the photo is used', ar: 'كيف تُستخدم الصورة' },
    pv_use: { en: 'It is used to create the illustrations for the book you order. Each photo gets an automatic check that a face is visible and the image is suitable, and we use trusted service providers to create the illustrations and print the book. They only receive what is needed to make your book.', ar: 'تُستخدم لصنع رسومات الكتاب الذي تطلبه، وتمرّ كل صورة بفحص آلي للتأكد من ظهور الوجه وملاءمة الصورة، ونستعين بمزوّدي خدمات موثوقين لصنع الرسومات وطباعة الكتاب، ولا يتلقّون إلا ما يلزم لصنع كتابك' },
    pv_who_t: { en: 'Who can see it', ar: 'من يمكنه رؤيتها' },
    pv_who: { en: 'Only the Maison Jaber team preparing your order, plus those service providers. Your child’s photo is never shared with anyone else.', ar: 'فريق ميزون جابر الذي يجهّز طلبك فقط، إضافة إلى مزوّدي الخدمات هؤلاء، ولا نشارك صورة طفلك مع أي أحد آخر' },
    pv_public_t: { en: 'Never public without your permission', ar: 'لا نشر دون إذنك' },
    pv_public: { en: 'We never use your child’s photo or book in advertising, on social media or in a public gallery unless you have given us written permission.', ar: 'لا نستخدم صورة طفلك أو كتابه في الإعلانات أو على وسائل التواصل أو في أي معرض عام إلا بإذن كتابي منك' },
    pv_keep_t: { en: 'How long we keep it', ar: 'إلى متى نحتفظ بها' },
    pv_keep: { en: 'Uploaded photos are deleted 15 days after delivery. You can ask us to delete them sooner at any time.', ar: 'تُحذف الصور المرفوعة بعد 15 يومًا من التوصيل، ويمكنك أن تطلب حذفها قبل ذلك في أي وقت' },
    pv_guardian_t: { en: 'Who should upload', ar: 'من يرفع الصورة' },
    pv_guardian: { en: 'Only a parent or legal guardian, using a photo they have the right to share.', ar: 'الوالدان أو الوصي القانوني فقط، بصورة يحق لهم مشاركتها' },
    pv_contact: { en: 'Questions, or want a photo deleted now? Email us and a real person will reply, usually within a day.', ar: 'لديك سؤال أو تريد حذف صورة الآن؟ راسلنا وسيردّ عليك شخص حقيقي، عادةً خلال يوم' },
    pv_policy: { en: 'Read our full privacy policy', ar: 'اقرأ سياسة الخصوصية كاملة' },
    /* Checkout and confirmation */
    pay_loading: { en: 'Loading secure payment options…', ar: 'جارٍ تحميل خيارات الدفع الآمن…' },
    approval: { en: "I have checked the story, my child's name, age, photo and dedication. I understand the book goes straight to production after payment.", ar: 'راجعت القصة واسم طفلي وعمره وصورته والإهداء، وأعلم أن الكتاب يدخل مرحلة الإنتاج مباشرة بعد الدفع' },
    next_t: { en: 'What happens next', ar: 'ماذا يحدث بعد ذلك' },
    od_n1_t: { en: 'Payment confirmed', ar: 'تم تأكيد الدفع' },
    od_n1: { en: "We've emailed your confirmation. Keep your order number handy.", ar: 'أرسلنا إليك تأكيد الطلب بالبريد الإلكتروني، احتفظ برقم طلبك' },
    od_n2_t: { en: 'We create and print their book', ar: 'نصنع كتابهم ونطبعه' },
    od_n2: { en: 'Our team illustrates your child into the story and prints the hardcover. Need a change? Contact us quickly, before production starts.', ar: 'يرسم فريقنا طفلك داخل القصة ويطبع الكتاب بغلاف مقوّى، وإن احتجت إلى تعديل فتواصل معنا سريعًا قبل بدء الإنتاج' },
    od_n3_t: { en: 'Packed and delivered', ar: 'التغليف والتوصيل' },
    od_n3: { en: 'Gift-boxed and delivered to your door. Track progress any time with your order number, email or phone.', ar: 'يُغلّف في علبة الهدايا ويصل إلى بابك، ويمكنك متابعة طلبك في أي وقت برقم الطلب أو البريد الإلكتروني أو رقم الهاتف' },
    /* Personalisation */
    step_of: { en: 'Step {n} of {total}', ar: 'الخطوة {n} من {total}' },
    st_story: { en: 'Story', ar: 'القصة' },
    st_child: { en: 'Child', ar: 'الطفل' },
    st_photo: { en: 'Photo', ar: 'الصورة' },
    st_extra: { en: 'Extra character', ar: 'شخصية إضافية' },
    st_review: { en: 'Review', ar: 'المراجعة' },
    cont: { en: 'Continue', ar: 'متابعة' },
    add_cart: { en: 'Add to cart · {price}', ar: 'أضف إلى السلة · {price}' },
    nx_t: { en: 'What happens next', ar: 'ماذا يحدث بعد ذلك' },
    nx1: { en: 'Checkout: pay securely by card, Apple Pay or Google Pay. Your order is confirmed once payment goes through.', ar: 'الدفع: ادفع بأمان بالبطاقة أو Apple Pay أو Google Pay، ويتأكد طلبك فور نجاح الدفع' },
    nx2: { en: 'We create and print: our team illustrates {name} into the story and prints the hardcover.', ar: 'الصنع والطباعة: يرسم فريقنا {name} داخل القصة ويطبع الكتاب بغلاف مقوّى' },
    nx3: { en: 'Delivered gift-boxed: {eta}.', ar: 'التوصيل في علبة هدايا: {eta}' },
    check_note: { en: 'You can preview the cover before ordering. Once you order, we create and print the full book, so please check the name, age and photo now. Need a change after ordering? Contact us quickly and we will update it if production has not started.', ar: 'يمكنك معاينة الغلاف قبل الطلب، وبعد الطلب نُنشئ الكتاب كاملًا ونطبعه، لذا تأكد من الاسم والعمر والصورة الآن، وإن احتجت إلى تعديل بعد الطلب فتواصل معنا سريعًا وسنعدّله إن لم يبدأ الإنتاج' },
    uploading: { en: 'Saving your photo securely… {pct}%', ar: 'نحفظ صورتك بأمان… {pct}%' },
    upload_fail: { en: "We couldn't save your photo. Please check your connection and try again. Nothing has been charged.", ar: 'تعذّر حفظ صورتك، يرجى التحقق من الاتصال والمحاولة مرة أخرى، ولم يُخصم أي مبلغ' },
    book_lang: { en: 'Book language', ar: 'لغة الكتاب' },
    lang_en: { en: 'English', ar: 'الإنجليزية' },
    lang_ar: { en: 'Arabic', ar: 'العربية' },
    lang_de: { en: 'German · Deutsch', ar: 'الألمانية · Deutsch' },
    lang_fr: { en: 'French · Français', ar: 'الفرنسية · Français' },
    lang_zh: { en: 'Mandarin Chinese · 中文', ar: 'الصينية (الماندرين) · 中文' },
    lang_ru: { en: 'Russian · Русский', ar: 'الروسية · Русский' },
    summary_t: { en: 'Your book', ar: 'كتابك' },
    photo_tap: { en: 'Tap to add a photo', ar: 'اضغط لإضافة صورة' },
    photo_more: { en: 'One clear photo is enough. You can add a second for a better likeness.', ar: 'تكفي صورة واضحة واحدة، ويمكنك إضافة صورة ثانية لشبه أدق' },
    remove_photo: { en: 'Remove photo', ar: 'إزالة الصورة' },
    /* Order tracking */
    trk_unpaid: { en: 'We have your order, but payment has not been confirmed yet. If you paid, it can take a few minutes. If not, you can complete your order from the cart.', ar: 'وصلنا طلبك لكن الدفع لم يتأكد بعد، وإن كنت قد دفعت فقد يستغرق ذلك بضع دقائق، وإلا يمكنك إكمال طلبك من السلة' },
    trk_eta: { en: 'Estimated delivery', ar: 'التوصيل المتوقع' },
    /* Contact */
    ct_err_name: { en: 'Please tell us your name.', ar: 'يرجى كتابة اسمك' },
    ct_err_email: { en: 'Please enter a valid email so we can reply, like name@example.com.', ar: 'يرجى إدخال بريد إلكتروني صحيح لنتمكن من الرد، مثل name@example.com' },
    ct_err_msg: { en: 'Please write a short message (at least 10 characters).', ar: 'يرجى كتابة رسالة قصيرة (10 أحرف على الأقل)' },
    ct_ok: { en: "Thank you, your message is with us. We'll reply by email, usually within a day.", ar: 'شكرًا لك، وصلتنا رسالتك وسنردّ عليك بالبريد الإلكتروني، عادةً خلال يوم' },
  };
})();
/* FAQ (launch QA pass, Oct 2026). Answers may contain links, so they are applied as HTML. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.fq = {
 "g_personal": {
  "en": "Personalisation",
  "ar": "التخصيص"
 },
 "q1": {
  "en": "How does personalisation work?",
  "ar": "كيف يعمل التخصيص؟"
 },
 "a1": {
  "en": "Choose a story, then add your child's first name, age and a clear photo, plus an optional dedication. We illustrate your child as the hero, print the book as a hardcover and deliver it gift-boxed.",
  "ar": "اختر قصة، ثم أضف الاسم الأول لطفلك وعمره وصورة واضحة له، ويمكنك إضافة إهداء، فنرسم طفلك بطلًا للقصة ونطبعها في كتاب بغلاف مقوّى ونوصلها في علبة هدايا"
 },
 "q2": {
  "en": "How will my child appear in the book?",
  "ar": "كيف سيظهر طفلي في الكتاب؟"
 },
 "a2": {
  "en": "Your child is drawn in the Hikaya illustration style, based on the photo you share: recognisable, but illustrated rather than a photo pasted onto the page. Their name is woven through the story.",
  "ar": "يُرسم طفلك بأسلوب حكاية بناءً على الصورة التي تشاركها، فيمكن التعرّف عليه لكنه رسم وليس صورة ملصقة على الصفحة، ويتكرر اسمه في أنحاء القصة"
 },
 "q3": {
  "en": "What makes a good photo?",
  "ar": "ما الصورة المناسبة؟"
 },
 "a3": {
  "en": "A recent, clear, front-facing photo of your child alone, in good natural light, with no filters, sunglasses or hands covering the face. One good photo is enough.",
  "ar": "صورة حديثة وواضحة لطفلك وحده من الأمام، بإضاءة طبيعية جيدة، دون فلاتر أو نظارات شمسية أو أيدٍ تغطي الوجه، وتكفي صورة جيدة واحدة"
 },
 "q4": {
  "en": "Will I see a preview before printing?",
  "ar": "هل سأرى معاينة قبل الطباعة؟"
 },
 "a4": {
  "en": "Yes, for the cover. Try our <a href=\"free-cover-preview.html\">free cover preview</a> to see your child on a sample cover before you order. The preview is a quick AI sample: for your book, our team refines the cover by hand so the printed one is even more beautiful. Inside pages aren't previewed, so please double-check the name, age and photo before you check out.",
  "ar": "نعم، للغلاف، جرّب <a href=\"free-cover-preview.html\">معاينة الغلاف المجانية</a> لترى طفلك على غلاف تجريبي قبل الطلب، والمعاينة نموذج سريع بالذكاء الاصطناعي، أما في كتابك فيعتني فريقنا بالغلاف ويحسّنه يدويًا ليكون الغلاف المطبوع أجمل، ولا تتوفر معاينة للصفحات الداخلية، لذا يرجى التأكد من الاسم والعمر والصورة قبل إتمام الطلب"
 },
 "q5": {
  "en": "Can I make changes after ordering?",
  "ar": "هل يمكنني التعديل بعد الطلب؟"
 },
 "a5": {
  "en": "Contact us as soon as possible with your order number. We'll gladly update the name, dedication or photo if production hasn't started yet. Once illustration or printing begins, changes are no longer possible.",
  "ar": "تواصل معنا بأسرع وقت مع رقم طلبك، وسنعدّل الاسم أو الإهداء أو الصورة بكل سرور إن لم يبدأ الإنتاج بعد، أما بعد بدء الرسم أو الطباعة فلا يمكن التعديل"
 },
 "q6": {
  "en": "Which ages are the stories for?",
  "ar": "لأي الأعمار هذه القصص؟"
 },
 "a6": {
  "en": "Ages 2–4, 4–6 and 6–8. Every story shows its age range, and we make the edition that matches your child's age.",
  "ar": "للأعمار من 2 إلى 4، ومن 4 إلى 6، ومن 6 إلى 8 سنوات، وتظهر الفئة العمرية على كل قصة، ونصنع الإصدار المناسب لعمر طفلك"
 },
 "q7": {
  "en": "Which languages are available?",
  "ar": "ما اللغات المتاحة؟"
 },
 "a7": {
  "en": "Hikaya books are available in English, Arabic, German, French, Mandarin Chinese and Russian. You choose the book language when you review your order, and the website itself is in English and Arabic.",
  "ar": "كتب حكاية متاحة بالعربية والإنجليزية والألمانية والفرنسية والصينية (الماندرين) والروسية، وتختار لغة الكتاب عند مراجعة طلبك، والموقع نفسه متاح بالعربية والإنجليزية"
 },
 "g_book": {
  "en": "The book and price",
  "ar": "الكتاب والسعر"
 },
 "q8": {
  "en": "What is the book like? Is it a hardcover?",
  "ar": "كيف يبدو الكتاب؟ وهل غلافه مقوّى؟"
 },
 "a8": {
  "en": "Yes. Every Hikaya book is a personalised square hardcover, printed in premium quality and made to be read again and again.",
  "ar": "نعم، كل كتاب من حكاية كتاب مخصّص مربّع بغلاف مقوّى، مطبوع بجودة عالية ومصنوع ليُقرأ مرة بعد مرة"
 },
 "q9": {
  "en": "What size is the book?",
  "ar": "ما مقاس الكتاب؟"
 },
 "a9": {
  "en": "Each Hikaya book is a 21 × 21 cm personalised hardcover with 20 illustrated pages, sized to share together at bedtime and keep on the shelf for years.",
  "ar": "كل كتاب من حكاية كتاب مخصّص بغلاف مقوّى بمقاس 21 × 21 سم، فيه 20 صفحة مرسومة، بحجم مناسب للقراءة معًا قبل النوم والاحتفاظ به على الرف لسنوات"
 },
 "q10": {
  "en": "How much does a book cost?",
  "ar": "كم سعر الكتاب؟"
 },
 "a10": {
  "en": "Any story from our collection is on offer: was AED 199, now AED 169 in the UAE (was SAR 199, now SAR 169 in Saudi Arabia and was QAR 199, now QAR 169 in Qatar). In Kuwait it is KWD 14.25 (was KWD 16.75), in Bahrain BHD 17.25 (was BHD 20.50) and in Oman OMR 17.75 (was OMR 21). The Completely Customised Story, where we write the script and design every page just for your child, is AED 199 (SAR 199, QAR 199, KWD 16.75, BHD 20.25, OMR 21). Gift packaging is always included. Ordering collection stories for siblings? 2 books get 10% off each, and 3 or more get 15% off.",
  "ar": "أي قصة من مجموعتنا بسعر العرض: كان 199 درهمًا والآن 169 درهمًا في الإمارات (كان 199 ريالًا والآن 169 ريالًا في السعودية، وكان 199 ريالًا قطريًا والآن 169 في قطر)، وفي الكويت 14.25 دينار (كان 16.75)، وفي البحرين 17.25 دينار (كان 20.50)، وفي عُمان 17.75 ريال (كان 21)، أما القصة المخصّصة بالكامل التي نكتب نصها ونصمّم كل صفحاتها خصيصًا لطفلك فسعرها 199 درهمًا (199 ريالًا سعوديًا، 199 ريالًا قطريًا، 16.75 دينارًا كويتيًا، 20.25 دينارًا بحرينيًا، 21 ريالًا عُمانيًا)، وتغليف الهدية مشمول دائمًا، وعند طلب قصص من المجموعة للإخوة يحصل كتابان على خصم 10% لكل كتاب، و3 كتب أو أكثر على خصم 15%"
 },
 "q11": {
  "en": "Is gift packaging included?",
  "ar": "هل تغليف الهدية مشمول؟"
 },
 "a11": {
  "en": "Yes, at no extra cost. Every book arrives in our signature gift box with tissue and a satin ribbon. We can deliver straight to the person you're gifting: just enter their address at checkout.",
  "ar": "نعم ودون أي تكلفة إضافية، فكل كتاب يصل في علبة الهدايا المميزة مع ورق مناديل وشريط ساتان، ويمكننا توصيله مباشرة لمن تهديه، فقط أدخل عنوانه عند الدفع"
 },
 "g_delivery": {
  "en": "Delivery and tracking",
  "ar": "التوصيل والتتبع"
 },
 "q12": {
  "en": "How long does UAE delivery take?",
  "ar": "كم يستغرق التوصيل داخل الإمارات؟"
 },
 "a12": {
  "en": "About 5 working days from your order, and delivery across the UAE is free. <a href=\"personalised-books-uae.html\">More about UAE delivery</a>.",
  "ar": "نحو 5 أيام عمل من تاريخ الطلب، والتوصيل مجاني لجميع أنحاء الإمارات <a href=\"personalised-books-uae.html\">المزيد عن التوصيل في الإمارات</a>"
 },
 "q13": {
  "en": "How long does delivery to Saudi Arabia take?",
  "ar": "كم يستغرق التوصيل إلى السعودية؟"
 },
 "a13": {
  "en": "About 7 working days. Delivery is SAR 30. <a href=\"personalised-books-saudi-arabia.html\">More about Saudi delivery</a>.",
  "ar": "نحو 7 أيام عمل، ورسوم التوصيل 30 ريالًا <a href=\"personalised-books-saudi-arabia.html\">المزيد عن التوصيل في السعودية</a>"
 },
 "q14": {
  "en": "Do you deliver to other GCC countries?",
  "ar": "هل توصلون إلى بقية دول الخليج؟"
 },
 "a14": {
  "en": "Yes, to <a href=\"personalised-books-qatar.html\">Qatar</a>, <a href=\"personalised-books-kuwait.html\">Kuwait</a>, <a href=\"personalised-books-bahrain.html\">Bahrain</a> and <a href=\"personalised-books-oman.html\">Oman</a>, in about 7 working days. Delivery is the equivalent of AED 30 in your local currency.",
  "ar": "نعم، إلى <a href=\"personalised-books-qatar.html\">قطر</a> و<a href=\"personalised-books-kuwait.html\">الكويت</a> و<a href=\"personalised-books-bahrain.html\">البحرين</a> و<a href=\"personalised-books-oman.html\">عُمان</a> خلال نحو 7 أيام عمل، ورسوم التوصيل تعادل 30 درهمًا بعملتك المحلية"
 },
 "q15": {
  "en": "How do I track my order?",
  "ar": "كيف أتتبع طلبي؟"
 },
 "a15": {
  "en": "Tap Track your order in any of our order emails. Signed in? Your orders are in <a href=\"account.html\">your account</a>. Or use <a href=\"track-order.html\">Track your order</a> with your order number, email or phone, and we'll email you a one-time code.",
  "ar": "اضغط «تتبّع طلبك» في أي رسالة من رسائل طلبك، وإذا كنت مسجّل الدخول ستجد طلباتك في <a href=\"account.html\">حسابك</a>، أو استخدم صفحة <a href=\"track-order.html\">تتبع طلبك</a> برقم الطلب أو البريد الإلكتروني أو الهاتف وسنرسل لك رمزًا لمرة واحدة"
 },
 "g_help": {
  "en": "Payment, returns and help",
  "ar": "الدفع والإرجاع والمساعدة"
 },
 "q16": {
  "en": "How do I pay?",
  "ar": "كيف أدفع؟"
 },
 "a16": {
  "en": "By card, Apple Pay or Google Pay on Ziina's secure payment page, or split it into interest-free payments with Tabby or Tamara (available on UAE orders). Payments are charged in UAE dirhams (AED); if you shop in another GCC currency, you'll see the AED amount before you pay. We never see or store your card details.",
  "ar": "بالبطاقة أو Apple Pay أو Google Pay عبر صفحة الدفع الآمنة من Ziina، أو قسّط المبلغ على دفعات بدون فوائد مع تابي أو تمارا (متاح للطلبات داخل الإمارات)، ويُحتسب المبلغ بالدرهم الإماراتي، وإن كنت تتسوّق بعملة خليجية أخرى فسترى المبلغ بالدرهم قبل الدفع، ولا نطّلع على بيانات بطاقتك ولا نحفظها"
 },
 "q17": {
  "en": "What if my book arrives damaged or misprinted?",
  "ar": "ماذا لو وصل الكتاب تالفًا أو بخطأ في الطباعة؟"
 },
 "a17": {
  "en": "We're sorry if that happens. Contact us within 14 days of delivery with your order number and photos of the issue, and we'll replace the book or refund you in full, whichever you prefer.",
  "ar": "نأسف إن حدث ذلك، تواصل معنا خلال 14 يومًا من التوصيل مع رقم الطلب وصور المشكلة، وسنستبدل الكتاب أو نردّ لك المبلغ كاملًا بحسب ما تفضّل"
 },
 "q18": {
  "en": "Can I cancel or return a personalised book?",
  "ar": "هل يمكنني إلغاء الكتاب المخصّص أو إرجاعه؟"
 },
 "a18": {
  "en": "Each book is made for one child, so it can't be returned for a change of mind once illustration or printing has begun. Before that, contact us quickly and we can cancel for a full refund. See our <a href=\"refund-policy.html\">returns policy</a>.",
  "ar": "يُصنع كل كتاب لطفل واحد، لذا لا يمكن إرجاعه لتغيير الرأي بعد بدء الرسم أو الطباعة، أما قبل ذلك فتواصل معنا سريعًا ونلغي الطلب مع استرداد كامل المبلغ، واطّلع على <a href=\"refund-policy.html\">سياسة الإرجاع</a>"
 },
 "q19": {
  "en": "How do I contact you?",
  "ar": "كيف أتواصل معكم؟"
 },
 "a19": {
  "en": "Email <a href=\"mailto:hello@maison-jaber.com\" dir=\"ltr\">hello@maison-jaber.com</a> or use our <a href=\"contact.html\">contact form</a>. We're a real team based in the UAE and usually reply within a day.",
  "ar": "راسلنا على <a href=\"mailto:hello@maison-jaber.com\" dir=\"ltr\">hello@maison-jaber.com</a> أو استخدم <a href=\"contact.html\">نموذج التواصل</a>، فنحن فريق حقيقي في الإمارات ونردّ عادةً خلال يوم"
 },
 "g_privacy": {
  "en": "Your child's photo and privacy",
  "ar": "صورة طفلك وخصوصيتك"
 },
 "q20": {
  "en": "How is my child's photo used?",
  "ar": "كيف تُستخدم صورة طفلي؟"
 },
 "a20": {
  "en": "Only to create the book you order. It is never used for advertising, social media or public galleries without your written permission. <a href=\"privacy.html\" data-photo-privacy>How we protect your child's photo</a>",
  "ar": "لصنع الكتاب الذي تطلبه فقط، ولا تُستخدم في الإعلانات أو على وسائل التواصل أو في المعارض العامة دون إذن كتابي منك <a href=\"privacy.html\" data-photo-privacy>كيف نحمي صورة طفلك</a>"
 },
 "q21": {
  "en": "How long do you keep photos?",
  "ar": "إلى متى تحتفظون بالصور؟"
 },
 "a21": {
  "en": "Uploaded photos are deleted automatically 15 days after your book is delivered. Photos from orders that are not completed are deleted within 15 days of upload. You can ask us to delete them sooner at any time by emailing hello@maison-jaber.com.",
  "ar": "تُحذف الصور المرفوعة تلقائيًا بعد 15 يومًا من توصيل الكتاب، أما صور الطلبات غير المكتملة فتُحذف خلال 15 يومًا من رفعها، ويمكنك أن تطلب حذفها قبل ذلك في أي وقت عبر البريد hello@maison-jaber.com"
 },
 "q22": {
  "en": "Who can upload a child's photo?",
  "ar": "من يمكنه رفع صورة الطفل؟"
 },
 "a22": {
  "en": "Only a parent or legal guardian, using a photo they have the right to share.",
  "ar": "الوالدان أو الوصي القانوني فقط، بصورة يحق لهم مشاركتها"
 },
 "q23": {"en": "Can you make a book for an adult, a couple or a family?", "ar": "هل تصنعون كتابًا لشخص بالغ أو لزوجين أو لعائلة؟"},
 "a23": {"en": "Yes. Our <a href=\"customised-storybooks.html\">Completely Customised Story</a> is written and illustrated from scratch, so its hero can be a grown-up, a couple or a whole family, not only a child. Choose who it is for when you personalise it; the age is optional for grown-ups. It is AED 199, a fixed price. See <a href=\"personalised-books-for-adults.html\">books for adults</a> and <a href=\"personalised-books-for-couples.html\">books for couples</a>.", "ar": "نعم، <a href=\"customised-storybooks.html\">القصة المخصّصة بالكامل</a> نكتبها ونرسمها من البداية، لذلك يمكن أن يكون بطلها شخصًا بالغًا أو زوجين أو عائلة كاملة وليس طفلًا فقط، اختر لمن الكتاب عند التخصيص، والعمر اختياري للكبار، وسعرها 199 درهمًا بسعر ثابت، واطّلع على <a href=\"personalised-books-for-adults.html\">كتب الكبار</a> و<a href=\"personalised-books-for-couples.html\">كتب الأزواج</a>"},
 "title": {
  "en": "Frequently asked questions",
  "ar": "الأسئلة الشائعة"
 },
 "sub": {
  "en": "Everything about personalisation, your child's photo, delivery and gifting. Can't find your answer? We're happy to help.",
  "ar": "كل ما تريد معرفته عن التخصيص وصورة طفلك والتوصيل والهدايا، ولم تجد إجابتك؟ يسعدنا مساعدتك"
 },
 "more": {
  "en": "Still have a question? A real person on our UAE team will reply, usually within a day.",
  "ar": "لديك سؤال آخر؟ سيردّ عليك شخص حقيقي من فريقنا في الإمارات، عادةً خلال يوم"
 }
};
})();
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.trk_c = {
    ai_production: { en: 'Illustrating your child as the hero', ar: 'نرسم طفلك بطلًا للقصة' },
    printing_now: { en: 'Printing your book', ar: 'نطبع كتابك' },
    back_from_printing: { en: 'Quality check and gift-boxing', ar: 'الفحص النهائي وتغليف الهدية' },
    with_courier: { en: 'On its way to you', ar: 'في الطريق إليك' },
    delivered: { en: 'Delivered', ar: 'تم التوصيل' },
    cancelled: { en: 'This order was cancelled. If you have questions, please contact us.', ar: 'تم إلغاء هذا الطلب، إن كان لديك أي سؤال يسعدنا تواصلك معنا' },
    courier_line: { en: 'With {courier}', ar: 'مع {courier}' },
    tracking_no: { en: 'Tracking number: {n}', ar: 'رقم التتبّع: {n}' },
    track_link: { en: 'Track your delivery →', ar: 'تتبّع الشحنة ←' },
    received: { en: 'Order received', ar: 'استلمنا طلبك' },
    preparing: { en: 'Personalisation in progress', ar: 'نعمل على تخصيص الكتاب' },
    checks: { en: 'Final checks', ar: 'المراجعة الأخيرة' },
    printing: { en: 'Printing', ar: 'قيد الطباعة' },
    packed: { en: 'Packed', ar: 'تم التغليف' },
  };

  /* QA fixes (Oct 2026): cart/checkout labels, gift recipient, name check. Arabic without full stops. */
  T.qa = {
    optional: { en: '(optional)', ar: '(اختياري)' },
    co_empty_t: { en: 'Your cart is empty', ar: 'سلة التسوق فارغة' },
    co_empty_d: { en: 'Add a personalised book to your cart first, then come back here to enter delivery and payment details.', ar: 'أضف كتابًا مخصصًا إلى السلة أولًا، ثم عد إلى هنا لإدخال بيانات التوصيل والدفع' },
    co_empty_browse: { en: 'Browse Stories', ar: 'تصفّح القصص' },
    co_empty_create: { en: 'Create a Book', ar: 'اصنع كتابًا' },
    err_email: { en: 'Please enter a valid email address.', ar: 'يرجى إدخال بريد إلكتروني صحيح' },
    phone_ph: { en: 'e.g. +971 50 123 4567', ar: '+971 50 123 4567' },
    gift_note: { en: 'Sending it straight to them? Add their name and phone, and put their address in the address fields above', ar: 'هل ترسله إليهم مباشرة؟ أضف اسمهم ورقم هاتفهم، واكتب عنوانهم في حقول العنوان أعلاه' },
    recipient_name: { en: "Recipient's name", ar: 'اسم المستلم' },
    recipient_phone: { en: "Recipient's phone", ar: 'رقم هاتف المستلم' },
    err_gift_long: { en: 'Please keep the gift message to 20 words or fewer.', ar: 'يرجى ألا تتجاوز رسالة الهدية 20 كلمة' },
    book_en: { en: 'English book', ar: 'كتاب بالإنجليزية' },
    book_ar: { en: 'Arabic book', ar: 'كتاب بالعربية' },
    book_de: { en: 'German book', ar: 'كتاب بالألمانية' },
    book_fr: { en: 'French book', ar: 'كتاب بالفرنسية' },
    book_zh: { en: 'Mandarin Chinese book', ar: 'كتاب بالصينية (الماندرين)' },
    book_ru: { en: 'Russian book', ar: 'كتاب بالروسية' },
    upsell_1_free: { en: 'Add one more book and save 10% on each.', ar: 'أضف كتابًا آخر ووفّر 10% على كل كتاب' },
    msg_t0: { en: 'A special message on the first page', ar: 'رسالة خاصة في الصفحة الأولى' },
    msg_t1: { en: 'A message to', ar: 'رسالة إلى' },
    msg_t2: { en: 'on the first page', ar: 'في الصفحة الأولى' },
    msg_d: { en: 'Every Hikaya story opens with a short, warm message to your child. Would you like it to come from you?', ar: 'تبدأ كل قصة من حكاية برسالة قصيرة ودافئة لطفلك، هل تحب أن تكون الرسالة منك؟' },
    msg_btn: { en: 'Personalise the message', ar: 'خصّص الرسالة' },
    msg_label: { en: 'Your message', ar: 'رسالتك' },
    msg_ph: { en: 'e.g. To our brave Sara, may every page remind you how loved you are. Mama and Baba', ar: 'مثال: إلى سارة الشجاعة، لتذكّرك كل صفحة بكم نحبك، ماما وبابا' },
    msg_inspire: { en: 'Inspire me', ar: 'ألهمني' },
    msg_note: { en: 'We print it on the first page exactly as you write it, so please check names and spelling.', ar: 'نطبعها في الصفحة الأولى كما تكتبها تمامًا، لذا يرجى التأكد من الأسماء والإملاء' },
    msg_cancel: { en: "Keep the story's own message instead", ar: 'استخدم رسالة القصة الأصلية بدلًا من ذلك' },
    msg_yours: { en: 'Your message', ar: 'رسالتك' },
    msg_none: { en: "No personal message yet, we'll write a warm one for {name}", ar: 'لا توجد رسالة شخصية بعد، سنكتب رسالة دافئة لـ{name}' },
    msg_add: { en: 'Add your own message', ar: 'أضف رسالتك' },
    msg_edit: { en: 'Edit message', ar: 'عدّل الرسالة' },
    msg_save: { en: 'Save message', ar: 'احفظ الرسالة' },
    msg_close: { en: 'Cancel', ar: 'إلغاء' },
    msg_use_ours: { en: "Remove it and let Hikaya write one", ar: 'احذفها ودع حكاية تكتب الرسالة' },
    msg_row: { en: 'First-page message', ar: 'رسالة الصفحة الأولى' },
    msg_ours_short: { en: "We'll write one for {name}", ar: 'سنكتب رسالة لـ{name}' },
    msg_fix_cart: { en: "The first-page message on one of your books isn't in the book's language. Please edit it in your cart, it only takes a moment.", ar: 'رسالة الصفحة الأولى في أحد كتبك ليست بلغة الكتاب، يرجى تعديلها من سلة التسوق، الأمر لا يستغرق سوى لحظة' },
    msg_fix_link: { en: 'Edit in cart', ar: 'عدّل في السلة' },
    msg_err_ar: { en: 'This book is in Arabic, so the message must be written in Arabic too', ar: 'هذا الكتاب بالعربية، لذا يجب أن تكون الرسالة بالعربية أيضًا' },
    msg_err_en: { en: 'This book is in English, so the message must be written in English too', ar: 'هذا الكتاب بالإنجليزية، لذا يجب أن تكون الرسالة بالإنجليزية أيضًا' },
    st_msg_d: { en: 'This story opens with a message to your child. Want to write your own?', ar: 'تبدأ هذه القصة برسالة إلى طفلك، هل تحب أن تكتب رسالتك الخاصة؟' },
    st_msg_btn: { en: 'Personalise the message', ar: 'خصّص الرسالة' },
    news_t: { en: 'Join our mailing list', ar: 'انضم إلى قائمتنا البريدية' },
    news_d: { en: 'Be the first to hear about new stories, plus Eid, Ramadan and back-to-school editions. Just a few emails a year. Unsubscribe anytime.', ar: 'كن أول من يعرف بالقصص الجديدة وإصدارات العيد ورمضان والعودة إلى المدرسة، رسائل قليلة في السنة ويمكنك إلغاء الاشتراك في أي وقت' },
    news_label: { en: 'Email address', ar: 'البريد الإلكتروني' },
    news_ph: { en: 'Enter your email', ar: 'أدخل بريدك الإلكتروني' },
    news_btn: { en: 'Subscribe', ar: 'اشترك' },
    news_bad: { en: 'Please enter a valid email address.', ar: 'يرجى إدخال بريد إلكتروني صحيح' },
    news_sending: { en: 'Signing you up…', ar: 'جارٍ تسجيلك…' },
    news_ok: { en: "You're on the list. Check your inbox for a welcome note.", ar: 'تم تسجيلك، ستجد رسالة ترحيب في بريدك' },
    news_err: { en: 'Something went wrong. Please try again.', ar: 'حدث خطأ ما، يرجى المحاولة مرة أخرى' },
    name_err: { en: 'Please use letters only (no numbers or symbols), up to 20 characters.', ar: 'يرجى استخدام الحروف فقط (بدون أرقام أو رموز) وبحد أقصى 20 حرفًا' },
  };
  /* Book-language rules, photo permission, checkout confirmations and one-box order tracking (Oct 2026) */
  T.bl = {
    name_in_book: { en: 'Name printed in the book:', ar: 'الاسم المطبوع في الكتاب:' },
    change: { en: 'Change', ar: 'تغيير' },
    nm_title: { en: 'How should we write the name in the book?', ar: 'كيف نكتب الاسم في الكتاب؟' },
    nm_sub: { en: 'The book is in {lang}, so the name has to be written in {lang} too. We suggested a spelling below. Please check it carefully: it is printed exactly like this on every page.', ar: 'الكتاب باللغة {lang}، لذلك يجب كتابة الاسم باللغة {lang} أيضًا، اقترحنا لك طريقة كتابة أدناه، يرجى التأكد منها جيدًا لأنها ستُطبع هكذا تمامًا في كل صفحة' },
    nm_label: { en: '{name} in {lang}', ar: '{name} باللغة {lang}' },
    nm_loading: { en: 'Suggesting a spelling…', ar: 'جارٍ اقتراح طريقة الكتابة…' },
    nm_suggested: { en: 'Suggested spelling. You can change it.', ar: 'هذا اقتراح، ويمكنك تعديله' },
    nm_type: { en: 'Please type the name in {lang}.', ar: 'يرجى كتابة الاسم باللغة {lang}' },
    nm_err: { en: 'Please write the name using {lang} letters only.', ar: 'يرجى كتابة الاسم بحروف اللغة {lang} فقط' },
    nm_ok: { en: 'Confirm name', ar: 'تأكيد الاسم' },
    nm_cancel: { en: 'Keep the book in the other language', ar: 'إبقاء الكتاب باللغة الأخرى' },
    nm_cancel_to: { en: 'Keep the book in {lang}', ar: 'إبقاء الكتاب باللغة {lang}' },
    err_name: { en: 'Please confirm how the name should be written in the book language.', ar: 'يرجى تأكيد طريقة كتابة الاسم بلغة الكتاب' },
    err_msg_ar: { en: 'The book is in Arabic, so the first-page message must be written in Arabic too. Please rewrite it in Arabic, or use "Inspire me".', ar: 'الكتاب باللغة العربية، لذلك يجب أن تكون رسالة الصفحة الأولى بالعربية أيضًا، يرجى كتابتها بالعربية أو استخدام «ألهمني»' },
    err_msg_en: { en: 'The book is in English, so the first-page message must be written in English too. Please rewrite it in English, or use "Inspire me".', ar: 'الكتاب باللغة الإنجليزية، لذلك يجب أن تكون رسالة الصفحة الأولى بالإنجليزية أيضًا، يرجى كتابتها بالإنجليزية أو استخدام «ألهمني»' },
    photo_consent: { en: "I authorise Hikaya by Maison Jaber to use the photo(s) I upload only to create my child's personalised book. They will not be used for any other purpose, and they are automatically deleted from our records 15 days after delivery.", ar: 'أوافق على أن تستخدم حكاية من ميزون جابر الصور التي أرفعها فقط لإنشاء كتاب طفلي المخصص، ولن تُستخدم لأي غرض آخر، وتُحذف تلقائيًا من سجلاتنا بعد 15 يومًا من التوصيل' },
    photo_ok_row: { en: 'Photo use', ar: 'استخدام الصورة' },
    photo_ok_val: { en: 'Authorised for this book only, deleted 15 days after delivery', ar: 'لهذا الكتاب فقط، وتُحذف بعد 15 يومًا من التوصيل' },
    approval: { en: "My order details are correct. The book will be printed exactly as entered.", ar: 'تفاصيل طلبي صحيحة، وسيُطبع الكتاب كما أدخلتها تمامًا' },
    marketing: { en: "Send me new stories and offers by email, WhatsApp or SMS.", ar: 'أرسلوا لي القصص الجديدة والعروض عبر البريد أو واتساب أو الرسائل النصية' },
    err_approval: { en: 'Please confirm that the information you shared is correct before placing the order.', ar: 'يرجى تأكيد صحة المعلومات التي شاركتها قبل إتمام الطلب' },
    err_item: { en: 'One of the books in your cart needs updating: the name and first-page message must be in the book language, and the photo permission must be given. Please remove it from your cart and create it again.', ar: 'أحد الكتب في سلتك يحتاج إلى تحديث: يجب أن يكون الاسم ورسالة الصفحة الأولى بلغة الكتاب، وأن تتم الموافقة على استخدام الصورة، يرجى حذفه من السلة وإنشاؤه من جديد' },
    trk_intro: { en: 'Enter your order number, or the email or phone number you used at checkout.', ar: 'أدخل رقم طلبك، أو البريد الإلكتروني أو رقم الهاتف الذي استخدمته عند الطلب' },
    trk_label: { en: 'Order number, email or phone', ar: 'رقم الطلب أو البريد الإلكتروني أو الهاتف' },
    trk_ph: { en: 'HK-12345678 · you@email.com · +971 50 123 4567', ar: 'HK-12345678 · you@email.com · +971 50 123 4567' },
    trk_err_empty: { en: 'Please enter your order number, email or phone number.', ar: 'يرجى إدخال رقم الطلب أو البريد الإلكتروني أو رقم الهاتف' },
    trk_err_bad: { en: 'Please enter an order number like HK-12345678, an email address, or a full phone number.', ar: 'يرجى إدخال رقم طلب مثل HK-12345678، أو بريد إلكتروني، أو رقم هاتف كامل' },
    trk_not_found: { en: 'We could not find an order with those details. Please check and try again.', ar: 'لم نجد طلبًا بهذه البيانات، يرجى التحقق والمحاولة مرة أخرى' },
    trk_count: { en: 'We found {n} orders', ar: 'وجدنا {n} طلبات' },
    trk_intro2: { en: "Enter your order number, or the email or phone number you used at checkout. We'll email you a one-time code to see your order.", ar: 'أدخل رقم طلبك، أو البريد الإلكتروني أو رقم الهاتف الذي استخدمته عند الطلب، وسنرسل لك رمزًا لمرة واحدة لعرض طلبك' },
    trk_send: { en: 'Send me a code', ar: 'أرسل لي الرمز' },
    trk_signin: { en: 'Have an account?', ar: 'لديك حساب؟' },
    trk_signin_a: { en: 'Sign in to see all your orders instantly', ar: 'سجّل الدخول لرؤية جميع طلباتك فورًا' },
    trk_sent: { en: "If we have an order with those details, we've just emailed a 6-digit code to the address used at checkout. It expires in 10 minutes.", ar: 'إذا كان لدينا طلب بهذه البيانات، فقد أرسلنا الآن رمزًا من 6 أرقام إلى البريد الإلكتروني المستخدم عند الطلب، وتنتهي صلاحيته خلال 10 دقائق' },
    trk_code_label: { en: '6-digit code', ar: 'الرمز المكوّن من 6 أرقام' },
    trk_view: { en: 'View my orders', ar: 'عرض طلباتي' },
    trk_resend: { en: 'Send a new code', ar: 'أرسل رمزًا جديدًا' },
    trk_resend_in: { en: 'Send a new code ({s}s)', ar: 'أرسل رمزًا جديدًا ({s} ث)' },
    trk_restart: { en: 'Use a different email or number', ar: 'استخدم بريدًا أو رقمًا آخر' },
    trk_nocode: { en: "No email? Check your spam folder, or message us on WhatsApp and we'll help.", ar: 'لم تصلك الرسالة؟ تحقق من مجلد الرسائل غير المرغوب فيها، أو راسلنا على واتساب وسنساعدك' },
    trk_code_err: { en: 'Please enter the 6-digit code from the email.', ar: 'يرجى إدخال الرمز المكوّن من 6 أرقام من الرسالة' },
    trk_expired: { en: 'This code has expired. Please send a new one.', ar: 'انتهت صلاحية هذا الرمز، يرجى طلب رمز جديد' },
    trk_locked: { en: 'Too many wrong codes. Please send a new one.', ar: 'تم إدخال رموز خاطئة كثيرة، يرجى طلب رمز جديد' },
    trk_wrong: { en: 'That code is not right. Please check the email and try again.', ar: 'هذا الرمز غير صحيح، يرجى التحقق من الرسالة والمحاولة مرة أخرى' },
    trk_rate: { en: 'Too many attempts. Please try again in an hour, or message us on WhatsApp.', ar: 'محاولات كثيرة، يرجى المحاولة بعد ساعة أو مراسلتنا على واتساب' },
    trk_bad_link: { en: 'This tracking link is not valid. Enter your order number, email or phone below to get a code.', ar: 'رابط التتبّع هذا غير صالح، أدخل رقم الطلب أو البريد الإلكتروني أو الهاتف أدناه للحصول على رمز' },
    trk_invoice_email: { en: 'To view the invoice, track with the email you used at checkout.', ar: 'لعرض الفاتورة، تتبّع طلبك بالبريد الإلكتروني الذي استخدمته عند الطلب' },
  };
})();
/* Look inside: page-turning book preview on story pages (Oct 2026). Arabic strings carry no full stops by brand rule. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.fb = {
    title: { en: 'Look inside the book', ar: 'تصفّح الكتاب من الداخل' },
    sub: { en: 'Turn the pages for a peek at the story. Your book is illustrated with your child as the hero.', ar: 'قلّب الصفحات لتلقي نظرة على القصة، وكتابك يُرسم وطفلك هو البطل' },
    role: { en: 'book preview', ar: 'معاينة الكتاب' },
    label: { en: 'Look inside {title}', ar: 'تصفّح قصة {title}' },
    prev: { en: 'Previous page', ar: 'الصفحة السابقة' },
    next: { en: 'Next page', ar: 'الصفحة التالية' },
    hint: { en: 'Tap or swipe to turn the page', ar: 'اضغط أو اسحب لتقليب الصفحة' },
    back: { en: 'Back cover', ar: 'الغلاف الخلفي' },
    back_alt: { en: 'Back cover of {title}', ar: 'الغلاف الخلفي لقصة {title}' },
    end: { en: 'The end', ar: 'النهاية' },
    page: { en: 'Page {n}', ar: 'الصفحة {n}' },
    open: { en: 'Look inside', ar: 'تصفّح الكتاب' },
    close: { en: 'Close preview', ar: 'إغلاق المعاينة' },
    sub2: { en: 'A peek at a few selected pages. Your book is illustrated with your child as the hero.', ar: 'نظرة على صفحات مختارة من الكتاب، وكتابك يُرسم وطفلك هو البطل' },
    hint2: { en: 'Use the arrows, swipe, or drag a page corner', ar: 'استخدم الأسهم أو اسحب الصفحة أو زاويتها' },
    show_text: { en: 'Show text', ar: 'اعرض النص' },
    hide_text: { en: 'Hide text', ar: 'أخفِ النص' },
    no_text: { en: 'No story text on this page.', ar: 'لا يوجد نص في هذه الصفحة' },
    page_of: { en: 'Sample {n} of {total}', ar: 'الصفحة {n} من {total}' },
    pages_of: { en: 'Samples {a}–{b} of {total}', ar: 'الصفحتان {a}–{b} من {total}' },
    pages: { en: 'Pages {a}–{b}', ar: 'الصفحتان {a}–{b}' },
  };
})();

/* SEO copy blocks (Nov 2026). Arabic carries no full stops (brand rule). */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.seo = {
    col_h: { en: 'Personalised storybooks, made for one child', ar: 'قصص مخصصة تُصنع لطفل واحد' },
    col_p1: { en: 'Every Hikaya book turns your child into the hero of a real story. Choose a story for their age (2–4, 4–6 or 6–8), add their first name and one photo, and we illustrate them on every page, print a square hardcover book and deliver it gift-boxed across the UAE, Saudi Arabia, Qatar, Kuwait, Bahrain and Oman. Each story comes in Arabic, English, German, French, Mandarin Chinese or Russian.',
              ar: 'كل كتاب من حكاية يجعل طفلك بطل قصة حقيقية، اختر قصة تناسب عمره من 2 إلى 4 أو من 4 إلى 6 أو من 6 إلى 8 سنوات، وأضف اسمه الأول وصورة واحدة، ونحن نرسمه في كل صفحة ونطبع كتابًا مربعًا بغلاف مقوّى ونوصله في علبة هدية إلى الإمارات والسعودية وقطر والكويت والبحرين وعُمان، وكل قصة متوفرة بالعربية أو الإنجليزية أو الألمانية أو الفرنسية أو الصينية (الماندرين) أو الروسية' },
    col_p2: { en: 'Looking for a gift? See <a href="gifts.html">personalised gift ideas</a> for birthdays, Eid and new siblings, or read our <a href="guides.html">gift guides</a>.',
              ar: 'تبحث عن هدية؟ اكتشف <a href="gifts.html">أفكار الهدايا المخصصة</a> لأعياد الميلاد والعيد والمولود الجديد، أو اقرأ <a href="guides.html">أدلة الهدايا</a>' },
  };
})();


/* Order recovery + sibling bundles (Nov 2026). Arabic carries no full stops (brand rule).
   {two} / {three} / {save2} / {save3} are filled in with the visitor's local prices by the page. */
(function () {
  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};
  T.rec = {
    optin: { en: "Email me a private link to finish this order if I'm interrupted. One email only, never includes photos.", ar: 'أرسلوا لي رابطًا خاصًا لإكمال الطلب إذا انقطعت، رسالة واحدة فقط ولا تتضمن أي صور' },
    restoring: { en: 'Bringing back your saved order…', ar: 'جارٍ استرجاع طلبك المحفوظ…' },
    restored: { en: 'Welcome back! Your saved order is in your cart, ready to finish.', ar: 'أهلًا بعودتك! طلبك المحفوظ في سلتك وجاهز لإكماله' },
    expired: { en: "This link has expired, so the saved order is no longer available. You can create the story again in a few minutes.", ar: 'انتهت صلاحية هذا الرابط ولم يعد الطلب المحفوظ متاحًا، ويمكنك إنشاء القصة من جديد خلال دقائق' },
    completed: { en: 'Good news: this order has already been placed. You can follow it from Track order.', ar: 'خبر جميل: تم تقديم هذا الطلب بالفعل، ويمكنك متابعته من صفحة تتبّع الطلب' },
    not_found: { en: "We couldn't find that saved order. It may have expired or already been completed.", ar: 'لم نجد هذا الطلب المحفوظ، ربما انتهت صلاحيته أو اكتمل بالفعل' },
  };
  T.sib = {
    eyebrow: { en: 'For brothers & sisters', ar: 'للإخوة والأخوات' },
    title: { en: 'Two little heroes. Two unforgettable stories.', ar: 'بطلان صغيران وحكايتان لا تُنسيان' },
    sub: { en: 'Create a personalised adventure for each child and enjoy 10% off when ordering two books, or 15% off three or more.', ar: 'اصنع حكاية خاصة لكل طفل واستمتع بخصم 10٪ عند طلب كتابين أو 15٪ عند طلب ثلاثة كتب أو أكثر' },
    two: { en: '2 books', ar: 'كتابان' },
    three: { en: '3 books', ar: '3 كتب' },
    save: { en: 'You save {amount}', ar: 'توفّر {amount}' },
    each: { en: 'Each child gets their own story, name, photo and message.', ar: 'لكل طفل قصته واسمه وصورته ورسالته الخاصة' },
    free_del: { en: 'Free delivery across the UAE.', ar: 'توصيل مجاني داخل الإمارات' },
    cta: { en: 'Create a Story for Each Child', ar: 'اصنع قصة لكل طفل' },
    pz_hint: { en: 'Ordering for siblings too? 2 books {two} in total, 3 books {three}. Add the next child after this one.', ar: 'تطلب للإخوة أيضًا؟ كتابان بـ {two} إجمالًا و3 كتب بـ {three}، أضف الطفل التالي بعد هذا الكتاب' },
    pz_next: { en: 'Book {n} for your family: the bundle saving is applied in your cart.', ar:'الكتاب رقم {n} لعائلتك: يُطبّق خصم الباقة في سلتك' },
  };
  /* Photo step (Nov 2026): privacy card, add the photo after ordering, save my progress by email. */
  T.ph = {
    card_t: { en: "Your child's photo is safe with us", ar: 'صورة طفلك في أمان معنا' },
    c1: { en: 'Used only to illustrate their book, never for ads or anything else', ar: 'نستخدمها فقط لرسم كتابه، ولا تُستخدم أبدًا في الإعلانات أو لأي غرض آخر' },
    c2: { en: 'Stored privately, never made public or sold', ar: 'تُحفظ بشكل خاص، ولا تُنشر ولا تُباع أبدًا' },
    c3: { en: 'Deleted automatically 15 days after delivery', ar: 'تُحذف تلقائيًا بعد 15 يومًا من التوصيل' },
    c_more: { en: 'Read our privacy policy', ar: 'اقرأ سياسة الخصوصية' },
    later_link: { en: 'No good photo right now? Add it after ordering', ar: 'ليس لديك صورة مناسبة الآن؟ أضفها بعد الطلب' },
    later_t: { en: "You'll add the photo after ordering", ar: 'ستضيف الصورة بعد الطلب' },
    later_d: { en: "Once your order is placed, we'll email you a private link to upload {name}'s photo. We start illustrating as soon as it arrives, so the sooner the better.", ar: 'بعد إتمام الطلب سنرسل لك رابطًا خاصًا بالبريد لرفع صورة {name}، ونبدأ الرسم فور وصولها، فكلما أسرعت كان أفضل' },
    later_undo: { en: 'Add the photo now instead', ar: 'أضف الصورة الآن بدلًا من ذلك' },
    later_row: { en: 'Added after ordering', ar: 'تُضاف بعد الطلب' },
    later_sum: { en: 'Photo after ordering', ar: 'الصورة بعد الطلب' },
    later_use: { en: 'Asked when you upload it', ar: 'نطلب موافقتك عند رفعها' },
    save_link: { en: 'Not ready yet? Email me a link to finish later', ar: 'لست جاهزًا الآن؟ أرسلوا لي رابطًا لأكمل لاحقًا' },
    save_ph: { en: 'Your email', ar: 'بريدك الإلكتروني' },
    save_btn: { en: 'Send link', ar: 'أرسل الرابط' },
    save_note: { en: "We'll only use your email to send this link. Photos aren't saved.", ar: 'نستخدم بريدك فقط لإرسال هذا الرابط، ولا نحفظ الصور' },
    save_ok: { en: 'Sent! Check your inbox for a link to pick up where you left off.', ar: 'تم الإرسال، تحقق من بريدك لتجد رابطًا تكمل به من حيث توقفت' },
    save_err: { en: "We couldn't send it. Please check the email and try again.", ar: 'تعذّر الإرسال، تحقق من البريد وحاول مرة أخرى' },
    save_sending: { en: 'Sending…', ar: 'جارٍ الإرسال…' },
    save_opt: { en: 'Also send me Hikaya offers and new stories', ar: 'أرسلوا لي أيضًا عروض حكاية والقصص الجديدة' },
    save_note2: { en: "We'll email you this link and may check in once to help you finish. Photos aren't saved.", ar: 'نرسل لك هذا الرابط بالبريد، وقد نتواصل معك مرة واحدة لمساعدتك على الإكمال، ولا نحفظ الصور' },
    resumed_local: { en: "Welcome back! We kept what you typed last time. Add the photo to continue.", ar: 'أهلًا بعودتك، احتفظنا بما كتبته في المرة السابقة، أضف الصورة لتكمل' },
    resumed: { en: "Welcome back! We've filled in what you saved. Add the photo to continue.", ar: 'أهلًا بعودتك، أكملنا ما حفظته، أضف الصورة لتكمل' },
    from_preview: { en: "We've added the photo you used for the free cover. You can change it if you like.", ar: 'أضفنا الصورة التي استخدمتها للغلاف المجاني، ويمكنك تغييرها إن أردت' },
    od_t: { en: "One more step: add {name}'s photo", ar: 'خطوة أخيرة: أضف صورة {name}' },
    od_d: { en: "We start illustrating as soon as it arrives. We've emailed you this link too.", ar: 'نبدأ الرسم فور وصولها، وأرسلنا لك هذا الرابط بالبريد أيضًا' },
    od_btn: { en: 'Add the photo now', ar: 'أضف الصورة الآن' },
    cart_meta: { en: "Photo: you'll add it after ordering", ar: 'الصورة: تضيفها بعد الطلب' },
  };
  /* Cart: reopen a book to change its details (Nov 2026). */
  T.ce = {
    edit: { en: 'Edit details', ar: 'تعديل التفاصيل' },
    edit_aria: { en: 'Edit this book', ar: 'تعديل هذا الكتاب' },
  };
  // Completely Customised Story (Nov 2026)
  T.cs = {
    st: { en: 'Your story', ar: 'قصتكم' },
    wz_t: { en: 'Your story idea', ar: 'فكرة قصتكم' },
    wz_s: { en: 'Write a short brief and add any characters you want in it.', ar: 'اكتبوا فكرة مختصرة وأضيفوا من تريدون من الشخصيات' },
    brief_t: { en: 'Brief of the story (optional)', ar: 'فكرة القصة باختصار (اختياري)' },
    brief_d: { en: 'Tell us what the story should be about: the idea, the places, a special moment or a lesson. A few sentences is enough, we write and illustrate the full book from it. Not sure yet? Leave it empty and we will reach out to you on WhatsApp or email for the details.', ar: 'أخبرونا عمّا تحكيه القصة: الفكرة، والأماكن، ولحظة مميزة أو قيمة تحبون أن يتعلمها طفلكم، بضع جمل تكفي، ونكتب ونرسم الكتاب كاملاً منها، لم تقرروا بعد؟ اتركوها فارغة وسنتواصل معكم عبر واتساب أو البريد الإلكتروني لمعرفة التفاصيل' },
    brief_ph: { en: 'e.g. Adam goes camping in the desert with his grandpa, they get lost looking for a shooting star, and find their way home by following the camel tracks.', ar: 'مثلاً: يذهب آدم في رحلة تخييم إلى الصحراء مع جدّه، يضيعان وهما يبحثان عن شهاب، ثم يجدان طريق العودة باتباع آثار الجِمال' },
    chars_t: { en: 'Characters in the story (optional)', ar: 'شخصيات القصة (اختياري)' },
    chars_d: { en: 'Add anyone you want in the book: family, friends, a teacher, even a pet. Add as many as you like. A photo is optional, without one we illustrate them for you.', ar: 'أضيفوا من تحبون في الكتاب: العائلة، أو الأصدقاء، أو المعلّمة، أو حتى حيوانكم الأليف، وبالعدد الذي تريدون، الصورة اختيارية، ومن دونها نرسم الشخصية لكم' },
    add: { en: 'Add a character', ar: 'أضيفوا شخصية' },
    consent: { en: 'I confirm I have permission to use these photos, to create this book only. They are deleted automatically 15 days after delivery.', ar: 'أؤكد أن لدي إذناً باستخدام هذه الصور لصنع هذا الكتاب فقط، وتُحذف تلقائياً بعد 15 يوماً من التوصيل' },
    name_ph: { en: 'Name (e.g. Layla)', ar: 'الاسم (مثلاً: ليلى)' },
    name_aria: { en: 'Character name', ar: 'اسم الشخصية' },
    rel_ph: { en: 'Who are they? (e.g. big sister, our cat)', ar: 'من هي؟ (مثلاً: الأخت الكبرى، قطتنا)' },
    rel_aria: { en: 'Who they are', ar: 'من هي الشخصية' },
    ph_add: { en: 'Add a photo (optional)', ar: 'أضيفوا صورة (اختياري)' },
    ph_change: { en: 'Change photo', ar: 'تغيير الصورة' },
    ph_checking: { en: 'Checking photo…', ar: 'نتحقق من الصورة…' },
    ph_ok: { en: 'Photo added ✓', ar: 'تمت إضافة الصورة ✓' },
    ph_kept: { en: 'Photo saved ✓', ar: 'الصورة محفوظة ✓' },
    ph_none: { en: 'No photo: we illustrate them for you', ar: 'من دون صورة: نرسمها لكم' },
    ph_bad: { en: "This photo didn't pass our check. Try another one.", ar: 'لم تنجح هذه الصورة في التحقق، جرّبوا صورة أخرى' },
    remove: { en: 'Remove', ar: 'حذف' },
    need_name: { en: 'Please add a name for each character, or remove the empty row.', ar: 'أضيفوا اسماً لكل شخصية، أو احذفوا السطر الفارغ' },
    need_photo: { en: "One of the photos didn't pass our check. Please choose another photo, or remove it.", ar: 'إحدى الصور لم تنجح في التحقق، اختاروا صورة أخرى أو احذفوها' },
    need_consent: { en: 'Please tick the photo permission box above.', ar: 'يرجى تأكيد إذن استخدام الصور في الأعلى' },
    msg_req: { en: 'A welcome note is required for a customised story.', ar: 'رسالة الترحيب مطلوبة في القصة المخصّصة' },
    sum_brief: { en: 'Brief added', ar: 'تمت إضافة الفكرة' },
    sum_nobrief: { en: "We'll contact you for the details", ar: 'سنتواصل معكم لمعرفة التفاصيل' },
    sum_chars: { en: '{n} characters', ar: 'عدد الشخصيات: {n}' },
    row_brief: { en: 'Story brief', ar: 'فكرة القصة' },
    row_chars: { en: 'Characters', ar: 'الشخصيات' },
    row_none: { en: 'Just the main character', ar: 'الشخصية الرئيسية فقط' },
    row_note: { en: 'Welcome note', ar: 'رسالة الترحيب' },
    cart_brief: { en: 'Your story brief added', ar: 'تمت إضافة فكرة القصة' },
    cart_chars: { en: '{n} extra characters', ar: 'عدد الشخصيات الإضافية: {n}' },
    card_badge: { en: 'Written & illustrated for a child, a grown-up or a couple', ar: 'نكتبها ونرسمها خصيصًا لطفل أو لشخص بالغ أو لزوجين' },
    for_all: { en: 'For children, grown-ups, couples and families', ar: 'للأطفال والكبار والأزواج والعائلات' },
    pdp_what: { en: 'One price for everything: we write the script around your story and your people, for a child, a grown-up, a couple or a family, design every page, then print, gift-box and deliver it', ar: 'سعر واحد يشمل كل شيء: نكتب النص حول قصتكم وأحبّتكم، لطفل أو لشخص بالغ أو لزوجين أو لعائلة، ونصمّم كل صفحة، ثم نطبعها ونغلّفها في علبة هدية ونوصلها' },
    pdp_upsell: { en: 'Want a story written from scratch instead? Completely Customised Story · {price}', ar: 'تريد قصة تُكتب من البداية؟ القصة المخصّصة بالكامل · {price}' },
    pdp_brief: { en: 'Your story idea', ar: 'فكرة قصتكم' },
    pdp_brief_d: { en: 'Share your idea and we write the whole story from it. Not sure yet? Leave it empty and we will contact you for the details.', ar: 'شاركونا فكرتكم ونكتب القصة كاملة منها، ولم تقرروا بعد؟ اتركوها فارغة وسنتواصل معكم للتفاصيل' },
    pdp_note_d: { en: 'This story opens with your own welcome note to the person it is for, which you write when you personalise it.', ar: 'تبدأ هذه القصة برسالة ترحيب منكم لمن تهدونه الكتاب، تكتبونها عند تخصيص القصة' },
    pdp_note_btn: { en: 'Start your story', ar: 'ابدؤوا قصتكم' },
    st_t: { en: 'Choose the look', ar: 'اختاروا شكل القصة' },
    st_real: { en: 'Real look', ar: 'الشكل الواقعي' },
    st_toon: { en: '3D cartoon', ar: 'كرتون ثلاثي الأبعاد' },
    st_real_d: { en: 'Painted in our signature real look, with characters that look true to life.', ar: 'برسومات بأسلوبنا الواقعي المميز، وشخصيات تشبه الحقيقة' },
    st_toon_d: { en: 'Every character in the story, children and grown-ups alike, becomes an adorable 3D cartoon character. Any photos you share are only used to capture their likeness.', ar: 'تتحوّل كل شخصيات القصة، صغارًا وكبارًا، إلى شخصيات كرتونية ثلاثية الأبعاد رائعة، ونستخدم الصور التي تشاركونها فقط لالتقاط ملامحهم' },
    row_style: { en: 'Look', ar: 'شكل القصة' },
    cart_toon: { en: '3D cartoon story', ar: 'قصة كرتونية ثلاثية الأبعاد' },
    cart_real: { en: 'Real-look story', ar: 'قصة بالشكل الواقعي' },
    upsell_1_cs: { en: 'Add one more story and get 10% off each of your 2 stories. The Customised Story keeps its own price.', ar: 'أضيفوا قصة أخرى واحصلوا على خصم 10% على كل قصة من القصتين، وتبقى القصة المخصّصة بسعرها الخاص' },
    pdp_chars: { en: 'Any characters you like', ar: 'الشخصيات التي تحبونها' },
    pdp_chars_d: { en: 'Add as many people (or pets) as you want, with or without a photo.', ar: 'أضيفوا من تريدون من الأشخاص أو الحيوانات الأليفة، مع صورة أو من دونها' },
  };
})();
