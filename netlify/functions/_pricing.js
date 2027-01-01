// netlify/functions/_pricing.js
//
// Server-side order pricing. The browser shows prices, but the amount we
// actually charge is ALWAYS recalculated here, so nobody can edit a total
// in their browser and pay less.
//
// Keep REGIONS / BUNDLE_TIERS in sync with region.js and cart.js (the
// browser copies are for display only).

const REGIONS = {
  UAE:     { currency: 'AED', bookNow: 169,   deliveryFee: 0 },
  Saudi:   { currency: 'SAR', bookNow: 169,   deliveryFee: 30 },
  Qatar:   { currency: 'QAR', bookNow: 169,   deliveryFee: 30 },
  Kuwait:  { currency: 'KWD', bookNow: 14.25, deliveryFee: 2.5 },
  Bahrain: { currency: 'BHD', bookNow: 17.25, deliveryFee: 3 },
  Oman:    { currency: 'OMR', bookNow: 17.75, deliveryFee: 3 },
};

const BUNDLE_TIERS = [
  { minItems: 1, discountPct: 0,  freeDelivery: false },
  { minItems: 2, discountPct: 10, freeDelivery: false },
  { minItems: 3, discountPct: 15, freeDelivery: false },
];

// Ziina charges in AED. Customers see their local price; we charge the AED
// equivalent at these rates. SAR/QAR/BHD/OMR are pegged to the US dollar, as
// is AED, so these are stable. KWD floats -- review it every few months.
const AED_PER_UNIT = {
  AED: 1,
  SAR: 0.97933,   // 3.6725 / 3.75
  QAR: 1.00893,   // 3.6725 / 3.64
  BHD: 9.76729,   // 3.6725 / 0.376
  OMR: 9.55137,   // 3.6725 / 0.3845
  KWD: 11.95,     // floating -- last reviewed Oct 2026
};

const SUPABASE_URL = 'https://zxzlarlpoctpnnnvzced.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4emxhcmxwb2N0cG5ubnZ6Y2VkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg0NTIwODUsImV4cCI6MjEwNDAyODA4NX0.NURv-OB9GIU23fsMAlsMFD59oxuKqc1hDHNuoUHQ21E';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

const { verifiedMember, DISCOUNTS_MEMBERS_ONLY } = require('./_member');

const BUILT_IN_STORIES = ['The Bravest Little One', 'The Cloud Ship', "The Star Who Couldn't Sleep"];

/* One-day offer (2 Jan 2027, UAE time): FIRSTORDER also works on the Completely Customised Story (and its adult
   version). Takes the normal code amount off ONE such book, only when the cart has no collection books (those take
   the code as usual). Starts and ends by itself. KEEP THE DATES IN SYNC with CUSTOM_DAY in hikaya/chrome.js. */
const CUSTOM_DAY = { code: 'FIRSTORDER', from: Date.parse('2027-01-02T00:00:00+04:00'), to: Date.parse('2027-01-03T00:00:00+04:00') };
const customStoryOk = (code, now = Date.now()) => code === CUSTOM_DAY.code && now >= CUSTOM_DAY.from && now < CUSTOM_DAY.to;

const round2 = n => Math.round(n * 100) / 100;

// A fixed (AED) code in the order's currency: book-price ratio, rounded to a clean amount
// (whole units for AED/SAR/QAR, 0.25 for KWD/BHD/OMR). AED 20 -> SAR 20, QAR 20, KWD 1.75, BHD 2, OMR 2.
// KEEP IN SYNC with window.hikayaCodeAmount in region.js (what the shopper is shown).
function codeAmountLocal(aed, region) {
  const raw = Number(aed || 0) * (region.bookNow / REGIONS.UAE.bookNow);
  const step = region.bookNow >= 50 ? 1 : 0.25;
  return Math.round(raw / step) * step;
}

function tierFor(count) {
  let tier = BUNDLE_TIERS[0];
  for (const t of BUNDLE_TIERS) if (count >= t.minItems) tier = t;
  return tier;
}

