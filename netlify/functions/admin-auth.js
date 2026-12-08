// netlify/functions/admin-auth.js
//
// Simple password check for the admin dashboard -- replaces the Google
// sign-in requirement with a single password you set yourself.
//
// SETUP: In Netlify, Site configuration -> Environment variables, add:
//   ADMIN_PASSWORD = <a real password only you know>
// Do NOT use anything guessable like "admin" or "password" -- this
// dashboard shows real customer names, addresses, phone numbers, and
// emails. Pick something you'd be comfortable finding on a stranger's
// screen if it leaked.
//
// This only checks the password; it doesn't issue a login token. The
// other admin functions (get-orders, get-submissions, upload-site-photo,
// update-order-status) each independently check the same password on
// every request via the x-admin-password header, so there's no separate
// session to steal or expire awkwardly.

const { checkAdminPassword } = require('./_admin-check');

// Security fix (8 Dec 2026): wrong passwords are counted per network address and the
// address is locked out after repeated guesses (see _admin-check.js).
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }

  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'No ADMIN_PASSWORD is set yet. Add one in Netlify → Site configuration → Environment variables, then redeploy.' })
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid request.' }) };
  }

  const check = await checkAdminPassword(event, payload && payload.password);
  if (check.ok) {
    return { statusCode: 200, body: JSON.stringify({ valid: true }) };
  }
  if (check.locked) {
    return { statusCode: 429, body: JSON.stringify({ error: 'Too many wrong passwords. Sign-in is locked for a while; please try again later.' }) };
  }
  return { statusCode: 401, body: JSON.stringify({ error: 'Incorrect password.' }) };
};
