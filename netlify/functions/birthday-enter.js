// netlify/functions/birthday-enter.js — Hikaya Birthday Stars, monthly free draw (Dec 2026).
// GET  ?key=      -> { access: 'live' | 'review' | 'closed', childOn }
// POST { kind: 'child', name, country, phone, kids: [{ name, gender, age, month }], agree, offers, lang } or { kind: 'self', ..., month } -> { ok, count }
// Names are saved for the dashboard only and never logged. In review, entries need the review key and are saved as tests.
const crypto = require('crypto');
const { sb, settings, access, validate } = require('./_birthday');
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
    const { errors, rows } = validate(b);
    if (errors) return json(400, { error: 'fields', fields: errors });
    if (rows[0].kind === 'child' && !s.child_on) return json(403, { error: 'closed' });
    if (await overLimit('birthday', event, 12, 60)) return json(429, { error: 'busy' });

    const body = rows.map(r => ({ ...r, ref: 'HB-' + crypto.randomBytes(4).toString('hex').toUpperCase(), is_test: mode === 'review', rules_version: s.rules_version }));
    // Entering the same person again changes nothing: each one counts once.
    const ins = await sb('birthday_entries?on_conflict=is_test,phone,kind,birth_month,child_age,name_key', { method: 'POST', headers: { Prefer: 'return=minimal,resolution=ignore-duplicates' }, body: JSON.stringify(body) });
    if (ins.ok) return json(200, { ok: true, count: body.length });
    console.error('birthday-enter: save failed', ins.status);
    return json(500, { error: 'server' });
  } catch (e) {
    console.error('birthday-enter:', e && e.message);
    return json(500, { error: 'server' });
  }
};
