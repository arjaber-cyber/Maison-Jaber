-- QA 8 Dec 2026: database tidy-ups flagged by Supabase's advisor. NOT applied automatically; run in the
-- Supabase SQL editor when convenient (safe: each pair of indexes is identical, one copy stays).
drop index if exists public.orders_email_lower_idx;      -- identical to orders_email_idx
drop index if exists public.site_events_created_idx;     -- identical to site_events_created_at_idx
-- Faster row-level security checks on profiles (same rules, evaluated once per query).
alter policy "Users can view their own profile" on public.profiles using ((select auth.uid()) = id);
alter policy "Users can update their own profile" on public.profiles using ((select auth.uid()) = id);
-- Also in the dashboard: Authentication > Settings > turn on "Leaked password protection".
