// netlify/functions/admin-ripe.js — Ripe booth tab of the dashboard (admin password required).
// GET -> { mode, link, today, cap, covers }      POST { action: 'mode', value: 'live' | 'off' } -> opens or closes the booth
const { isAdminRequest } = require('./_admin-check');
const { SUPABASE_URL, SUPABASE_KEY } = require('./_pricing');
const H = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' };
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
async function sb(path, init = {}) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { ...init, headers: { ...H, ...(init.headers || {}) } });
  if (!r.ok) throw new Error(`${path.split('?')[0]} ${r.status}`);
  return init.method === 'PATCH' ? null : r.json();
}
exports.handler = async (event) => {
  if (!(await isAdminRequest(event))) return json(401, { error: 'Not authorized.' });
  try {
    if (event.httpMethod === 'GET') {
      const [flags, covers] = await Promise.all([
        sb('app_flags?select=key,value&key=like.ripe_booth_*'),
        sb('ripe_covers?select=id,created_at,child_name,age,gender,phone,look,story,status,cost_usd&source=eq.booth&order=created_at.desc&limit=5000'),
      ]);
      const f = Object.fromEntries(flags.map(r => [r.key, String(r.value ?? '')]));
      return json(200, { mode: f.ripe_booth_mode || 'off', cap: Number(f.ripe_booth_daily_cap || 300), link: `https://maison-jaber.com/hikaya/ripe-booth#k=${f.ripe_booth_key || ''}`, covers });
    }
    if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
    let p; try { p = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
    if (p.action === 'mode' && ['live', 'off'].includes(p.value)) {
      await sb('app_flags?key=eq.ripe_booth_mode', { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ value: p.value }) });
      return json(200, { mode: p.value });
    }
    return json(400, { error: 'Unknown action.' });
  } catch (e) { console.error('admin-ripe:', e && e.message); return json(500, { error: 'Could not load the Ripe booth.' }); }
};
