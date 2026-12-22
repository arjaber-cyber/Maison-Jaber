/* Hikaya by Maison Jaber — shared shopping cart.
   Include with: <script src="/cart.js" defer></script>

   Stores multiple book orders (each with its own story/child/photos) so a
   parent can order for more than one child in a single checkout, and
   applies bundle pricing based on how many books are in the cart.

   BUNDLE TIERS (placeholder — adjust to whatever margin makes sense):
     1 book  -> full price, standard delivery fee
     2 books -> 10% off each book (delivery still charged outside the UAE)
     3+ books -> 15% off each book (delivery still charged outside the UAE)
   These percentages are a starting guess, not something the business
   confirmed — treat as a placeholder to tune once real numbers exist.
*/

window.HIKAYA_BUNDLE_TIERS = [
  { minItems: 1, discountPct: 0, freeDelivery: false },
  { minItems: 2, discountPct: 10, freeDelivery: false },
  { minItems: 3, discountPct: 15, freeDelivery: false },
];

(function () {
  const CART_KEY = 'hikaya_cart_v1';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch {
      return [];
    }
  }

  // Privacy (Nov 2026): carts saved before this change kept a small copy of the child's photo
  // (photoThumb) on the device. Nothing reads it, so remove it once from existing carts.
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (raw && raw.indexOf('photoThumb') !== -1) {
      localStorage.setItem(CART_KEY, JSON.stringify((JSON.parse(raw) || []).map(i => { const c = Object.assign({}, i); delete c.photoThumb; return c; })));
    }
  } catch (e) { /* leave the cart as it is */ }

  function saveCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartBadges();
  }

  // item shape: { id, story, slug, childName, ageEdition, bookLanguage, dedication, photoPaths: [private storage paths], ... }  (never the photos themselves)
  function addToCart(item) {
    const items = getCart();
    item.id = item.id || `item_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    items.push(item);
    saveCart(items);
    return item.id;
  }

  // Change fields on one book already in the cart (e.g. the first-page message).
  function updateItem(id, changes) {
    saveCart(getCart().map(i => (i.id === id ? Object.assign({}, i, changes) : i)));
  }

  function removeFromCart(id) {
    saveCart(getCart().filter(i => i.id !== id));
  }

  function clearCart() {
    saveCart([]);
  }

  function bundleTierFor(count) {
    let tier = window.HIKAYA_BUNDLE_TIERS[0];
    for (const t of window.HIKAYA_BUNDLE_TIERS) {
      if (count >= t.minItems) tier = t;
    }
    return tier;
  }

  // Bundle total for `count` books in a region (no extras, no codes), using the same tiers and
  // formula as computeCartPricing below and the server (_pricing.js). Used for the homepage and
  // personalise-page sibling messages so they always match what the cart will charge.
  // saving = what the same books cost without the bundle (full price + one delivery fee) minus total.
  function bundleTotalFor(count, region) {
    const tier = bundleTierFor(count);
    const books = region.bookNow * (1 - tier.discountPct / 100) * count;
    const delivery = tier.freeDelivery ? 0 : (region.deliveryFee || 0);
    const total = Math.round((books + delivery) * 100) / 100;
    const full = region.bookNow * count + (region.deliveryFee || 0);
    return { tier, total, saving: Math.round((full - total) * 100) / 100 };
  }

  // Computes per-item and total pricing for the current cart, given a
  // region object from region.js (window.hikayaRegion()).
  // Fixed-price books (Nov 2026, e.g. the Completely Customised Story): their own price in the
  // shopper's currency, never discounted, and not counted towards the bundle tiers. Mirrors _pricing.js.
  function fixedPriceOf(item, region) {
    const aed = Number(item && item.fixedPriceAed) || 0;
    if (!aed) return 0;
    return window.hikayaCodeAmount ? window.hikayaCodeAmount(aed, region) : aed;
  }

  // Computes per-item and total pricing for the current cart, given a
  // region object from region.js (window.hikayaRegion()).
  function computeCartPricing(region) {
    const items = getCart();
    const regularCount = items.filter(i => !fixedPriceOf(i, region)).length;
    const fixedTotal = items.reduce((sum, i) => sum + fixedPriceOf(i, region), 0);
    const tier = bundleTierFor(regularCount);
    const perBookFull = region.bookNow;
    const perBookDiscounted = perBookFull * (1 - tier.discountPct / 100);
    const booksTotal = perBookDiscounted * regularCount + fixedTotal;
    // Delivery (2 Dec 2026): UAE always free; every other GCC country always pays its delivery fee, however many books.
    const deliveryFee = region.deliveryFee || 0;
    // Extra-character fees (e.g. a real photo of a story's optional parent
    // character) are a separate customization charge, not part of the base
    // book price -- they're added on top, not discounted by the bundle tier.
    const extraCharacterFeeAed = items.reduce((sum, item) => sum + (item.extraCharacterFeeAed || 0), 0);
    const extraCharacterFee = window.hikayaConvertFromAed ? window.hikayaConvertFromAed(extraCharacterFeeAed, region) : 0;
    const total = booksTotal + deliveryFee + extraCharacterFee;
    return {
      items, tier, perBookFull, perBookDiscounted,
      booksTotal, deliveryFee, extraCharacterFee, total,
      itemCount: items.length, regularCount, fixedTotal,
      fullSubtotal: perBookFull * regularCount + fixedTotal,
    };
  }

  function updateCartBadges() {
    const count = getCart().length;
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  /* ---- Story covers for cart / book-added / checkout ----
     Items saved before covers were stored only carry the story title, so we
     look the cover up from the live catalogue by slug, then by title. */
  const LEGACY_SLUGS = { 'The Bravest Little One': 'bravest-little-one', 'The Cloud Ship': 'cloud-ship', "The Star Who Couldn't Sleep": 'star-who-couldnt-sleep' };
  let storiesPromise = null;
  function loadStories() {
    if (!storiesPromise) {
      storiesPromise = fetch('/.netlify/functions/get-stories', { headers: { Accept: 'application/json' } })
        .then(r => r.json()).then(d => (Array.isArray(d) ? d : d.stories) || []).catch(() => []);
    }
    return storiesPromise;
  }
  async function storyFor(item) {
    const all = await loadStories();
    const slug = item.slug || LEGACY_SLUGS[item.story];
    return all.find(s => slug && s.slug === slug) || all.find(s => s.title === item.story) || null;
  }
  async function coverFor(item) {
    if (item.coverUrl) return item.coverUrl;
    const s = await storyFor(item);
    return (s && s.cover_image_url) || null;
  }
  // Puts the real cover inside a placeholder element; the gradient stays if there is no cover.
  function paintCover(el, url) {
    if (!el || !url) return;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;border-radius:inherit;';
    img.onload = () => { el.textContent = ''; el.appendChild(img); el.classList.add('has-cover'); el.style.background = 'none'; };
    img.src = url;
  }
  function paintCovers(root, selector) {
    paintTitles(root);
    const cart = getCart();
    (root || document).querySelectorAll(selector).forEach(el => {
      const item = cart.find(i => i.id === el.dataset.itemId);
      if (item) coverFor(item).then(url => paintCover(el, url));
    });
  }

  /* Story titles in the page language (Dec 2026). A cart item stores the English title, so on the Arabic site
     cart, checkout and "added to cart" showed English titles. Elements carry data-item-title="<item id>". */
  function paintTitles(root) {
    const els = (root || document).querySelectorAll('[data-item-title]');
    if (!els.length) return;
    const cart = getCart();
    const isAr = () => document.documentElement.lang === 'ar';
    els.forEach(el => {
      const item = cart.find(i => i.id === el.getAttribute('data-item-title'));
      if (!item) return;
      if (!isAr()) { if (item.story) el.textContent = item.story; return; }
      storyFor(item).then(s => { if (s && s.title_ar && isAr()) el.textContent = String(s.title_ar).replace(/\[NAME\]/g, item.childName || 'الاسم'); });
    });
  }
  document.addEventListener('hikaya:langchange', () => setTimeout(paintTitles, 0));

  window.hikayaCart = {
    getCart, addToCart, removeFromCart, clearCart, updateItem,
    bundleTierFor, bundleTotalFor, computeCartPricing, fixedPriceOf, updateCartBadges,
    loadStories, storyFor, coverFor, paintCover, paintCovers, paintTitles,
  };

  document.addEventListener('DOMContentLoaded', updateCartBadges);
})();
