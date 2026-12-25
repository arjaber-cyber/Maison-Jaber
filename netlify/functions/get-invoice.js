// netlify/functions/get-invoice.js
//
// Returns the data needed to render an invoice for one order, found by its private,
// unguessable tracking token, so a stranger can't pull up someone else's invoice.

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4emxhcmxwb2N0cG5ubnZ6Y2VkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NTIwODUsImV4cCI6MjEwNDAyODA4NX0.NURv-OB9GIU23fsMAlsMFD59oxuKqc1hDHNuoUHQ21E';
// Server-side key (set SUPABASE_SERVICE_ROLE_KEY in Netlify env). The tables are locked with RLS,
// so the public anon key alone can only read public storefront data.
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

/* Invoice figures (30 Nov 2026). The old page worked the subtotal backwards from the bundle %, which
   was wrong whenever a fixed-price book (Completely Customised Story) or delivery was in the order.
   Now: each book's list price, delivery, and one discount line = list value - amount paid, all from
   what was saved on the order at the time (list_value_aed / charged_aed), in the order's currency. */
const { REGIONS } = require('./_pricing');
const r2 = n => Math.round(n * 100) / 100;
function invoiceFigures(row, items) {
  const listAed = Number(row.list_value_aed), chargedAed = Number(row.charged_aed), amount = Number(row.amount);
  const region = REGIONS[row.country];
  if (!(listAed > 0) || !(chargedAed > 0) || !(amount >= 0) || !region || !items.length) return null;
  const rate = amount > 0 ? amount / chargedAed : (region.currency === 'AED' ? 1 : null); // local units per AED, as charged
  if (!rate) return null;
  const listLocal = r2(listAed * rate);
  const deliveryList = region.deliveryFee || 0;
  const booksList = r2(listLocal - deliveryList);
  // Fixed-price books keep their own price; the rest share the remaining list value equally.
  const fixedLocal = i => (i && ['completely-customised-story', 'your-story-your-way'].includes(i.slug)) ? Math.round(199 * (region.bookNow / REGIONS.UAE.bookNow) / (region.bookNow >= 50 ? 1 : 0.25)) * (region.bookNow >= 50 ? 1 : 0.25) : 0;
  const fixedSum = items.reduce((t, i) => t + fixedLocal(i), 0);
  const regular = items.filter(i => !fixedLocal(i)).length;
  const perRegular = regular ? r2((booksList - fixedSum) / regular) : 0;
  const lines = items.map(i => fixedLocal(i) || perRegular);
  // Orders before 2 Dec 2026 had free delivery on 2+ books; since then delivery is always charged outside the UAE.
  const delivery = (items.length >= 2 && Date.parse(row.created_at) < Date.parse('2026-12-02T09:00:00Z')) ? 0 : deliveryList;
  const discount = r2(booksList + delivery - amount);
  return { lines, subtotal: booksList, delivery, discount: discount > 0.004 ? discount : 0 };
}

exports.handler = async (event) => {
  // Invoices open only with the order's private link token (from the order emails, the
  // account page, or after the one-time tracking code). Order number + email is no longer enough.
  const token = (event.queryStringParameters?.t || '').trim();
  if (!/^[0-9a-f]{64}$/.test(token)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'This invoice link is not valid.' }) };
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/orders?tracking_token=eq.${token}&select=*`,
      { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` } }
    );
    const rows = await res.json();
    if (!res.ok || !rows || rows.length === 0) {
      return { statusCode: 404, body: JSON.stringify({ error: 'This invoice link is not valid.' }) };
    }
    const row = rows[0];
    let items = [];
    try { items = JSON.parse(row.items || '[]'); } catch { items = []; }
    return {
      statusCode: 200,
      body: JSON.stringify({
        orderNumber: row.order_number, fullName: row.full_name, email: row.email,
        address: row.address, city: row.city, country: row.country,
        items, amount: row.amount, currency: row.currency, bundleDiscountPct: row.bundle_discount_pct || 0,
        promoCode: row.promo_code, paymentMethod: row.payment_method, createdAt: row.created_at,
        figures: (() => { try { return invoiceFigures(row, items); } catch (e) { return null; } })(),
      })
    };
  } catch (err) {
    console.error('get-invoice error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Something went wrong loading the invoice.' }) };
  }
};
