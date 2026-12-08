// netlify/functions/story-previews.js
//
// Admin-only: manage the "A glimpse inside" preview images of one story.
// Body (JSON), one of:
//   { slug, action: 'add', base64Data, mimeType }   -> uploads + appends
//   { slug, action: 'remove', url }                  -> removes (and deletes the file)
//   { slug, action: 'move', url, dir: -1 | 1 }        -> reorders
//   { slug, action: 'set-open-book', base64Data, mimeType } -> sets the "open book" photo (2 pages)
//   { slug, action: 'remove-open-book' }             -> removes the open book photo
//   { slug, action: 'set-back-cover', base64Data, mimeType } -> sets the back cover (last page of "Look inside")
//   { slug, action: 'remove-back-cover' }            -> removes the back cover
// Add kind: 'gallery' to add / remove / move to manage the story page photos instead
// (stories.gallery_images / gallery_images_ar, max 4, bucket folder stories/gallery/).
// Add lang: 'ar' to any action to manage the Arabic inside pages / back cover
// (stories.preview_images_ar, back_cover_url_ar) shown on the Arabic site. The open-book photo is shared.
// Images live in the public "site-photos" bucket under stories/previews/.
// The ordered list is stored in stories.preview_images (JSON array of URLs).
// "Look inside" on the story page shows: front cover, these pages (max 6), back cover.

const { isAdminRequest } = require('./_admin-check');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4emxhcmxwb2N0cG5ubnZ6Y2VkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NTIwODUsImV4cCI6MjEwNDAyODA4NX0.NURv-OB9GIU23fsMAlsMFD59oxuKqc1hDHNuoUHQ21E';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
const BUCKET = 'site-photos';
const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX_PREVIEWS = 6;
const MAX_GALLERY = 4;

