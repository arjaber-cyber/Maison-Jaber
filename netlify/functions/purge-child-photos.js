// netlify/functions/purge-child-photos.js
//
// Scheduled daily (see netlify.toml). Deletes customer photos from the private
// "order-photos" bucket following the rule in _photoRetention.js (Dec 2026):
//   - photos on a delivered order: 15 days after the delivery date
//   - photos on an order still in progress: kept (safety net: 60 days after upload)
//   - photos on a cancelled order or on no order at all: 15 days after upload
// A photo belongs to an order when its storage path appears anywhere in the order's
// items (child photo, extra character, supporting characters, photo added later).
// Env: SUPABASE_SERVICE_ROLE_KEY.
const { deleteAfter } = require('./_photoRetention');
const { purgeBirthday } = require('./_birthday');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const BUCKET = 'order-photos';

function h(key) {
  return { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };
}

async function list(key, prefix) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/${BUCKET}`, {
      method: 'POST', headers: h(key),
      body: JSON.stringify({ prefix, limit: 1000, offset }),
    });
    if (!res.ok) throw new Error(`list ${prefix || '/'} ${res.status}`);
    const page = await res.json();
    out.push(...page);
    if (page.length < 1000) return out;
  }
}

// Every file in the bucket with its upload time, walking up to 3 folder levels.
async function allFiles(key, prefix = '', depth = 0) {
  const files = [];
  for (const e of await list(key, prefix)) {
    const path = prefix + e.name;
    if (e.id) files.push({ path, uploaded: Date.parse(e.created_at) || Date.now() });
    else if (depth < 3) files.push(...await allFiles(key, path + '/', depth + 1));
  }
  return files;
}

exports.handler = async () => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) { console.error('purge-child-photos: SUPABASE_SERVICE_ROLE_KEY is not set'); return { statusCode: 503 }; }
  // Birthday Stars entries: removed 90 days after their draw month (Dec 2026).
  try { await purgeBirthday(); } catch (e) { console.error('purge birthday entries:', e && e.message); }
  const now = Date.now();
  try {
    const or = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=order_number,order_status,payment_status,status_updated_at,stage_history,items&limit=10000`, { headers: h(key) });
    if (!or.ok) throw new Error(`orders ${or.status}`);
    const orders = (await or.json()).map(o => Object.assign(o, {
      _text: typeof o.items === 'string' ? o.items : JSON.stringify(o.items || ''),
    }));

    const files = await allFiles(key);
    const due = [];
    let kept = 0;
    for (const f of files) {
      const using = orders.filter(o => o._text.includes(f.path));
      if (now >= deleteAfter(f.uploaded, using)) due.push(f.path); else kept++;
    }
    for (let i = 0; i < due.length; i += 500) {
      const batch = due.slice(i, i + 500);
      const del = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, {
        method: 'DELETE', headers: h(key), body: JSON.stringify({ prefixes: batch }),
      });
      if (!del.ok) throw new Error(`delete ${del.status}`);
    }
    console.log(`purge-child-photos: removed ${due.length} photo(s), kept ${kept}`);
    return { statusCode: 200, body: JSON.stringify({ removed: due.length, kept }) };
  } catch (err) {
    console.error('purge-child-photos error:', err);
    return { statusCode: 500 };
  }
};
