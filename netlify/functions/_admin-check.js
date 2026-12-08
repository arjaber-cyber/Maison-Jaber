// netlify/functions/_admin-check.js
//
// Shared password check used by every admin-only function. Resolves to true
// if the request's x-admin-password header matches ADMIN_PASSWORD.
//
// Security fix (8 Dec 2026): guessing is now locked out per network address.
//   - 8 wrong passwords within 15 minutes, or 20 within 24 hours, from the same address
//     -> every admin request from that address is refused (even with the right password)
//     until the window passes. Wrong guesses are logged in Supabase rate_events.
//   - The comparison is constant-time.
// NOTE: this is now ASYNC. Always call it as `await isAdminRequest(event)`.

const crypto = require('crypto');
const { clientIp, hashKey, recentCount, logEvent } = require('./_rateLimit');
const { notify, dubaiDay } = require('./_ownerNotify');

const BUCKET = 'admin_fail';
const LIMITS = [{ max: 8, minutes: 15 }, { max: 20, minutes: 24 * 60 }];

// "From: City, Country" using Netlify's location header (base64 JSON), when present.
function geoLine(event) {
  try {
    const raw = (event.headers || {})['x-nf-geo'];
    if (!raw) return '-';
    const g = JSON.parse(Buffer.from(raw, 'base64').toString('utf8'));
    const place = [g.city, g.country && (g.country.name || g.country.code)].filter(Boolean).join(', ');
    return place ? 'From: ' + place : '-';
  } catch { return '-'; }
}

function samePassword(provided, real) {
  const a = crypto.createHash('sha256').update(String(provided)).digest();
  const b = crypto.createHash('sha256').update(String(real)).digest();
  return crypto.timingSafeEqual(a, b);
}

// Checks a password for this request's address. Returns { ok, locked }.
async function checkAdminPassword(event, provided) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !provided) return { ok: false, locked: false };
  const ip = clientIp(event);
  for (const l of LIMITS) {
    if ((await recentCount(BUCKET, ip, l.minutes)) >= l.max) {
      // Owner WhatsApp, once per connection per day (Dec 2026).
      await notify(`admin-lock:${hashKey(ip).slice(0, 12)}:${dubaiDay()}`, 'admin_lockout', '🔒 ADMIN SIGN-IN LOCKED (repeated wrong passwords)', [
        `${l.max} wrong passwords within ${l.minutes >= 60 ? l.minutes / 60 + ' hours' : l.minutes + ' minutes'} from one connection`,
        geoLine(event),
        "If this wasn't you, change ADMIN_PASSWORD in Netlify",
      ]);
      return { ok: false, locked: true };
    }
  }
  if (samePassword(provided, real)) return { ok: true, locked: false };
  await logEvent(BUCKET, ip);
  console.warn('admin: wrong password attempt');
  return { ok: false, locked: false };
}

async function isAdminRequest(event) {
  const h = (event && event.headers) || {};
  const provided = h['x-admin-password'] || h['X-Admin-Password'];
  return (await checkAdminPassword(event, provided)).ok;
}

module.exports = { isAdminRequest, checkAdminPassword };
