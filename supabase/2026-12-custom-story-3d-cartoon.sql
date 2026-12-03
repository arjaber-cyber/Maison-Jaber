-- Completely Customised Story: Real look / 3D cartoon choice (3 Dec 2026).
-- Applied to production via Supabase on 3 Dec 2026 (safe before deploy: older site code ignores these columns).
alter table stories add column if not exists cartoon_option boolean not null default false;
alter table stories add column if not exists cartoon_cover_url text;
update stories set cartoon_option = true,
  cartoon_cover_url = 'https://maison-jaber.com/story-assets/completely-customised-story/cover-3d.jpg'
where slug = 'completely-customised-story';
