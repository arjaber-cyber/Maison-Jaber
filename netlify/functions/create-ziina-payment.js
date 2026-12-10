// netlify/functions/create-ziina-payment.js
//
// Checkout -> Ziina. Prices the cart on the server (see _pricing.js), saves
// the order as "awaiting_payment", creates a Ziina payment for the AED
// amount and returns Ziina's hosted payment page URL. The order is only
// marked paid once Ziina confirms it (webhook or status check).
//
// POST { fullName, email, phone, address, city, country (UAE|Saudi|...),
//        infoConfirmed (required), marketingOptIn, items:[{story, childName (as printed, in the book language), childNameTyped, photoConsent (required), ageEdition, gender,
//        dedication, extraCharacterName}], promoCode, returnPath }
// Env: ZIINA_API_KEY, ZIINA_TEST_MODE (true = Ziina sandbox, no real money),
//      SUPABASE_SERVICE_ROLE_KEY, ZIINA_WEBHOOK_SECRET
//
// Discount codes: the code's use is reserved for this order (atomic, so a
// single-use code can't be used twice) and only counts once Ziina confirms
// payment. A code that makes the order free (AED 0) skips Ziina entirely:
// the order is saved as "waived", goes straight to "received", and is
// flagged as a gift / influencer / replacement order so it never counts as
// revenue.

const { priceOrder, orderTypeForTag, reserveDiscount, settleDiscount, PROMO_MESSAGES, SUPABASE_URL, SUPABASE_KEY, SUPABASE_ANON_KEY } = require('./_pricing');
const { sendConfirmation } = require('./_ziina');