async function sb(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
}

// Looks up every story in the cart: it must exist, and its extra-character
// fee comes from the database, not from the browser.
async function loadStories(titles) {
  const unique = [...new Set(titles)];
  let rows = [];
  try {
    const list = unique.map(t => `"${t.replace(/"/g, '\\"')}"`).join(',');
    rows = await sb(`stories?select=title,slug,has_extra_character,extra_character_fee_aed,active,fixed_price_aed,no_discount,custom_story&title=in.(${encodeURIComponent(list)})`);
  } catch (e) {
    console.warn('story lookup failed', e.message);
  }
  const byTitle = Object.fromEntries(rows.map(r => [r.title, r]));
  for (const t of unique) {
    const known = (byTitle[t] && byTitle[t].active !== false) || BUILT_IN_STORIES.includes(t);
    if (!known) throw Object.assign(new Error(`Unknown story: ${t}`), { userMessage: 'One of the stories in your cart is no longer available. Please remove it and try again.' });
  }
  return byTitle;
}

/* ---------- Discount codes (Oct 2026) ----------
   Types: percent | fixed (AED) | free_shipping | free_order (ONE book free, plus delivery and that book's extras;
   any other books in the cart are charged at full price -- Nov 2026).
   Rules: ONE discount per order. The customer gets whichever is better --
   the bundle discount or the code. A free_order code always wins.
   Codes can be locked to one email, have a start/end date, a total use
   limit, a per-email limit, a minimum order (AED, books before discounts) and
   can be first-order-only (refused if the email or phone already has a paid order).
   The definitive use-count check is atomic in Postgres (reserve_discount). */
const PROMO_MESSAGES = {
  not_found: "That code isn't valid.",
  inactive: 'That code is no longer active.',
  not_started: "That code isn't active yet.",
  expired: 'That code has expired.',
  wrong_email: 'This code is linked to a different email. Use the email address the code was sent to.',
  need_email: 'This code is personal. Enter your email address first, then apply it.',
  used_up: 'That code has already been used.',
  used_by_you: "You've already used this code.",
  not_first_order: 'This code is for your first Hikaya order only.',
  wrong_area: 'This code is for deliveries in Dubai South only.',
  wrong_area_uae: 'This code is for deliveries in the UAE only.',
  min_order: 'Your order is below the minimum for this code.',
  unavailable: "We couldn't check that code right now. Please try again.",
  no_discount_item: "Discount codes can't be used on the Completely Customised Story.",
  wrong_story: 'This code is for the Completely Customised Story only. Add that story to your cart to use it.',
  need_account: 'Discount codes are for Hikaya members. Sign in or create a free account to use this code.',
  need_phone: 'One quick step: verify your WhatsApp number to use discount codes.',
};
const promoError = (reason, extra) => Object.assign(new Error(reason), { reason, userMessage: (extra && extra.message) || PROMO_MESSAGES[reason] || PROMO_MESSAGES.not_found });

// Returns the code row if it can be used by this email, otherwise throws a promoError.
// Codes limited to a delivery area. 'uae' can be checked from the delivery country up front;
// 'dubai_south' needs the address, so it is checked in reserve_discount when the order is placed.
function checkPromoRegion(promo, regionKey) {
  if (promo && promo.area === 'uae' && regionKey && regionKey !== 'UAE') throw promoError('wrong_area_uae');
}

