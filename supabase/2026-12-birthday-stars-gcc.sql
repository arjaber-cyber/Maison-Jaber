-- Birthday Stars, second round (28 Dec 2026): GCC customers, several children in one go, no automatic deletion.
-- twin: 1, 2, ... for children of the same parent with the same age and birthday month, so twins count as two.
alter table public.birthday_entries alter column delete_after drop not null;
alter table public.birthday_entries add column if not exists twin int not null default 1 check (twin between 1 and 8);
drop index if exists public.birthday_entries_once;
create unique index birthday_entries_once on public.birthday_entries (is_test, phone, kind, birth_month, child_age, twin) nulls not distinct;
update public.birthday_settings set rules_version = 'draft-2026-12-28b', updated_at = now() where id = 1;
