-- One feedback reminder per order (Dec 2026). Running this switches the reminder on.
alter table public.orders add column if not exists review_reminded_at timestamptz;

-- The comment is optional (ratings alone are fine).
alter table public.customer_feedback alter column comment drop not null;
