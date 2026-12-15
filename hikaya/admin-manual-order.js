/* Hikaya dashboard — "New order" (Dec 2026).
   Add an order by hand for customers who order on WhatsApp / Instagram DM / phone.
   Saves through /.netlify/functions/create-manual-order (admin password), then the
   order shows in the normal pipeline at "Received", with its own tracking link,
   invoice and add-photo link. Loaded by admin.html after admin-orders.js. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BOOK_LANGS = [['en', 'English'], ['ar', 'Arabic'], ['de', 'German'], ['zh', 'Mandarin'], ['ru', 'Russian']];
  const COUNTRIES = [['UAE', 'UAE', '971'], ['Saudi', 'Saudi Arabia', '966'], ['Qatar', 'Qatar', '974'], ['Kuwait', 'Kuwait', '965'], ['Bahrain', 'Bahrain', '973'], ['Oman', 'Oman', '968']];
  const BOOK_AED = 169, WAS_AED = 199, CUSTOM_AED = 199, DELIVERY_AED = 30; // keep in step with _pricing.js
  let stories = [], books = [], totalTouched = false;

  /* ---------- Styles (scoped to .mo-) ---------- */
  const css = document.createElement('style');
  css.textContent = `
  .mo-open { margin-top:10px; }
  .mo-back { position:fixed; inset:0; background:rgba(43,28,18,.45); z-index:9000; display:flex; align-items:flex-start; justify-content:center; overflow-y:auto; padding:24px 12px; }
  .mo-dlg { background:var(--bg,#FBF6EE); border-radius:20px; width:100%; max-width:720px; box-shadow:0 20px 60px rgba(0,0,0,.25); }
  .mo-top { display:flex; align-items:center; justify-content:space-between; padding:18px 22px; border-bottom:1px solid var(--line,#e8dccb); position:sticky; top:0; background:inherit; border-radius:20px 20px 0 0; z-index:1; }
  .mo-top h2 { margin:0; font-size:20px; font-family:Georgia,serif; }
  .mo-x { border:0; background:none; font-size:26px; line-height:1; cursor:pointer; color:var(--ink-soft,#7d6a5a); padding:4px 8px; }
  .mo-body { padding:18px 22px 6px; }
  .mo-sec { background:#fff; border:1px solid var(--line,#e8dccb); border-radius:14px; padding:14px 16px; margin-bottom:14px; }
  .mo-sec > h3 { margin:0 0 10px; font-size:12px; text-transform:uppercase; letter-spacing:.06em; color:var(--ink-soft,#7d6a5a); display:flex; justify-content:space-between; align-items:center; }
  .mo-grid { display:grid; grid-template-columns:1fr 1fr; gap:10px 12px; }
  .mo-grid .full { grid-column:1/-1; }
  .mo-f label { display:block; font-size:12px; font-weight:700; color:var(--ink-soft,#7d6a5a); margin-bottom:4px; }
  .mo-f input, .mo-f select, .mo-f textarea { width:100%; box-sizing:border-box; border:1px solid var(--line,#e8dccb); border-radius:10px; padding:9px 11px; font:inherit; font-size:14px; background:#fff; color:var(--ink,#2b1c12); }
  .mo-f textarea { min-height:64px; resize:vertical; }
  .mo-phone { display:flex; gap:6px; } .mo-phone select { width:auto; flex:none; } .mo-phone input { flex:1; }
  .mo-book { border:1px dashed var(--line,#e8dccb); border-radius:12px; padding:12px; margin-bottom:10px; background:#FFFCF7; }
  .mo-book-h { display:flex; justify-content:space-between; align-items:center; font-weight:700; font-size:14px; margin-bottom:8px; }
  .mo-rm { border:0; background:none; color:#a3402b; font:inherit; font-size:12px; font-weight:700; cursor:pointer; }
  .mo-pics { display:flex; gap:8px; flex-wrap:wrap; align-items:center; margin-top:6px; }
  .mo-pics img { width:56px; height:56px; object-fit:cover; border-radius:8px; }
  .mo-hint { font-size:12px; color:var(--ink-soft,#7d6a5a); margin-top:4px; }
  .mo-sum { display:flex; justify-content:space-between; align-items:center; font-size:13px; color:var(--ink-soft,#7d6a5a); margin-top:8px; }
  .mo-chk { display:flex; gap:8px; align-items:flex-start; font-size:13px; font-weight:600; margin-top:10px; } .mo-chk input { width:auto; margin-top:2px; }
  .mo-foot { display:flex; gap:10px; justify-content:flex-end; align-items:center; padding:14px 22px 20px; flex-wrap:wrap; }
  .mo-err { color:#a3402b; font-size:13px; font-weight:700; flex:1; min-width:180px; }
  @media (max-width:600px) { .mo-grid { grid-template-columns:1fr; } .mo-back { padding:0; } .mo-dlg { border-radius:0; min-height:100%; } .mo-top { border-radius:0; } .mo-foot .op-btn { flex:1; } }`;
  document.head.appendChild(css);

  /* ---------- Button next to the Orders title ---------- */
  function addButton() {
    const head = document.querySelector('[data-panel="orders"] .page-head');
    if (!head || $('mo-open')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'mo-open'; b.className = 'op-btn primary mo-open';
    b.innerHTML = '<span aria-hidden="true">＋</span> New order (WhatsApp / manual)';
    b.onclick = open;
    head.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addButton); else addButton();

  /* ---------- Data ---------- */
  async function loadStories() {
    if (stories.length) return;
    try {
      const j = await fetch('/.netlify/functions/get-stories', { headers: { Accept: 'application/json' } }).then(r => r.json());
      stories = (j.stories || []).filter(s => s.active !== false && s.slug);
    } catch (_) { stories = []; }
  }
  const storyBy = slug => stories.find(s => s.slug === slug);
  const isCustom = s => !!(s && (s.custom_story || s.slug === 'completely-customised-story'));
  const blankBook = () => ({ slug: '', childName: '', childAge: '', ageEdition: '', gender: '', bookLanguage: 'en', dedication: '', storyBrief: '', storyStyle: 'real', photoPaths: [], previews: [] });

  /* Suggested total in AED (same rules as the shop): AED 169 a book, AED 199 for the
     Completely Customised Story (never discounted, not counted in the bundle tiers);
     2 books 10% off, 3+ 15% off; outside the UAE AED 30 delivery on a single-book order. */
  function suggest() {
    const country = ($('mo-country') || {}).value || 'UAE';
    const picked = books.filter(b => b.slug);
    const custom = picked.filter(b => isCustom(storyBy(b.slug)));
    const normal = picked.length - custom.length;
    const pct = normal >= 3 ? 15 : normal >= 2 ? 10 : 0;
    const sub = normal * BOOK_AED * (1 - pct / 100) + custom.length * CUSTOM_AED;
    const delivery = country !== 'UAE' && picked.length === 1 ? DELIVERY_AED : 0;
    return { total: Math.round((sub + delivery) * 100) / 100, pct, delivery, list: normal * WAS_AED + custom.length * CUSTOM_AED + delivery, n: picked.length };
  }

  /* ---------- Modal ---------- */
  async function open() {
    if (!window.hkOrders || !window.hkOrders.password()) { alert('Sign in to the dashboard first.'); return; }
    books = [blankBook()]; totalTouched = false;
    const back = document.createElement('div');
    back.className = 'mo-back'; back.id = 'mo-back';
    back.innerHTML = `
    <div class="mo-dlg" role="dialog" aria-modal="true" aria-labelledby="mo-title">
      <div class="mo-top"><h2 id="mo-title">New manual order</h2><button class="mo-x" type="button" aria-label="Close" data-close>×</button></div>
      <form class="mo-body" id="mo-form" novalidate>
        <div class="mo-sec"><h3>Customer</h3>
          <div class="mo-grid">
            <div class="mo-f"><label for="mo-name">Parent’s name</label><input id="mo-name" autocomplete="off"></div>
            <div class="mo-f"><label for="mo-phone">WhatsApp / phone *</label>
              <div class="mo-phone"><select id="mo-dial" aria-label="Country code">${COUNTRIES.map(c => `<option value="${c[2]}">+${c[2]}</option>`).join('')}<option value="">Other</option></select><input id="mo-phone" inputmode="tel" placeholder="50 123 4567" required></div>
              <div class="mo-hint">Paste a full number (+44…) to use any country.</div></div>
            <div class="mo-f"><label for="mo-email">Email (optional)</label><input id="mo-email" type="email" inputmode="email" autocomplete="off"></div>
            <div class="mo-f"><label for="mo-channel">Ordered via</label><select id="mo-channel">${['WhatsApp', 'Instagram DM', 'TikTok DM', 'Phone call', 'In person', 'Other'].map(c => `<option>${c}</option>`).join('')}</select></div>
          </div>
        </div>
        <div class="mo-sec"><h3>Delivery</h3>
          <div class="mo-grid">
            <div class="mo-f"><label for="mo-country">Country</label><select id="mo-country">${COUNTRIES.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select></div>
            <div class="mo-f"><label for="mo-city">City / emirate</label><input id="mo-city" placeholder="Dubai"></div>
            <div class="mo-f"><label for="mo-unit">Flat / villa no.</label><input id="mo-unit"></div>
            <div class="mo-f"><label for="mo-address">Address / area / pin link</label><input id="mo-address" placeholder="Building, street, area or a Google Maps link"></div>
          </div>
          <div class="mo-hint">Not sure yet? Leave it empty and add it in the notes later.</div>
        </div>
        <div class="mo-sec"><h3><span>Books</span><button type="button" class="op-btn sm2" id="mo-add">＋ Add another book</button></h3>
          <div id="mo-books"></div>
        </div>
        <div class="mo-sec"><h3>Payment</h3>
          <div class="mo-grid">
            <div class="mo-f"><label for="mo-type">Order type</label><select id="mo-type"><option value="sale">Sale (counts as revenue)</option><option value="gift">Gift (free)</option><option value="influencer">Influencer (free)</option><option value="replacement">Replacement</option><option value="test">Test</option></select></div>
            <div class="mo-f"><label for="mo-total">Total (AED)</label><input id="mo-total" type="number" inputmode="decimal" min="0" step="0.01"><div class="mo-hint" id="mo-suggest"></div></div>
            <div class="mo-f"><label for="mo-paystat">Payment</label><select id="mo-paystat"><option value="pending">Not paid yet</option><option value="paid">Paid</option></select></div>
            <div class="mo-f"><label for="mo-paymeth">Paid / paying by</label><select id="mo-paymeth"><option value="ziina_link">Ziina payment link</option><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="tabby">Tabby</option><option value="tamara">Tamara</option><option value="other">Other</option></select></div>
            <div class="mo-f full"><label for="mo-notes">Internal notes</label><textarea id="mo-notes" placeholder="Anything from the chat: delivery date wanted, gift for someone else, special requests…"></textarea></div>
          </div>
          <label class="mo-chk" id="mo-mail-row"><input type="checkbox" id="mo-mail"> Email the customer the order confirmation (only when paid and an email is given)</label>
        </div>
      </form>
      <div class="mo-foot"><span class="mo-err" id="mo-err" role="alert"></span><button type="button" class="op-btn ghost" data-close>Cancel</button><button type="button" class="op-btn primary" id="mo-save">Save order</button></div>
    </div>`;
    document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    back.querySelectorAll('[data-close]').forEach(b => b.onclick = close);
    back.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    $('mo-add').onclick = () => { books.push(blankBook()); renderBooks(); };
    $('mo-total').oninput = () => { totalTouched = true; };
    $('mo-country').onchange = () => { const c = COUNTRIES.find(x => x[0] === $('mo-country').value); if (c && !$('mo-phone').value.trim().startsWith('+')) $('mo-dial').value = c[2]; updateTotal(); };
    $('mo-type').onchange = syncPay; $('mo-paystat').onchange = syncPay;
    $('mo-save').onclick = submit;
    $('mo-books').innerHTML = '<div class="mo-hint">Loading stories…</div>';
    await loadStories();
    renderBooks(); syncPay();
    $('mo-name').focus();
  }
  function close() { const b = $('mo-back'); if (b) b.remove(); document.body.style.overflow = ''; }

  function syncPay() {
    const free = $('mo-type').value !== 'sale';
    ['mo-total', 'mo-paystat', 'mo-paymeth'].forEach(id => { $(id).disabled = free; });
    if (free) { $('mo-total').value = '0'; $('mo-suggest').textContent = 'Free order: not counted as revenue.'; }
    else { if ($('mo-total').value === '0') totalTouched = false; updateTotal(); }
    $('mo-paymeth').disabled = free;
  }

  function updateTotal() {
    if (!$('mo-total') || $('mo-type').value !== 'sale') return;
    const s = suggest();
    if (!totalTouched) $('mo-total').value = s.n ? s.total : '';
    $('mo-suggest').innerHTML = s.n ? `Shop price: <b>AED ${s.total}</b>${s.pct ? ` · ${s.pct}% bundle` : ''}${s.delivery ? ` · incl. AED ${s.delivery} delivery` : ''}${totalTouched && Number($('mo-total').value) !== s.total ? ` · <a href="#" id="mo-reset">use it</a>` : ''}` : 'Pick the story first.';
    const r = $('mo-reset'); if (r) r.onclick = e => { e.preventDefault(); totalTouched = false; updateTotal(); };
  }

  function renderBooks() {
    const box = $('mo-books');
    const opts = stories.map(s => `<option value="${esc(s.slug)}">${esc(s.title)}${s.title_ar ? ' · ' + esc(s.title_ar) : ''}</option>`).join('');
    box.innerHTML = books.map((b, n) => `
      <div class="mo-book" data-n="${n}">
        <div class="mo-book-h"><span>Book ${n + 1}</span>${books.length > 1 ? `<button type="button" class="mo-rm" data-rm="${n}">Remove</button>` : ''}</div>
        <div class="mo-grid">
          <div class="mo-f full"><label>Story *</label><select data-k="slug"><option value="">Choose a story…</option>${opts}</select></div>
          <div class="mo-f"><label>Child’s name * <span class="op-muted">(as printed)</span></label><input data-k="childName" autocomplete="off"></div>
          <div class="mo-f"><label>Book language</label><select data-k="bookLanguage">${BOOK_LANGS.map(l => `<option value="${l[0]}">${l[1]}</option>`).join('')}</select></div>
          <div class="mo-f"><label>Age</label><input data-k="childAge" type="number" inputmode="numeric" min="1" max="12"></div>
          <div class="mo-f"><label>Boy / girl</label><select data-k="gender"><option value="">—</option><option value="boy">Boy</option><option value="girl">Girl</option></select></div>
          <div class="mo-f full"><label>First-page message <span class="op-muted">(empty = our standard one)</span></label><textarea data-k="dedication" maxlength="600"></textarea></div>
          ${isCustom(storyBy(b.slug)) ? '<div class="mo-f"><label>Look</label><select data-k="storyStyle"><option value="real">Real look</option><option value="cartoon3d">3D cartoon</option></select></div>' : ''}
          ${isCustom(storyBy(b.slug)) ? '<div class="mo-f full"><label>Story brief</label><textarea data-k="storyBrief" maxlength="2000" placeholder="What the customised story should be about"></textarea></div>' : ''}
          <div class="mo-f full"><label>Child’s photo</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" data-photo multiple>
            <div class="mo-pics">${b.previews.map(p => `<img src="${p}" alt="">`).join('')}<span class="mo-hint" data-pstat>${b.photoPaths.length ? b.photoPaths.length + ' photo(s) saved' : 'No photo? Save anyway: the order shows “Photo to come” and you can send them the add-photo link.'}</span></div>
          </div>
        </div>
      </div>`).join('');
    box.querySelectorAll('.mo-book').forEach(el => {
      const b = books[+el.dataset.n];
      el.querySelectorAll('[data-k]').forEach(inp => {
        inp.value = b[inp.dataset.k] || (inp.dataset.k === 'bookLanguage' ? 'en' : inp.dataset.k === 'storyStyle' ? 'real' : '');
        inp.oninput = inp.onchange = () => {
          b[inp.dataset.k] = inp.value;
          if (inp.dataset.k === 'slug') { const was = el.querySelector('[data-k="storyBrief"]'); if (!!was !== isCustom(storyBy(b.slug))) renderBooks(); updateTotal(); }
        };
      });
      const rm = el.querySelector('[data-rm]'); if (rm) rm.onclick = () => { books.splice(+rm.dataset.rm, 1); renderBooks(); };
      el.querySelector('[data-photo]').onchange = e => upload(b, e.target.files, el);
    });
    updateTotal();
  }

  /* Resize in the browser (max 1600px JPEG), then save to the private order-photos bucket. */
  function shrink(file) {
    return new Promise((res, rej) => {
      const img = new Image(), url = URL.createObjectURL(file);
      img.onload = () => {
        const k = Math.min(1, 1600 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = () => rej(new Error('That photo could not be read.'));
      img.src = url;
    });
  }
  async function upload(b, files, el) {
    const stat = el.querySelector('[data-pstat]');
    for (const f of Array.from(files || []).slice(0, 3 - b.photoPaths.length)) {
      stat.textContent = 'Uploading…';
      try {
        const dataUrl = await shrink(f);
        const r = await fetch('/.netlify/functions/upload-child-photo', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ base64Data: dataUrl.split(',')[1], mimeType: 'image/jpeg' }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.path) throw new Error(j.error || 'Upload failed.');
        b.photoPaths.push(j.path); b.previews.push(dataUrl);
      } catch (e) { stat.textContent = e.message; return; }
    }
    renderBooks();
  }

  async function submit() {
    const err = $('mo-err'), btn = $('mo-save');
    err.textContent = '';
    let phone = $('mo-phone').value.trim();
    if (!phone.startsWith('+') && !phone.startsWith('00')) phone = ($('mo-dial').value ? '+' + $('mo-dial').value : '') + phone.replace(/^0+/, '');
    if (phone.replace(/\D/g, '').length < 8) { err.textContent = 'Enter the customer’s WhatsApp / phone number.'; $('mo-phone').focus(); return; }
    const bad = books.findIndex(b => !b.slug || !b.childName.trim());
    if (bad > -1) { err.textContent = `Book ${bad + 1}: choose the story and enter the child’s name.`; return; }
    const sale = $('mo-type').value === 'sale';
    const s = suggest();
    const body = {
      customer: { fullName: $('mo-name').value, phone, email: $('mo-email').value, country: $('mo-country').value, city: $('mo-city').value, address: $('mo-address').value, unitNumber: $('mo-unit').value },
      books: books.map(b => ({ slug: b.slug, childName: b.childName, childAge: b.childAge, ageEdition: isCustom(storyBy(b.slug)) ? '' : ageBand(b.childAge), /* customised story: no age group */ gender: b.gender, bookLanguage: b.bookLanguage, dedication: b.dedication, storyBrief: b.storyBrief, storyStyle: isCustom(storyBy(b.slug)) ? (b.storyStyle || 'real') : null, photoPaths: b.photoPaths })),
      orderType: $('mo-type').value,
      totalAed: sale ? Number($('mo-total').value) : 0,
      listValueAed: s.list,
      paymentStatus: sale ? $('mo-paystat').value : 'waived',
      paymentMethod: $('mo-paymeth').value,
      channel: $('mo-channel').value,
      adminNotes: $('mo-notes').value,
      emailCustomer: $('mo-mail').checked,
    };
    btn.disabled = true; btn.textContent = 'Saving…';
    try {
      const r = await fetch('/.netlify/functions/create-manual-order', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-password': window.hkOrders.password() }, body: JSON.stringify(body) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not save the order.');
      close();
      await window.hkOrders.load();
      window.hkOrders.focus(j.order.order_number);
      const t = document.createElement('div'); t.id = 'op-toast'; document.getElementById('op-toast')?.remove();
      t.className = 'show'; t.textContent = `Order ${j.order.order_number} added${j.emailed ? ' · customer emailed' : ''}`; document.body.appendChild(t); setTimeout(() => { t.className = ''; }, 3200);
    } catch (e) {
      err.textContent = e.message; btn.disabled = false; btn.textContent = 'Save order';
    }
  }
  const ageBand = a => { const n = parseInt(a, 10); return !n ? '' : n <= 3 ? '2-4' : n <= 5 ? '4-6' : '6-8'; };
})();
