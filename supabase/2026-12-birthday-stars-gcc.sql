-- Birthday Stars, second round (2 Jan 2027): GCC customers, several children in one go with name and boy/girl, no automatic deletion.
-- NOT APPLIED YET: run together with the deploy. name_key: the same child entered twice counts once; twins have different names.
alter table public.birthday_entries alter column delete_after drop not null;
alter table public.birthday_entries add column if not exists child_name text check (char_length(child_name) between 2 and 40);
alter table public.birthday_entries add column if not exists child_gender text check (child_gender in ('boy','girl'));
alter table public.birthday_entries add column if not exists name_key text generated always as (lower(child_name)) stored;
drop index if exists public.birthday_entries_once;
create unique index birthday_entries_once on public.birthday_entries (is_test, phone, kind, birth_month, child_age, name_key) nulls not distinct;
update public.birthday_settings set rules_version = 'draft-2027-01-02', updated_at = now() where id = 1;
