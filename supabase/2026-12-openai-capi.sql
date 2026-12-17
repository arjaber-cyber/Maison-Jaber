-- Hikaya: ChatGPT Ads (OpenAI Conversions API) send log, Dec 2026.
-- Used by netlify/functions/_openai.js (writes), openai-capi-sweep.js (retries failed orders)
-- and openai-capi-check.js (admin status). NOT applied yet: apply before switching OPENAI_CAPI_LIVE=1.
-- Additive only: one new table, nothing existing is changed.
--
-- One row per (event_type, event_id) = the dedup key OpenAI uses, so a retry can never become a second conversion.
-- Orders: no customer data at all (the order is rebuilt from public.orders on retry). Leads: a short-lived
-- retry_payload only while a send has failed (see below). Never child details, names, messages or addresses.

create table if not exists public.openai_capi_events (
  -- Kept apart on purpose: order_created = confirmed paid purchase; lead_created = contact-form enquiry;
  -- newsletter_signup = new subscriber (sent to OpenAI as a custom event, never as a lead or a purchase).
  event_type     text not null check (event_type in ('order_created','lead_created','newsletter_signup')),
  event_id       text not null,                 -- order number / lead_ct_… (enquiry) / nl_… (newsletter)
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
  retry_payload  jsonb,                         -- enquiries / newsletter only, and only while status = 'failed': the exact event to resend
                                                -- (hashed email, oppref, IP / browser; no name or message). Cleared once
                                                -- sent, rejected, or 7 days old (the API's limit) by openai-capi-sweep.
  sent_at        timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  primary key (event_type, event_id)
);

-- Service role only (Netlify functions). No policies = no access for anon / authenticated.
alter table public.openai_capi_events enable row level security;
revoke all on public.openai_capi_events from public, anon, authenticated;

create index if not exists openai_capi_events_status_idx on public.openai_capi_events (status, updated_at);
