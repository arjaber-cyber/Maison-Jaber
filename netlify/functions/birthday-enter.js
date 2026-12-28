// netlify/functions/birthday-enter.js — Hikaya Birthday Stars, monthly free draw (Dec 2026).
// GET  ?key=      -> { access: 'live' | 'review' | 'closed', childOn }
// POST { kind, name, phone, age?, month, agree, offers, lang, key? } -> { ref }
// Never asks for, stores or logs a child's name. In review, entries need the review key and are saved as tests.
const crypto = require('crypto');
const { sb, settings, access, validate, drawFor } = require('./_birthday');
const { overLimit } = require('./_rateLimit');
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'GET') {
      const s = await settings();
      return json(200, { access: access(s, (event.headers || {})['x-birthday-key']), childOn: s.child_on });
    }
    if (event.httpMethod !== 'POST') return json(405, { error: 'method' });
    if (String(event.body || '').length > 4000) return json(400, { error: 'invalid' });
    let b; try { b = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'invalid' }); }
    if (!b || typeof b !== 'object') return json(400, { error: 'invalid' });
    const s = await settings();
    const mode = access(s, (event.headers || {})['x-birthday-key']);
    if (mode === 'closed') return json(403, { error: 'closed' });
    const { errors, value } = validate(b);
    if (errors) return json(400, { error: 'fields', fields: errors });
    if (value.kind === 'child' && !s.child_on) return json(403, { error: 'closed' });
    if (await overLimit('birthday', event, 12, 60)) return json(429, { error: 'busy' });

    const test = mode === 'review';
    const draw = drawFor(value.birth_month);
    const row = { ...value, ref: 'HB-' + crypto.randomBytes(4).toString('hex').toUpperCase(), is_test: test, rules_version: s.rules_version,
      delete_after: test ? new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10) : draw.deleteAfter };
    const ins = await sb('birthday_entries', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    if (ins.ok) return json(200, { ref: row.ref, month: value.birth_month });
    if (ins.status === 409) { // already entered for this birthday: same entry, counted once
      const q = await sb(`birthday_entries?is_test=is.${test}&phone=eq.${encodeURIComponent(value.phone)}&kind=eq.${value.kind}&birth_month=eq.${value.birth_month}&child_age=${value.child_age == null ? 'is.null' : 'eq.' + value.child_age}&select=ref&limit=1`);
      if (q.ok && q.data && q.data[0]) return json(200, { ref: q.data[0].ref, month: value.birth_month });
    }
    console.error('birthday-enter: save failed', ins.status);
    return json(500, { error: 'server' });
  } catch (e) {
    console.error('birthday-enter:', e && e.message);
    return json(500, { error: 'server' });
  }
};
