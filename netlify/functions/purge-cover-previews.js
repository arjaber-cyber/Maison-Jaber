// netlify/functions/purge-cover-previews.js
//
// Scheduled hourly (see netlify.toml). Keeps the promise made on the free AI
// cover preview page: the child's photo, the illustration and the watermarked
// preview are deleted within 48 hours. Runs on rows from the website only
// (source = 'site'); the lab test images are not touched.
// For every site preview older than 46 hours that has not been purged yet:
//   - deletes site/photos/<id>.jpg (and <id>-adult.jpg, the optional parent photo), site/results/<id>.jpg, site/results/<id>-2.jpg, site/previews/<id>.jpg
//   - deletes the cached written description of the photo (cover_photo_analysis)
//   - clears the file paths on the row and sets purged_at (the short record stays for limits and abuse checks)
// Customised Story characters (Dec 2026): a character the parent chose for an order ("Use this character in my story",
// saved on the order item as characterPreviewId) is marked ordered and kept with the order under the same rule as the
// order's own photos (_photoRetention.js: 15 days after delivery; 15 days if the order is cancelled; 60-day safety net),
// so the team can design the book from it. Then it is deleted like every other preview.
// Env: SUPABASE_SERVICE_ROLE_KEY.
const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const BUCKET = 'cover-previews';
const KEEP_HOURS = 46;
const { parseItems, deleteAfter, MAX_DAYS } = require('./_photoRetention');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function h(key, extra) {
  return Object.assign({ apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, extra || {});
}

// Ripe cover booth (Jan 2027): same 48-hour promise. Deletes the photos and the cover of every booth row older than
// 46 hours (never the lab tests) and clears the file paths. Runs on its own, so a problem here
// never stops the clean-up below.
async function purgeRipe(key, cutoff) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/ripe_covers?select=id&source=eq.booth&purged_at=is.null&created_at=lt.${encodeURIComponent(cutoff)}&order=created_at.asc&limit=250`, { headers: h(key) });
  if (!res.ok) throw new Error(`select ripe ${res.status}`);
  const ids = (await res.json()).map(r => r.id);
  if (!ids.length) return 0;
  const prefixes = ids.flatMap(id => [`ripe/booth/${id}.jpg`, `ripe/photos/${id}-1.jpg`, `ripe/photos/${id}-2.jpg`, `ripe/photos/${id}-3.jpg`]);
  const del = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: h(key), body: JSON.stringify({ prefixes }) });
  if (!del.ok) throw new Error(`delete ripe files ${del.status}`);
  const upd = await fetch(`${SUPABASE_URL}/rest/v1/ripe_covers?id=in.(${ids.join(',')})`, { method: 'PATCH', headers: h(key, { Prefer: 'return=minimal' }), body: JSON.stringify({ purged_at: new Date().toISOString(), photo_paths: [], result_path: null }) });
  if (!upd.ok) throw new Error(`update ripe ${upd.status}`);
  return ids.length;
}

exports.handler = async () => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) { console.error('purge-cover-previews: SUPABASE_SERVICE_ROLE_KEY is not set'); return { statusCode: 503 }; }
  const cutoff = new Date(Date.now() - KEEP_HOURS * 3600 * 1000).toISOString();
  const maxCutoff = new Date(Date.now() - MAX_DAYS * 24 * 3600 * 1000).toISOString();
  let rows = 0, files = 0, linked = 0;
  try { const n = await purgeRipe(key, cutoff); if (n) console.log(`purge-cover-previews: purged ${n} Ripe booth cover(s)`); } catch (e) { console.error('purge ripe booth error:', e); }
  try {
    // 1. Characters chosen on orders: mark them ordered (kept with the order, and shown as ordered in the daily report).
    const or = await fetch(`${SUPABASE_URL}/rest/v1/orders?select=order_number,order_status,payment_status,status_updated_at,stage_history,items&limit=10000`, { headers: h(key) });
    if (!or.ok) throw new Error(`orders ${or.status}`);
    const byOrder = {}, ordersById = {};
    for (const o of await or.json()) for (const it of parseItems(o.items)) {
      const id = it && it.characterPreviewId;
      if (id && UUID.test(String(id))) { byOrder[id] = o.order_number || 'order'; (ordersById[id] = ordersById[id] || []).push(o); }
    }
    for (const [id, num] of Object.entries(byOrder)) {
      const m = await fetch(`${SUPABASE_URL}/rest/v1/cover_previews?id=eq.${id}&purged_at=is.null&or=(ordered.is.null,ordered.eq.false)`, {
        method: 'PATCH', headers: h(key, { Prefer: 'return=representation' }), body: JSON.stringify({ ordered: true, order_id: String(num).slice(0, 40) }) });
      if (m.ok) { try { linked += (await m.json()).length; } catch (_) {} }
    }
    // Characters kept with an order whose time is up (15 days after delivery, or cancelled / no longer on an order).
    const keptRes = await fetch(`${SUPABASE_URL}/rest/v1/cover_previews?select=id,photo_path,created_at&source=eq.site&purged_at=is.null&ordered=eq.true&limit=2000`, { headers: h(key) });
    if (!keptRes.ok) throw new Error(`select kept ${keptRes.status}`);
    const keptDue = (await keptRes.json()).filter(r => Date.now() >= deleteAfter(Date.parse(r.created_at) || Date.now(), ordersById[r.id] || []));
    for (let round = 0; round < 20; round++) {
      // 2. Everything older than 46 hours, except characters kept with an order (handled above, 60-day safety net here).
      let list;
      if (round === 0 && keptDue.length) list = keptDue.slice(0, 200);
      else {
        const q = `${SUPABASE_URL}/rest/v1/cover_previews?select=id,photo_path&source=eq.site&purged_at=is.null&created_at=lt.${encodeURIComponent(cutoff)}&or=(ordered.is.null,ordered.eq.false,created_at.lt.${encodeURIComponent(maxCutoff)})&order=created_at.asc&limit=200`;
        const res = await fetch(q, { headers: h(key) });
        if (!res.ok) throw new Error(`select ${res.status}`);
        list = await res.json();
      }
      if (!list.length) break;
      const ids = list.map(r => r.id);
      const paths = [];
      for (const id of ids) paths.push(`site/photos/${id}.jpg`, `site/photos/${id}-adult.jpg`, `site/results/${id}.jpg`, `site/results/${id}-2.jpg`, `site/previews/${id}.jpg`);
      const del = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, { method: 'DELETE', headers: h(key), body: JSON.stringify({ prefixes: paths }) });
      if (!del.ok) throw new Error(`delete files ${del.status}`);
      try { const gone = await del.json(); files += Array.isArray(gone) ? gone.length : 0; } catch (_) {}
      const photoPaths = list.map(r => r.photo_path).filter(Boolean);
      if (photoPaths.length) {
        const inList = photoPaths.map(p => `"${p.replace(/"/g, '')}"`).join(',');
        const a = await fetch(`${SUPABASE_URL}/rest/v1/cover_photo_analysis?photo_path=in.(${encodeURIComponent(inList)})`, { method: 'DELETE', headers: h(key) });
        if (!a.ok) throw new Error(`delete analysis ${a.status}`);
      }
      const upd = await fetch(`${SUPABASE_URL}/rest/v1/cover_previews?id=in.(${ids.join(',')})`, {
        method: 'PATCH', headers: h(key, { Prefer: 'return=minimal' }),
        body: JSON.stringify({ purged_at: new Date().toISOString(), photo_path: null, adult_photo_path: null, result_path: null, preview_path: null }),
      });
      if (!upd.ok) throw new Error(`update rows ${upd.status}`);
      rows += ids.length;
      if (list.length < 200 && !(round === 0 && keptDue.length)) break;
    }
    console.log(`purge-cover-previews: purged ${rows} preview(s), ${files} file(s), older than ${cutoff}; ${linked} character(s) newly kept with an order`);
    return { statusCode: 200, body: JSON.stringify({ rows, files, linked }) };
  } catch (err) {
    console.error('purge-cover-previews error:', err);
    return { statusCode: 500 };
  }
};
