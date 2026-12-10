-- Hikaya SEO / audience expansion (Dec 2026). RUN AT DEPLOY TIME, not before:
-- the story text lives in the database, so this goes live the moment it runs (no Netlify deploy needed).
--
-- The Completely Customised Story's short texts still say "with your child as the hero". Now that the
-- order form lets customers choose a child, a grown-up, a couple or a family, they should say "anyone".
-- Arabic without full stops (brand rule).
--
-- Rollback: the previous values are in the comments at the bottom.

update stories
set premise = jsonb_build_object(
      'en', 'Your idea, your people, your story. Tell us what the book should be about, add anyone you want in it, and we write and illustrate a one-of-a-kind book from scratch, for a child, a grown-up, a couple or a whole family.',
      'ar', 'فكرتكم، وأحبّتكم، وقصتكم أنتم، أخبرونا عمّا تريدون أن يحكيه الكتاب، وأضيفوا من تحبّون من الشخصيات، ونكتب ونرسم لكم كتابًا فريدًا من الصفر لطفل أو لشخص بالغ أو لزوجين أو لعائلة كاملة'),
    card_note = jsonb_build_object(
      'en', 'Written from scratch for anyone you love',
      'ar', 'تُكتب من الصفر لمن تحبّون'),
    description = 'Your own story idea, written and illustrated from scratch for a child, a grown-up, a couple or a family.'
where slug = 'completely-customised-story';

-- Previous values (rollback):
--   premise.en  = 'Your idea, your people, your story. Tell us what you would like the story to be about, add anyone you want in it, and we write and illustrate a one-of-a-kind book from scratch with your child as the hero.'
--   premise.ar  = 'فكرتكم، وأحبّتكم، وقصتكم أنتم، أخبرونا عمّا تريدون أن تحكيه القصة، وأضيفوا من تحبّون من الشخصيات، ونكتب ونرسم لكم كتاباً فريداً من الصفر بطله طفلكم'
--   card_note   = {"en": "Written from scratch for your child", "ar": "تُكتب من الصفر لطفلكم"}
--   description = 'Your own story idea, written and illustrated from scratch with your child as the hero.'
