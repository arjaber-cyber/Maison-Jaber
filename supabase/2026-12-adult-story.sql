-- Adult storybook "Your Story, Your Way" (25 Dec 2026). Run AFTER the site deploy that adds hikaya/your-story.html,
-- because older site code would list it among the children's stories.
-- Rollback: update stories set active = false where slug = 'your-story-your-way';
insert into stories (slug, title, title_ar, theme, collection, age_ranges, age_bands, description, premise, card_note, moments, occasions,
  cover_gradient, cover_image_url, cartoon_cover_url, cartoon_option, custom_story, no_discount, fixed_price_aed, featured, active, sort_order)
values ('your-story-your-way', 'Your Story, Your Way', 'قصتكم على طريقتكم', 'adventure', 'Family', '', '{}',
  'A hardcover storybook written and illustrated from scratch from your own memories, for someone you love.',
  '{"en":"Tell us your story and we write, illustrate and print it as a hardcover book about someone you love.","ar":"احكوا لنا قصتكم ونحن نكتبها ونرسمها ونطبعها في كتاب عن شخص تحبونه"}',
  '{"en":"Written from your memories","ar":"تُكتب من ذكرياتكم"}', '{family}', '{justbecause}', 'adventure',
  'https://maison-jaber.com/story-assets/your-story-your-way/cover.jpg', 'https://maison-jaber.com/story-assets/your-story-your-way/cover-3d.jpg',
  true, true, true, 199, false, true, 60);
