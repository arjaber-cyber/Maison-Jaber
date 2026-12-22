-- One feedback reminder per order (Dec 2026). NOT applied yet: running this switches the reminder on,
-- and the next 08:00 (Dubai) run sends it to every delivered order asked 5-60 days ago with no feedback.
alter table public.orders add column if not exists review_reminded_at timestamptz;