async function loadPromo(code, { email, phone } = {}) {
  if (!code) return null;
  const c = String(code).trim().toUpperCase();
  if (!/^[A-Z0-9_-]{2,40}$/.test(c)) throw promoError('not_found');
  let rows;
  try { rows = await sb(`discount_codes?code=eq.${encodeURIComponent(c)}&select=*`); }
  catch (e) { throw promoError('unavailable'); }
  const r = rows[0];
  if (!r) throw promoError('not_found');
  const now = new Date();
  if (r.active === false) throw promoError('inactive');
  if (r.starts_at && new Date(r.starts_at) > now) throw promoError('not_started');
  if (r.expires_at && new Date(r.expires_at) < now) throw promoError('expired');
  if (r.max_uses != null && (r.uses_count || 0) >= r.max_uses) throw promoError('used_up');
  if (r.email) {
    if (!email) throw promoError('need_email');
    if (String(r.email).toLowerCase() !== String(email).trim().toLowerCase()) throw promoError('wrong_email');
  }
  // First-order-only codes: tell the shopper straight away when we can already see an earlier paid order.
  // (The definitive check runs atomically in reserve_discount when the order is placed.)
  if (r.first_order_only && (email || phone)) {
    let prior = [];
    try {
      const tail = String(phone || '').replace(/\D/g, '').slice(-8);
      const who = [email ? `email.ilike.${encodeURIComponent('"' + String(email).trim().toLowerCase().replace(/["\\%_]/g, m => '\\' + m) + '"')}` : null, tail.length === 8 ? `phone_digits.like.*${tail}` : null].filter(Boolean).join(',');
      prior = await sb(`orders?or=(${who})&payment_status=in.(paid,waived)&order_type=neq.test&select=id&limit=1`);
    } catch (e) { console.error('first-order check', e.message); }
    if (prior.length) {
      // Owner WhatsApp: a first-order code tried by someone who has ordered before (once per person per code per day).
      try {
        const { notify, dubaiDay } = require('./_ownerNotify');
        const person = email ? String(email).trim().toLowerCase() : String(phone || '');
        await notify(`firstcode:${c}:${person.slice(0, 120)}:${dubaiDay()}`, 'first_code_repeat', `🏷️ FIRST-ORDER CODE TRIED AGAIN (${c})`, [
          `${email || ''}${email && phone ? ' · ' : ''}${phone || ''}`,
          'This email or phone already has a paid order, so the code was refused',
          'Nothing to do unless you want to offer them a different code',
        ]);
      } catch (e) { console.error('first-code alert', e && e.message); }
      throw promoError('not_first_order');
    }
  }
  return {
    code: c, type: r.type, value: Number(r.value) || 0, tag: r.tag || 'campaign', firstOrderOnly: !!r.first_order_only,
    minOrderAed: r.min_order_aed != null ? Number(r.min_order_aed) : null, lockedEmail: r.email || null,
    area: r.area || null,
    // Story-locked codes (30 Nov 2026, e.g. CUSTOM30): take money off ONE book of that story only.
    storySlug: r.story_slug || null,
    customOk: customStoryOk(c), // one-day offer: may be used on the Completely Customised Story
  };
}

// What a 100%-free order becomes, based on why the code was issued.
function orderTypeForTag(tag) {
  return { influencer: 'influencer', compensation: 'replacement', test: 'test' }[tag] || 'gift';
}

