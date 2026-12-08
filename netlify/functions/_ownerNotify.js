// netlify/functions/_ownerNotify.js
//
// One shared way to send the owner a WhatsApp alert (Dec 2026). Only ever messages the owner
// (OWNER_WHATSAPP, via _whatsapp.js) — never a customer.
//
//   notify(key, kind, title, details)
//     key     unique id: an alert with the same key is sent once only (claimed in Supabase owner_alerts)
//     kind    short type name, shown in owner_alerts for reporting
//     title   the headline (e.g. "⚠️ PHOTO STILL MISSING HK-12345678")
//     details array of short lines; empty ones are dropped
//
// Uses the "hikaya_owner_alert" template once Meta has approved it; until then the 4-field
// "hikaya_new_order" template (title + 3 detail fields), the same fallback the other alerts use.
// Never throws, never blocks the caller for long. Dry run (log only) when OWNER_ALERTS_LIVE = 0.

const { sendTemplate, sendOwnerAlert } = require('./_whatsapp');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const H = () => ({ apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' });

const clean = s => String(s == null ? '' : s).replace(/[\r\n\t]+/g, ' ').replace(/ {2,}/g, ' ').trim();

async function claim(key, kind) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/owner_alerts?on_conflict=key`, {
    method: 'POST', headers: Object.assign(H(), { Prefer: 'resolution=ignore-duplicates,return=representation' }),
    body: JSON.stringify({ key: String(key).slice(0, 300), kind }),
  });
  if (!r.ok) return false;
  return (await r.json()).length > 0;
}

async function templateReady() {
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/app_flags?key=eq.owner_alert_template&select=value`, { headers: H() });
    const row = r.ok ? (await r.json())[0] : null;
    return !!row && JSON.parse(row.value).status === 'APPROVED';
  } catch { return false; }
}

async function notify(key, kind, title, details) {
  try {
    const lines = (Array.isArray(details) ? details : [details]).map(clean).filter(Boolean);
    if (process.env.OWNER_ALERTS_LIVE === '0') { console.log('[owner alert dry run]', kind, title, '|', lines.join(' | ')); return { sent: false, dry: true }; }
    if (!KEY) return { sent: false, error: 'no key' };
    if (!(await claim(key, kind))) return { sent: false, duplicate: true };
    const legacy = [clean(title), lines[0] || '-', lines[1] || '-', lines.slice(2).join(' | ') || '-'];
    const out = (await templateReady())
      ? await sendOwnerAlert(clean(title), lines.join(' | ') || '-')
      : await sendTemplate(process.env.WHATSAPP_ORDER_TEMPLATE || 'hikaya_new_order', legacy);
    await fetch(`${SUPABASE_URL}/rest/v1/owner_alerts?key=eq.${encodeURIComponent(String(key).slice(0, 300))}`, {
      method: 'PATCH', headers: H(), body: JSON.stringify({ result: out && out.sent ? 'sent' : `failed ${(out && (out.code || out.error)) || ''}`.slice(0, 300) }),
    }).catch(() => {});
    return out;
  } catch (e) {
    console.error('owner notify failed', kind, e && e.message);
    return { sent: false, error: e && e.message };
  }
}

// Dubai calendar day (YYYY-MM-DD), for once-a-day keys.
const dubaiDay = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Dubai' });

module.exports = { notify, dubaiDay };
