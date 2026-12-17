-- Hikaya: ChatGPT Ads (OpenAI Conversions API) send log, Dec 2026.
-- Used by netlify/functions/_openai.js (writes), openai-capi-sweep.js (retries failed orders)
-- and openai-capi-check.js (admin status). NOT applied yet: apply before switching OPENAI_CAPI_LIVE=1.
-- Additive only: one new table, nothing existing is changed.
--
-- One row per (event_type, event_id). No customer data: no email, phone, name, address, child details,
-- oppref or obref values. Only the order number, the amount sent, the outcome and a short error code.

create table if not exists public.openai_capi_events (
  event_type     text not null check (event_type in ('order_created','lead_created')),
  event_id       text not null,                 -- order number for orders; lead_ct_… / lead_nl_… for leads
  order_number   text,
  lead_kind      text,                          -- contact | newsletter | welcome_popup
  status         text not null check (status in ('validated','sent','failed','rejected')),
  validate_only  boolean not null default true,
  attempts       integer not null default 0,
  http_status    integer,
  last_error     text,
  amount_minor   bigint,
  currency       text,
  has_oppref     boolean not null default false,
  event_ts       timestamptz,                   -- the conversion time sent as timestamp_ms (reused on retries)
  sent_at        timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (event_type, event_id)
);

-- Service role only (Netlify functions). No policies = no access for anon / authenticated.
alter table public.openai_capi_events enable row level security;
revoke all on public.openai_capi_events from public, anon, authenticated;

create index if not exists openai_capi_events_status_idx on public.openai_capi_events (status, updated_at);