// items: [{ story, extraCharacterName? }]  (anything price-related from the browser is ignored)
async function priceOrder({ regionKey, items, promoCode, email, auth }) {
  const region = REGIONS[regionKey];
  if (!region) throw Object.assign(new Error('bad region'), { userMessage: 'We currently deliver to the UAE and GCC only.' });
  if (!Array.isArray(items) || !items.length) throw Object.assign(new Error('empty'), { userMessage: 'Your cart is empty.' });
  if (items.length > 20) throw Object.assign(new Error('too many'), { userMessage: 'Please contact us for orders of more than 20 books.' });

  const stories = await loadStories(items.map(i => String(i.story || '')));
  const toAed = n => round2(n * AED_PER_UNIT[region.currency]);
  // Fixed-price books (Nov 2026, e.g. the Completely Customised Story, AED 199): always charged at their
  // own price, never discounted, and not counted towards bundle tiers or discount codes.
  const fixedAedOf = i => { const s = stories[i.story]; return s && Number(s.fixed_price_aed) > 0 ? Number(s.fixed_price_aed) : 0; };
  const regular = items.filter(i => !fixedAedOf(i));
  const fixedTotal = round2(items.reduce((sum, i) => sum + (fixedAedOf(i) ? codeAmountLocal(fixedAedOf(i), region) : 0), 0));
  const tier = tierFor(regular.length);
  const fullBooks = region.bookNow * regular.length;

  // Extra-character fee: only when the story really has one, at the database price (AED -> local).
  const rate = region.bookNow / REGIONS.UAE.bookNow;
  const extraFeeAed = items.reduce((sum, i) => {
    const s = stories[i.story];
    return sum + (i.extraCharacterName && s && s.has_extra_character ? Number(s.extra_character_fee_aed) || 0 : 0);
  }, 0);
  const extraFee = round2(extraFeeAed * rate);
  // Largest single-book extra fee (local currency): what a free_order code waives along with one book.
  const maxItemExtra = round2(items.reduce((m, i) => {
    const s = stories[i.story];
    return Math.max(m, i.extraCharacterName && s && s.has_extra_character ? Number(s.extra_character_fee_aed) || 0 : 0);
  }, 0) * rate);

  // Option A: the bundle discount.
  let booksTotal = fullBooks * (1 - tier.discountPct / 100);
  // Delivery (2 Dec 2026): UAE always free; other GCC countries always pay delivery, no free delivery for 2+ books.
  const freeDel = false;
  let deliveryFee = freeDel ? 0 : region.deliveryFee;
  let extra = extraFee;
  let bundleDiscountPct = tier.discountPct;
  let applied = null, promoNotBetter = false;

  // Option B: the code instead (never both). Members-only when the switch in
  // _member.js is on; email-locked codes are checked against the account (or checkout) email.
  let member = null;
  if (promoCode) {
    member = await verifiedMember(auth);
    if (DISCOUNTS_MEMBERS_ONLY && (!member.user || !member.phone)) throw promoError(member.reason || 'need_account');
    if (member.user) email = member.user.email || email;
    if (!member.phone) member = null; // no verified number to record on the redemption
  }
  const promo = await loadPromo(promoCode, { email });
  checkPromoRegion(promo, regionKey);
  /* Story-locked code (30 Nov 2026, e.g. CUSTOM30 = AED 30 off the Completely Customised Story): comes off ONE
     book of that story, including a fixed-price one. It is the only code such a book ever takes; normal books in
     the same cart keep their bundle discount (the two never touch the same book). */
  let storyCodeOff = 0;
  if (promo && promo.storySlug) {
    const slugOf = i => String(i.slug || (stories[i.story] && stories[i.story].slug) || '');
    const target = items.find(i => slugOf(i) === promo.storySlug);
    if (!target) throw promoError('wrong_story');
    const unit = fixedAedOf(target) ? codeAmountLocal(fixedAedOf(target), region) : region.bookNow;
    if (promo.type === 'fixed') storyCodeOff = Math.min(unit, codeAmountLocal(promo.value, region));
    else if (promo.type === 'percent') storyCodeOff = round2(unit * Math.min(100, promo.value) / 100);
    else if (promo.type === 'free_order') storyCodeOff = unit;
    if (!(storyCodeOff > 0)) throw promoError('not_found');
    applied = promo;
  } else if (promo && !regular.length) {
    const target = promo.customOk && promo.type === 'fixed' && items.find(i => stories[i.story] && stories[i.story].custom_story && fixedAedOf(i));
    if (!target) throw promoError('no_discount_item');
    storyCodeOff = Math.min(codeAmountLocal(fixedAedOf(target), region), codeAmountLocal(promo.value, region));
    applied = promo;
  }
  if (promo && !promo.storySlug && regular.length) {
    if (promo.minOrderAed != null && toAed(fullBooks) < promo.minOrderAed) {
      throw promoError('min_order', { message: `This code needs an order of at least AED ${promo.minOrderAed} (before discounts).` });
    }
    let b = fullBooks, d = freeDel ? 0 : region.deliveryFee, x = extraFee;
    if (promo.type === 'free_order') { b = region.bookNow * (regular.length - 1); d = 0; x = Math.max(0, extraFee - maxItemExtra); }
    else if (promo.type === 'free_shipping') d = 0;
    else if (promo.type === 'percent') b = fullBooks * (1 - Math.min(100, promo.value) / 100);
    else if (promo.type === 'fixed') b = Math.max(0, fullBooks - codeAmountLocal(promo.value, region));
    const withBundle = booksTotal + deliveryFee + extra;
    const withCode = b + d + x;
    if (promo.type === 'free_order' || withCode < withBundle - 0.001) {
      booksTotal = b; deliveryFee = d; extra = x; bundleDiscountPct = 0; applied = promo;
    } else {
      promoNotBetter = true; // bundle already gives more; the code is not used up
    }
  }

  booksTotal += fixedTotal - storyCodeOff; // fixed-price books are added after every discount (a story-locked code is their only one)
  const listValue = fullBooks + fixedTotal + region.deliveryFee + extraFee;
  const total = round2(booksTotal + deliveryFee + extra);
  // List price of each book in AED, in cart order (Tabby / Tamara order lines).
  const unitListAed = items.map(i => fixedAedOf(i) ? toAed(codeAmountLocal(fixedAedOf(i), region)) : toAed(region.bookNow));
  const chargedAed = toAed(total);
  return {
    currency: region.currency, total, chargedAed,
    listValueAed: toAed(listValue),
    promoDiscountAed: applied ? round2(toAed(listValue) - chargedAed) : 0,
    promo: applied, promoNotBetter, memberPhone: applied && member ? member.phone : null, unitListAed,
    breakdown: { fixedTotal, perBook: round2(booksTotal / items.length), booksTotal: round2(booksTotal), deliveryFee: round2(deliveryFee), extraFee: round2(extra), bundleDiscountPct, promo: applied ? applied.code : null },
  };
}

