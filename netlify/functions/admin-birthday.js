// netlify/functions/admin-birthday.js — Birthday tab of the dashboard (admin password required).
// GET -> { state, childOn, entries }      POST { action: 'remove', id } -> withdraws (deletes) one entry
const { isAdminRequest } = require('./_admin-check');
const { sb, settings } = require('./_birthday');
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
exports.handler = async (event) => {
  if (!(await isAdminRequest(event))) return json(401, { error: 'Not authorized.' });
  try {
    if (event.httpMethod === 'GET') {
      const s = await settings();
      const r = await sb('birthday_entries?select=id,ref,kind,parent_name,phone,child_name,child_gender,child_age,birth_month,offers,lang,is_test,created_at&order=created_at.desc&limit=5000');
      if (!r.ok) throw new Error('entries ' + r.status);
      return json(200, { state: s.state, childOn: s.child_on, entries: r.data || [] });
    }
    if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
    let p; try { p = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }
    if (p.action === 'remove' && /^[0-9a-f-]{36}$/i.test(String(p.id || ''))) {
      const r = await sb(`birthday_entries?id=eq.${p.id}`, { method: 'DELETE', headers: { Prefer: 'return=minimal' } });
      if (!r.ok) throw new Error('remove ' + r.status);
      return json(200, { ok: true });
    }
    return json(400, { error: 'Unknown action.' });
  } catch (e) { console.error('admin-birthday:', e && e.message); return json(500, { error: 'Could not load birthday entries.' }); }
};
