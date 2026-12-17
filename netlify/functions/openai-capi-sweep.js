// netlify/functions/openai-capi-sweep.js
//
// ChatGPT Ads safety net (Dec 2026). Every 2 hours (netlify.toml): re-sends order_created for confirmed paid
// orders whose Conversions API call failed (timeout, network, OpenAI 5xx / 429) or never ran (the function
// stopped between "paid" and the call), and enquiry (lead_created) / newsletter_signup events whose send failed
// (the stored event, unchanged).
// Same event id every time (order number / lead id), so OpenAI keeps one; the log's primary key is that id too.
//
// Never resends an order that was 'sent' or 'rejected' (a payload problem a retry won't fix: see
// openai-capi-check), or 'validated' (dry-run period; not back-filled). Orders older than 7 days are skipped
// (the API's limit). Does nothing until OPENAI_PIXEL_ID + OPENAI_CAPI_KEY are set and the log table
// (supabase/2026-12-openai-capi.sql) exists.

const { enabled, sendOrderCreated, orderEligible, retryLead } = require('./_openai');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const H = () => ({ apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` });
const MAX_ATTEMPTS = 5;
const PER_RUN = 20;

async function run() {
  if (!enabled() || !SUPABASE_KEY) return { skipped: 'not_configured' };
  // The log table must exist, otherwise we can't tell what was already sent.
  const probe = await fetch(`${SUPABASE_URL}/rest/v1/openai_capi_events?select=event_id&limit=1`, { headers: H() });
  if (!probe.ok) return { skipped: 'no_log_table' };

  // Leads whose send failed: resend the stored event as is (same id + timestamp), max 5 attempts, 7 days.
  const leadResults = {};
  const fl = await fetch(`${SUPABASE_URL}/rest/v1/openai_capi_events?event_type=in.(lead_created,newsletter_signup)&status=eq.failed&attempts=lt.${MAX_ATTEMPTS}&retry_payload=not.is.null&select=event_type,event_id,attempts,retry_payload&limit=${PER_RUN}`, { headers: H() });
  if (fl.ok) for (const row of await fl.json()) leadResults[row.event_id] = await retryLead(row);
  // Privacy: no stored lead event outlives the 7-day window, whatever happened to it.
  await fetch(`${SUPABASE_URL}/rest/v1/openai_capi_events?retry_payload=not.is.null&updated_at=lt.${encodeURIComponent(new Date(Date.now() - 7 * 864e5).toISOString())}`, {
    method: 'PATCH', headers: { ...H(), 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ retry_payload: null }),
  }).catch(() => {});

  const since = new Date(Date.now() - 6.9 * 864e5).toISOString();
  const settled = new Date(Date.now() - 15 * 60e3).toISOString(); // leave fresh orders to the checkout path
  const cols = 'order_number,payment_status,order_type,payment_method,amount,currency,charged_aed,items,email,phone,country,attribution,paid_at';
  const r = await fetch(`${SUPABASE_URL}/rest/v1/orders?payment_status=eq.paid&order_type=eq.sale&paid_at=gte.${encodeURIComponent(since)}&paid_at=lte.${encodeURIComponent(settled)}&select=${cols}&order=paid_at.asc&limit=300`, { headers: H() });
  if (!r.ok) return { error: 'orders_' + r.status };
  const orders = (await r.json()).filter(o => orderEligible(o).ok);
  if (!orders.length) return { due: 0, leads: leadResults };

  const nums = orders.map(o => o.order_number);
  const lr = await fetch(`${SUPABASE_URL}/rest/v1/openai_capi_events?event_type=eq.order_created&event_id=in.(${nums.map(encodeURIComponent).join(',')})&select=event_id,status,attempts`, { headers: H() });
  if (!lr.ok) return { error: 'log_' + lr.status };
  const log = Object.fromEntries((await lr.json()).map(x => [x.event_id, x]));

  const due = orders.filter(o => {
    const row = log[o.order_number];
    if (!row) return true;
    return row.status === 'failed' && (row.attempts || 0) < MAX_ATTEMPTS;
  }).slice(0, PER_RUN);

  const results = {};
  for (const o of due) results[o.order_number] = await sendOrderCreated(o, { retry: true });
  return { due: due.length, results, leads: leadResults };
}

exports.handler = async () => {
  try {
    const out = await run();
    console.log('openai-capi-sweep', JSON.stringify(out));
    return { statusCode: 200, body: JSON.stringify(out) };
  } catch (e) {
    console.warn('openai-capi-sweep error', e && e.message);
    return { statusCode: 200, body: JSON.stringify({ error: 'sweep_failed' }) };
  }
};
exports._run = run;
