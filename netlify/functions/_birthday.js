// netlify/functions/_birthday.js — shared rules for Hikaya Birthday Stars (Dec 2026).
// Tables: birthday_settings, birthday_entries (supabase/2026-12-birthday-stars.sql). Server-only.
const crypto = require('crypto');
const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };

async function sb(path, opts = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...opts, headers: { ...H, ...(opts.headers || {}) } });
  const text = await res.text();
  let data = null; try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  return { ok: res.ok, status: res.status, data };
}
async function settings() {
  const r = await sb('birthday_settings?id=eq.1&select=*');
  if (!r.ok || !r.data || !r.data[0]) throw new Error('birthday settings ' + r.status);
  return r.data[0];
}
function keyOk(given, real) {
  if (!given || !real) return false;
  const a = crypto.createHash('sha256').update(String(given)).digest(), b = crypto.createHash('sha256').update(String(real)).digest();
  return crypto.timingSafeEqual(a, b);
}
// What this visitor may do: 'live', 'review' (test entries only) or 'closed'.
function access(s, key) {
  if (s.state === 'live') return 'live';
  if (s.state === 'review' && keyOk(key, s.review_key)) return 'review';
  return 'closed';
}
// UAE mobile only (UAE-first launch): 05x, 5x, +9715x, 009715x -> +9715xxxxxxxx, or null.
function uaeMobile(raw) {
  const d = String(raw || '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/\D/g, '').replace(/^00/, '').replace(/^971/, '').replace(/^0/, '');
  return /^5\d{8}$/.test(d) ? '+971' + d : null;
}
// The next draw for a birthday month (Dubai calendar), and the day its details must be gone: 90 days after that month ends.
function drawFor(month, now = new Date()) {
  const [y, m] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai', year: 'numeric', month: '2-digit' }).format(now).split('-').map(Number);
  const year = month >= m ? y : y + 1;
  return { year, month, deleteAfter: new Date(Date.UTC(year, month, 1) + 90 * 864e5).toISOString().slice(0, 10) };
}
// Returns { value } or { errors: { field: true } }.
function validate(b) {
  const e = {}, kind = b.kind === 'self' ? 'self' : b.kind === 'child' ? 'child' : null;
  const name = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim();
  const phone = uaeMobile(b.phone);
  const month = Number(b.month), age = b.age === '' || b.age == null ? NaN : Number(b.age);
  if (!kind) e.kind = true;
  if (name.length < 2 || name.length > 60) e.name = true;
  if (!phone) e.phone = true;
  if (!Number.isInteger(month) || month < 1 || month > 12) e.month = true;
  if (kind === 'child' && (!Number.isInteger(age) || age < 0 || age > 17)) e.age = true;
  if (b.agree !== true) e.agree = true;
  if (Object.keys(e).length) return { errors: e };
  return { value: { kind, parent_name: name, phone, birth_month: month, child_age: kind === 'child' ? age : null, offers: b.offers === true, lang: b.lang === 'ar' ? 'ar' : 'en' } };
}
// Daily clean-up (called by purge-child-photos): entries go 90 days after their draw month.
// Parents who asked for offers keep only their own name and number; the child's age and month are erased.
async function purgeBirthday(now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const a = await sb(`birthday_entries?delete_after=lte.${today}&or=(offers.is.false,is_test.is.true)`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
  const b = await sb(`birthday_entries?delete_after=lte.${today}&offers=is.true&birth_month=not.is.null`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ child_age: null, birth_month: null }) });
  if (!a.ok || !b.ok) throw new Error(`birthday purge ${a.status}/${b.status}`);
}
module.exports = { sb, settings, access, validate, drawFor, uaeMobile, purgeBirthday };