const json = (statusCode, body) => ({ statusCode, body: JSON.stringify(body) });

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  if (!(await isAdminRequest(event))) return json(401, { error: 'Not authorized.' });

  let p;
  try { p = JSON.parse(event.body); } catch { return json(400, { error: 'Invalid request.' }); }
  const { slug, action } = p;
  const AR = p.lang === 'ar';
  const GAL = p.kind === 'gallery';
  const PV = GAL ? (AR ? 'gallery_images_ar' : 'gallery_images') : (AR ? 'preview_images_ar' : 'preview_images');
  const MAX = GAL ? MAX_GALLERY : MAX_PREVIEWS;
  const BC = AR ? 'back_cover_url_ar' : 'back_cover_url';
  if (!slug || !/^[a-z0-9-]{1,120}$/.test(slug)) return json(400, { error: 'Invalid story.' });

  const headers = { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` };

  // Current list
  let list;
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/stories?slug=eq.${slug}&select=${PV},open_book_image_url,${BC}`, { headers });
    const rows = await r.json();
    if (!Array.isArray(rows) || !rows[0]) return json(404, { error: 'Save the story first, then add previews.' });
    list = Array.isArray(rows[0][PV]) ? rows[0][PV] : [];
    var openBook = rows[0].open_book_image_url || null;
    var backCover = rows[0][BC] || null;
  } catch { return json(502, { error: 'Could not read the story.' }); }

  async function deleteFile(url) {
    const m = url && url.match(/\/object\/public\/site-photos\/([^?]+)/);
    if (!m) return;
    await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, {
      method: 'DELETE', headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: [decodeURIComponent(m[1])] }),
    }).catch(() => {});
  }

  // Open book photo (one per story): a photo of the printed book lying open on two pages.
  const SINGLE = {
    'set-open-book': { field: 'open_book_image_url', dir: 'open-book', old: openBook, key: 'openBookImageUrl' },
    'remove-open-book': { field: 'open_book_image_url', old: openBook, key: 'openBookImageUrl' },
    'set-back-cover': { field: BC, dir: AR ? 'back-cover/ar' : 'back-cover', old: backCover, key: 'backCoverUrl' },
    'remove-back-cover': { field: BC, old: backCover, key: 'backCoverUrl' },
  };
  if (SINGLE[action] && !GAL) {
    const cfg = SINGLE[action];
    let url = null;
    if (cfg.dir) {
      const { base64Data, mimeType } = p;
      if (!base64Data || !TYPES[mimeType]) return json(400, { error: 'Please choose a JPG, PNG or WebP image.' });
      const buf = Buffer.from(base64Data, 'base64');
      if (!buf.length || buf.length > 5 * 1024 * 1024) return json(400, { error: 'Image must be under 5 MB.' });
      const path = `stories/${cfg.dir}/${slug}-${Date.now()}.${TYPES[mimeType]}`;
      const up = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
        method: 'POST', headers: { ...headers, 'Content-Type': mimeType, 'x-upsert': 'true' }, body: buf,
      });
      if (!up.ok) { console.error('open-book upload error:', await up.text()); return json(502, { error: 'Could not upload the image. Please try again.' }); }
      url = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
    }
    const r2 = await fetch(`${SUPABASE_URL}/rest/v1/stories?slug=eq.${slug}`, {
      method: 'PATCH', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ [cfg.field]: url, updated_at: new Date().toISOString() }),
    });
    if (!r2.ok) return json(502, { error: 'Could not save the change.' });
    if (cfg.old) await deleteFile(cfg.old);
    return json(200, { success: true, [cfg.key]: url });
  }

  let removedUrl = null;
  if (action === 'add') {
    const { base64Data, mimeType } = p;
    if (!base64Data || !TYPES[mimeType]) return json(400, { error: 'Please choose a JPG, PNG or WebP image.' });
    if (list.length >= MAX) return json(400, { error: GAL ? `The story page shows up to ${MAX} photos. Remove one first.` : `"Look inside" shows up to ${MAX} pages. Remove one first.` });
    const buf = Buffer.from(base64Data, 'base64');
    if (!buf.length || buf.length > 5 * 1024 * 1024) return json(400, { error: 'Image must be under 5 MB.' });
    const path = `stories/${GAL ? 'gallery' : 'previews'}/${AR ? 'ar/' : ''}${slug}-${Date.now()}-${Math.floor(Math.random() * 1e4)}.${TYPES[mimeType]}`;
    const up = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${path}`, {
      method: 'POST', headers: { ...headers, 'Content-Type': mimeType, 'x-upsert': 'true' }, body: buf,
    });
    if (!up.ok) { console.error('story-previews upload error:', await up.text()); return json(502, { error: 'Could not upload the image. Please try again.' }); }
    list = [...list, `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`];
  } else if (action === 'remove') {
    if (!list.includes(p.url)) return json(404, { error: 'That image is not on this story.' });
    list = list.filter(u => u !== p.url);
    removedUrl = p.url;
  } else if (action === 'move') {
    const i = list.indexOf(p.url);
    const j = i + (p.dir === -1 ? -1 : 1);
    if (i < 0) return json(404, { error: 'That image is not on this story.' });
    if (j >= 0 && j < list.length) { list = list.slice(); [list[i], list[j]] = [list[j], list[i]]; }
  } else {
    return json(400, { error: 'Unknown action.' });
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/stories?slug=eq.${slug}`, {
    method: 'PATCH', headers: { ...headers, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ [PV]: list, updated_at: new Date().toISOString() }),
  });
  if (!res.ok) return json(502, { error: 'Could not save the change.' });

  if (removedUrl) {
    const m = removedUrl.match(/\/object\/public\/site-photos\/([^?]+)/);
    if (m) {
      await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, {
        method: 'DELETE', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: [decodeURIComponent(m[1])] }),
      }).catch(() => {});
    }
  }
  return json(200, { success: true, previewImages: list, galleryImages: GAL ? list : undefined });
};
