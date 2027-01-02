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
// GCC mobiles only. iso + local number (or a full +/00 number) -> +<code><number>, or null.
const GCC = { AE: ['971', /^5\d{8}$/], SA: ['966', /^5\d{8}$/], QA: ['974', /^[3567]\d{7}$/], KW: ['965', /^[4569]\d{7}$/], BH: ['973', /^[36]\d{7}$/], OM: ['968', /^[79]\d{7}$/] };
function gccMobile(iso, raw) {
  const c = Object.prototype.hasOwnProperty.call(GCC, iso) ? GCC[iso] : null; if (!c) return null;
  const d = String(raw || '').replace(/[٠-٩]/g, x => '٠١٢٣٤٥٦٧٨٩'.indexOf(x)).replace(/\D/g, '').replace(/^00/, '');
  for (const n of [d.replace(/^0/, ''), d.startsWith(c[0]) ? d.slice(3).replace(/^0/, '') : '']) if (c[1].test(n)) return '+' + c[0] + n;
  return null;
}
const MAX_KIDS = 8;
const isMonth = m => Number.isInteger(m) && m >= 1 && m <= 12;
// Returns { rows } (one per person in the draw) or { errors: { field: true, kids: { index: { age, month } } } }.
function validate(b) {
  const e = {}, kind = b.kind === 'self' ? 'self' : b.kind === 'child' ? 'child' : null;
  const name = String(b.name || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim();
  const phone = gccMobile(b.country, b.phone);
  if (!kind) e.kind = true;
  if (name.length < 2 || name.length > 60) e.name = true;
  if (!phone) e.phone = true;
  let people = [];
  if (kind === 'self') { people = [{ child_age: null, birth_month: b.month }]; if (!isMonth(b.month)) e.month = true; }
  if (kind === 'child') {
    const kids = Array.isArray(b.kids) ? b.kids : [];
    if (!kids.length || kids.length > MAX_KIDS) e.kids = { 0: { age: true, month: true } };
    else kids.forEach((k, i) => {
      const bad = {}; k = k && typeof k === 'object' ? k : {};
      if (!Number.isInteger(k.age) || k.age < 0 || k.age > 17) bad.age = true;
      if (!isMonth(k.month)) bad.month = true;
      if (Object.keys(bad).length) (e.kids = e.kids || {})[i] = bad;
      people.push({ child_age: k.age, birth_month: k.month });
    });
  }
  if (b.agree !== true) e.agree = true;
  if (Object.keys(e).length) return { errors: e };
  const seen = {};
  return { rows: people.map(p => {
    const k = p.child_age + ':' + p.birth_month; seen[k] = (seen[k] || 0) + 1;
    return { kind, parent_name: name, phone, ...p, twin: seen[k], offers: b.offers === true, lang: b.lang === 'ar' ? 'ar' : 'en' };
  }) };
}
module.exports = { sb, settings, access, validate, gccMobile };
