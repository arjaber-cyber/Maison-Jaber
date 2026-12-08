// netlify/functions/_rateLimit.js
//
// Small shared rate limiter (8 Dec 2026 security fix), backed by the Supabase table
// public.rate_events (RLS on, no policies: only the server key can read or write it).
//
//   recentCount(bucket, key, minutes) -> how many events this key logged in the window
//   logEvent(bucket, key)             -> records one event
//   overLimit(bucket, event, max, minutes, { log }) -> true when the caller's IP is at/over the limit
//
// Keys are hashed (never stored raw). If the database can't be reached the limiter
// "fails open" (returns 0 / false) so a Supabase hiccup never breaks the shop or the admin.

const crypto = require('crypto');

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' };

function clientIp(event) {
  const h = (event && event.headers) || {};
  return String(h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0] || '').trim() || 'unknown';
}

function hashKey(raw) {
  return crypto.createHash('sha256').update('hk-rl:' + String(raw)).digest('hex').slice(0, 40);
}

async function recentCount(bucket, key, minutes) {
  if (!KEY) return 0;
  try {
    const since = new Date(Date.now() - minutes * 60000).toISOString();
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rate_events?bucket=eq.${encodeURIComponent(bucket)}&key_hash=eq.${hashKey(key)}&created_at=gte.${encodeURIComponent(since)}&select=id`, {
      method: 'HEAD', headers: { ...H, Prefer: 'count=exact', Range: '0-0' },
    });
    const total = Number(String(r.headers.get('content-range') || '').split('/')[1]);
    return Number.isFinite(total) ? total : 0;
  } catch (e) {
    console.warn('rate limit check failed (allowing)', e && e.message);
    return 0;
  }
}

async function logEvent(bucket, key) {
  if (!KEY) return;
  try {
    await fetch(`${SUPABASE_URL}/rest/v1/rate_events`, {
      method: 'POST', headers: { ...H, Prefer: 'return=minimal' },
      body: JSON.stringify({ bucket, key_hash: hashKey(key) }),
    });
    // Occasional tidy-up: nothing older than 2 days is ever needed.
    if (Math.random() < 0.02) {
      const old = new Date(Date.now() - 2 * 864e5).toISOString();
      await fetch(`${SUPABASE_URL}/rest/v1/rate_events?created_at=lt.${encodeURIComponent(old)}`, { method: 'DELETE', headers: H });
    }
  } catch (e) {
    console.warn('rate limit log failed', e && e.message);
  }
}

// For public endpoints: counts this IP's calls in the window; logs this call unless over the limit.
async function overLimit(bucket, event, max, minutes) {
  const ip = clientIp(event);
  const n = await recentCount(bucket, ip, minutes);
  if (n >= max) return true;
  await logEvent(bucket, ip);
  return false;
}

module.exports = { clientIp, hashKey, recentCount, logEvent, overLimit };