const { checkOrderRules } = require('./_orderRules');
const { normBookLang } = require('./_bookLangs');
const { saveAttribution } = require('./_attribution');
const { gaSummary } = require('./_gaSummary');
const json = (code, body) => ({ statusCode: code, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });
const testMode = () => ['true', '1', 'yes', 'on'].includes(String(process.env.ZIINA_TEST_MODE || '').trim().toLowerCase());

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  let o;
  try { o = JSON.parse(event.body || '{}'); } catch { return json(400, { error: 'Invalid request.' }); }

  const req = ['fullName', 'email', 'phone', 'address', 'city', 'country'];
  if (req.some(k => !String(o[k] || '').trim())) return json(400, { error: 'Please fill in your name, email, phone, address, and city.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(o.email).trim())) return json(400, { error: 'Please enter a valid email address.' });
  const ruleErr = checkOrderRules(o);
  if (ruleErr) return json(400, ruleErr);

  // Logged-in customers: attach the order to their account email (best effort).
  let email = String(o.email).trim();
  const auth = event.headers.authorization || event.headers.Authorization;
  if (auth) {
    try {
      const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: { Authorization: auth, apikey: SUPABASE_ANON_KEY } });
      if (r.ok) { const u = await r.json(); if (u.email) email = u.email; }
    } catch {}
  }

  let price;
  try {
    price = await priceOrder({ regionKey: o.country, items: o.items, promoCode: o.promoCode, email, auth: event.headers.authorization || event.headers.Authorization });
  } catch (e) {
    return json(400, { error: e.userMessage || 'We could not price your order. Please try again.', reason: e.reason });
  }
  const free = price.chargedAed === 0;
  if (!free && !process.env.ZIINA_API_KEY) return json(503, { error: 'Online payment is not available right now. Please try again later.' });
  if (!free && price.chargedAed < 2) return json(400, { error: 'This order total is too small to pay online. Please contact us.' });

  // Photos are stored privately by upload-child-photo.js; the order keeps only their storage paths.
  const PHOTO_PATH = /^\d{4}-\d{2}-\d{2}\/[0-9a-f]{32}\.(jpg|png|webp)$/;
  const paths = list => (Array.isArray(list) ? list : []).map(String).filter(p => PHOTO_PATH.test(p)).slice(0, 5);
  const cleanItems = o.items.map(i => ({
    story: String(i.story || ''), slug: i.slug ? String(i.slug).slice(0, 80) : null, childName: String(i.childName || '').slice(0, 60), childNameTyped: String(i.childNameTyped || i.childName || '').slice(0, 60), photoConsent: i.photoConsent === true, photoConsentAt: i.photoConsentAt ? String(i.photoConsentAt).slice(0, 40) : null, childAge: i.childAge ? String(i.childAge).slice(0, 3) : null, ageEdition: String(i.ageEdition || ''),
    gender: String(i.gender || ''), dedication: String(i.dedication || '').slice(0, 600), bookLanguage: normBookLang(i.bookLanguage), siteLang: i.siteLang === 'ar' ? 'ar' : 'en', extraCharacterName: i.extraCharacterName ? String(i.extraCharacterName) : null,
    photoPaths: paths(i.photoPaths), extraCharacterPhotoPaths: paths(i.extraCharacterPhotoPaths),
    // Photo to be added after ordering (add-photo.html); only when no child photo came with the book.
    photoLater: i.photoLater === true && !paths(i.photoPaths).length,
    // Family members who appear in the story: a free photo each, or an AI-illustrated character.
    supportingChoice: ['photos', 'avatar'].includes(i.supportingChoice) ? i.supportingChoice : null,
    supportingCharacters: (Array.isArray(i.supportingCharacters) ? i.supportingCharacters : [])
      .filter(c => c && ['mother', 'father', 'grandfather', 'grandmother', 'teacher', 'friend'].includes(c.role)).slice(0, 4)
      .map(c => ({ role: c.role, photoPaths: paths(c.photoPaths).slice(0, 2) })),
    supportingPhotoConsent: i.supportingPhotoConsent === true,
    // Completely Customised Story (Nov 2026): the parent's story brief and any characters they added
    // (name, who they are, an optional photo each). Empty for every other story.
    storyBrief: i.storyBrief ? String(i.storyBrief).slice(0, 2000) : null,
    storyStyle: i.storyStyle === 'cartoon3d' ? 'cartoon3d' : (i.storyStyle === 'real' ? 'real' : null), // Customised Story look (3 Dec 2026)
    audience: ['child', 'adult', 'couple', 'family'].includes(i.audience) ? i.audience : 'child', // who the book is for (Dec 2026)
    characterPreviewId: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(String(i.characterPreviewId || '')) ? String(i.characterPreviewId) : null, // free character preview they chose (Dec 2026)
    customCharacters: (Array.isArray(i.customCharacters) ? i.customCharacters : []).slice(0, 12)
      .map(c => ({ name: String((c && c.name) || '').trim().slice(0, 40), relation: String((c && c.relation) || '').trim().slice(0, 60), photoPaths: paths(c && c.photoPaths).slice(0, 1) }))
      .filter(c => c.name || c.relation || c.photoPaths.length),
    customPhotoConsent: i.customPhotoConsent === true,
  }));
  const orderNumber = `HK-${Date.now().toString().slice(-8)}`;

  // Gift sent straight to someone else: keep the recipient with the delivery address,
  // so whoever packs and ships the order sees it next to the address.
  // ("Is this a gift?" was removed from checkout: every book ships gift-packaged anyway.)
  // Flat / villa number is its own field at checkout; it is kept on its own and also put in front of
  // the map-picked address, so emails, invoices and the admin all show the full delivery address.
  const unitNumber = String(o.unitNumber || '').trim().slice(0, 40);
  const pickedAddress = String(o.address).trim();
  const deliveryAddress = unitNumber ? `${unitNumber}, ${pickedAddress}` : pickedAddress;
  const coord = (v, max) => { const n = Number(v); return v !== null && v !== '' && Number.isFinite(n) && Math.abs(n) <= max ? n : null; };
  const locationLat = coord(o.locationLat, 90), locationLng = coord(o.locationLng, 180);
  const nowIso = new Date().toISOString();

  // 1) Save the order first, so nothing is ever paid without a record.
  const save = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({
      order_number: orderNumber, full_name: String(o.fullName).trim(), email, phone: String(o.phone).trim(),
      address: deliveryAddress, city: String(o.city).trim(), country: o.country,
      unit_number: unitNumber || null, location_lat: locationLat, location_lng: locationLng,
      payment_method: free ? 'free' : 'ziina', amount: price.total, currency: price.currency, charged_aed: price.chargedAed,
      is_gift: false, gift_message: null,
      marketing_opt_in: o.marketingOptIn === true, info_confirmed_at: nowIso, photo_consent_at: cleanItems.some(i => i.photoConsent) ? nowIso : null,
      items: JSON.stringify(cleanItems), bundle_discount_pct: price.breakdown.bundleDiscountPct, promo_code: price.breakdown.promo,
      list_value_aed: price.listValueAed, promo_discount_aed: price.promoDiscountAed,
      order_type: free && price.promo ? orderTypeForTag(price.promo.tag) : 'sale',
      order_type_note: free && price.promo ? `Free order via code ${price.promo.code}` : null,
      payment_status: 'awaiting_payment', order_status: 'pending_payment', created_at: new Date().toISOString(),
    }),
  });
  if (!save.ok) {
    console.error('order save failed', save.status, await save.text().catch(() => ''));
    return json(500, { error: 'We could not start your order. Please try again.' });
  }
  const [saved] = await save.json();
  // Where this customer came from (tagged link, ad, post, Google...). Best effort, never blocks the order.
  await saveAttribution(saved.id, o.attribution, event);

  // Opted in to promotions at checkout: add them to the mailing list the CRM sends from.
  if (o.marketingOptIn === true) {
    const lang = (cleanItems[0] && cleanItems[0].siteLang) === 'ar' ? 'ar' : 'en';
    await fetch(`${SUPABASE_URL}/rest/v1/newsletter_subscribers?on_conflict=email`, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates' },
      body: JSON.stringify({ email: email.toLowerCase(), lang, subscribed_at: nowIso }),
    }).catch(e => console.warn('newsletter opt-in save failed', e));
  }
  const patchOrder = body => fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${saved.id}`, {
    method: 'PATCH', headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify(body),
  }).then(r => r.json()).then(rows => rows[0]).catch(() => null);

  // 1b) Hold the discount code for this order (atomic use-limit check).
  if (price.promo) {
    let r;
    try { r = await reserveDiscount(price.promo.code, saved, price.chargedAed, price.memberPhone); }
    catch (e) { console.error('reserve_discount failed', e.message); r = 'unavailable'; }
    if (r !== 'ok') {
      await patchOrder({ payment_status: 'code_rejected', order_status: 'cancelled', admin_notes: `Code ${price.promo.code} rejected at checkout: ${r}` });
      return json(400, { error: (PROMO_MESSAGES[r] || PROMO_MESSAGES.not_found) + ' Please remove the code and try again.', reason: r });
    }
  }

  // 1c) Fully covered by a code: nothing to pay, so no Ziina.
  if (free) {
    const now = new Date().toISOString();
    const done = await patchOrder({ payment_status: 'waived', order_status: 'received', status_updated_at: now, stage_history: [{ stage: 'received', at: now }] });
    await settleDiscount(saved.id, true);
    if (done) await sendConfirmation(done).catch(e => console.error('confirmation email failed', e));
    return json(200, { free: true, orderNumber, trackingToken: saved.tracking_token, total: 0, currency: price.currency, chargedAed: 0, ga: gaSummary(done || saved) });
  }

  // 2) Create the Ziina payment for the server-calculated AED amount.
  const host = event.headers['x-forwarded-host'] || event.headers.host;
  const path = /^\/[a-z0-9/_-]*checkout\.html$/i.test(o.returnPath || '') ? o.returnPath : '/checkout.html';
  const back = `https://${host}${path}?order=${encodeURIComponent(orderNumber)}&pi={PAYMENT_INTENT_ID}`;
  let intent;
  try {
    const res = await fetch('https://api-v2.ziina.com/api/payment_intent', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.ZIINA_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount: Math.round(price.chargedAed * 100), // fils
        currency_code: 'AED',
        message: `Hikaya by Maison Jaber - order ${orderNumber}`,
        success_url: back + '&ziina=success',
        cancel_url: back + '&ziina=cancel',
        failure_url: back + '&ziina=failed',
        test: testMode(),
      }),
    });
    intent = await res.json().catch(() => ({}));
    if (!res.ok || !intent.id || !intent.redirect_url) throw new Error(`Ziina ${res.status} ${JSON.stringify(intent).slice(0, 200)}`);
  } catch (e) {
    console.error('ziina create failed', e.message);
    await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${saved.id}`, {
      method: 'PATCH', headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ payment_status: 'payment_start_failed' }),
    }).catch(() => {});
    if (price.promo) await settleDiscount(saved.id, false);
    return json(502, { error: 'We could not reach our payment provider. Please try again in a moment.' });
  }

  // 3) Link the payment to the order (the webhook finds the order by this id).
  await fetch(`${SUPABASE_URL}/rest/v1/orders?id=eq.${saved.id}`, {
    method: 'PATCH', headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ziina_payment_id: intent.id }),
  });

  return json(200, { redirectUrl: intent.redirect_url, orderNumber, trackingToken: saved.tracking_token, promoNotBetter: price.promoNotBetter, total: price.total, currency: price.currency, chargedAed: price.chargedAed, test: testMode() });
};
