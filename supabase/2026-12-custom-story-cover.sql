-- Completely Customised Story product photo (2 Dec 2026).
-- Run in Supabase right AFTER this branch is live on main, so the site never points at a file that isn't deployed yet.
-- Arabic visitors fall back to this English cover (no cover_image_url_ar set).
update stories
   set cover_image_url = 'https://maison-jaber.com/story-assets/completely-customised-story/cover.jpg'
 where slug = 'completely-customised-story';
