-- One feedback reminder per order (Dec 2026). Running this switches the reminder on.
alter table public.orders add column if not exists review_reminded_at timestamptz;
