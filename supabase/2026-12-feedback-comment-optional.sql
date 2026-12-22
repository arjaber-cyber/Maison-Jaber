-- Ratings alone are fine: the comment is optional (applied 22 Dec 2026).
alter table public.customer_feedback alter column comment drop not null;
