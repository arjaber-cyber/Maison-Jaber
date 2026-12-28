-- Hikaya Birthday Stars (28 Dec 2026): monthly free draw. Server-only tables (RLS on, no policies).
-- birthday_settings.state: 'review' = page opens only with ?key=<review_key>, entries are saved as tests;
--                          'live'   = open to everyone;  'closed' = shows the closed message.
-- child_on: children's entries (parent enters) can be switched off on their own. No child's name is ever stored.
create table if not exists public.birthday_settings (
  id int primary key default 1 check (id = 1),
  state text not null default 'review' check (state in ('review','live','closed')),
  child_on boolean not null default true,
  rules_version text not null default 'draft-2026-12-28',
  review_key text not null default replace(gen_random_uuid()::text, '-', ''),
  updated_at timestamptz not null default now()
);
insert into public.birthday_settings (id) values (1) on conflict do nothing;

create table if not exists public.birthday_entries (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  kind text not null check (kind in ('self','child')),
  parent_name text not null,
  phone text not null,
  child_age int check (child_age between 0 and 17),
  birth_month int check (birth_month between 1 and 12),
  offers boolean not null default false,
  lang text not null default 'en' check (lang in ('en','ar')),
  rules_version text not null,
  agreed_at timestamptz not null default now(),
  is_test boolean not null default false,
  delete_after date not null,
  created_at timestamptz not null default now(),
  check (kind = 'child' or child_age is null)
);
-- Same person + same birthday counts once per draw (a double tap returns the same entry).
create unique index if not exists birthday_entries_once on public.birthday_entries (is_test, phone, kind, birth_month, coalesce(child_age, -1));
create index if not exists birthday_entries_delete on public.birthday_entries (delete_after);
alter table public.birthday_settings enable row level security;
alter table public.birthday_entries enable row level security;
revoke all on public.birthday_settings, public.birthday_entries from anon, authenticated;
