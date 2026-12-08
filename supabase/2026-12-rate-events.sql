-- 8 Dec 2026 security fix: shared rate-limit log used by netlify/functions/_rateLimit.js
-- (admin wrong-password lockout, and per-visitor caps on the public AI endpoints).
-- Server-only: RLS on with no policies, so only the service-role key can read or write it.
-- Rows are hashed keys only (no raw IPs) and are tidied after 2 days.
create table if not exists public.rate_events (
  id bigserial primary key,
  bucket text not null,
  key_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_lookup_idx on public.rate_events (bucket, key_hash, created_at);
create index if not exists rate_events_created_idx on public.rate_events (created_at);
alter table public.rate_events enable row level security;
revoke all on public.rate_events from anon, authenticated;