// Supabase RPC helpers for the atomic code reservation (service key only).
async function rpc(fn, args) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`rpc ${fn} ${res.status} ${JSON.stringify(data).slice(0, 200)}`);
  return data;
}
// The verified number is recorded on the redemption, and a code with a
// per-customer limit is also refused when that number has already used it.
async function reserveDiscount(code, order, total, memberPhone) {
  const phone = memberPhone || null;
  if (phone) {
    try {
      const c = await sb(`discount_codes?code=eq.${encodeURIComponent(String(code).toUpperCase())}&select=max_uses_per_email`);
      const limit = c[0] && c[0].max_uses_per_email;
      if (limit != null) {
        const since = new Date(Date.now() - 2 * 3600e3).toISOString();
        const used = await sb(`discount_redemptions?code=eq.${encodeURIComponent(String(code).toUpperCase())}&phone=eq.${encodeURIComponent(phone)}&or=(status.eq.redeemed,and(status.eq.reserved,created_at.gt.${since}))&select=id`);
        if (used.length >= limit) return 'used_by_you';
      }
    } catch (e) { console.error('reserveDiscount phone check', e.message); }
  }
  const result = await rpc('reserve_discount', {
    p_code: code, p_order_id: order.id, p_order_number: order.order_number, p_email: order.email,
    p_discount_aed: order.promo_discount_aed || 0, p_total_aed: total,
  });
  if (result === 'ok' && phone) {
    await fetch(`${SUPABASE_URL}/rest/v1/discount_redemptions?order_id=eq.${order.id}`, {
      method: 'PATCH',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone }),
    }).catch(e => console.error('redemption phone', e.message));
  }
  return result;
}
const settleDiscount = (orderId, success) => rpc('settle_discount', { p_order_id: orderId, p_success: !!success })
  .catch(e => { console.error('settle_discount failed', orderId, e.message); return null; });

module.exports = { priceOrder, loadPromo, checkPromoRegion, orderTypeForTag, reserveDiscount, settleDiscount, PROMO_MESSAGES, REGIONS, AED_PER_UNIT, SUPABASE_URL, SUPABASE_KEY, SUPABASE_ANON_KEY };
