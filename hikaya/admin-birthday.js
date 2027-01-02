/* Hikaya dashboard — Birthday Stars (Dec 2026). Entries, children's ages, birthday months, remove an entry.
   Loaded by admin.html; started with window.hkBirthday.load(password). */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const STATE = { review: 'Hidden from customers. Only your private review link works, and entries made with it are tests.', live: 'Live. Customers can enter.', closed: 'Closed. Nobody can enter.' };
  const DIAL = { 971: 'UAE', 966: 'Saudi Arabia', 974: 'Qatar', 965: 'Kuwait', 973: 'Bahrain', 968: 'Oman' };
  const place = e => DIAL[String(e.phone).slice(1, 4)] || 'Other';
  let pw = null, data = null, tests = null, month = 0;
  const call = (opts = {}) => fetch('/.netlify/functions/admin-birthday', { ...opts, headers: { 'x-admin-password': pw, 'Content-Type': 'application/json' } });
  async function load(password) {
    if (password) pw = password;
    const root = document.getElementById('bd-root'); if (!root) return;
    root.innerHTML = '<div class="state-box">Loading entries…</div>';
    try {
      const r = await call(); const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not load birthday entries.');
      data = j; if (tests === null) tests = j.state === 'review'; render();
    } catch (e) { root.innerHTML = `<div class="state-box">${esc(e.message)}</div>`; }
  }
  const bars = pairs => { const max = Math.max(1, ...pairs.map(p => p[1])); return `<ul class="vz-bars" style="margin-top:12px">${pairs.map(([l, n]) => `<li><span class="vz-bar-l">${esc(l)}</span><span class="vz-bar"><i style="width:${n / max * 100}%"></i></span><b>${n}</b></li>`).join('')}</ul>`; };
  const count = (rows, k) => { const m = new Map(); rows.forEach(r => { if (r[k] != null) m.set(r[k], (m.get(r[k]) || 0) + 1); }); return [...m].sort((a, b) => a[0] - b[0]); };
  function render() {
    const root = document.getElementById('bd-root');
    const all = data.entries.filter(e => e.is_test === tests), kids = all.filter(e => e.kind === 'child');
    const rows = month ? all.filter(e => e.birth_month === month) : all;
    root.innerHTML = `
      <p class="vz-note" style="margin:0 0 14px"><b>${esc(STATE[data.state] || '')}</b></p>
      <div class="op-kpis fb-kpis">
        <div class="op-kpi"><div class="l">${tests ? 'Test entries' : 'Entries'}</div><div class="n">${all.length}</div></div>
        <div class="op-kpi"><div class="l">Families</div><div class="n">${new Set(all.map(e => e.phone)).size}</div></div>
        <div class="op-kpi"><div class="l">Children</div><div class="n">${kids.length}</div></div>
        <div class="op-kpi"><div class="l">For themselves</div><div class="n">${all.length - kids.length}</div></div>
        <div class="op-kpi"><div class="l">Want offers</div><div class="n">${all.filter(e => e.offers).length}</div></div>
      </div>
      <section class="dc-panel"><h2 style="margin:0;font-size:18px">Children's ages</h2>${kids.length ? bars(count(kids, 'child_age').map(([a, n]) => [a === 0 ? 'Under 1' : a === 1 ? '1 year' : a + ' years', n])) : '<p class="vz-empty">Ages appear here once parents enter.</p>'}</section>
      <section class="dc-panel"><h2 style="margin:0;font-size:18px">Countries</h2>${all.length ? bars(Object.values(DIAL).map(c => [c, all.filter(e => place(e) === c).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])) : '<p class="vz-empty">No entries yet.</p>'}</section>
      <section class="dc-panel"><h2 style="margin:0;font-size:18px">Birthday months</h2>${all.length ? bars(count(all, 'birth_month').map(([m, n]) => [MON[m - 1], n])) : '<p class="vz-empty">No entries yet.</p>'}</section>
      <section class="dc-panel">
        <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:12px">
          <h2 style="margin:0;font-size:18px;flex:1">All entries</h2>
          <label>Month <select id="bd-month"><option value="0">All</option>${MON.map((m, i) => `<option value="${i + 1}"${month === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
          <label><input type="checkbox" id="bd-tests"${tests ? ' checked' : ''}/> Show test entries</label>
        </div>
        ${rows.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px;text-align:start"><thead><tr>${['Entry', 'Date', 'Parent', 'WhatsApp', 'Country', 'For', 'Boy / girl', 'Age', 'Birthday', 'Offers', ''].map(h => `<th style="text-align:start;padding:8px 10px;border-bottom:1px solid #e3d6c5">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(e => `<tr>${[esc(e.ref), new Date(e.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Asia/Dubai' }), `<span dir="auto">${esc(e.parent_name)}</span>`, `<a href="https://wa.me/${esc(e.phone.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(e.phone)}</a>`, esc(place(e)), e.kind === 'child' ? `<span dir="auto">${esc(e.child_name || 'Child')}</span>` : 'Self', e.child_gender === 'boy' ? 'Boy' : e.child_gender === 'girl' ? 'Girl' : '–', e.child_age ?? '–', e.birth_month ? MON[e.birth_month - 1] : '–', e.offers ? 'Yes' : 'No', `<button type="button" class="op-btn ghost" data-rm="${esc(e.id)}">Remove</button>`].map(c => `<td style="padding:8px 10px;border-bottom:1px solid #efe6da;white-space:nowrap">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="vz-empty">No entries to show.</p>'}
      </section>`;
    document.getElementById('bd-month').onchange = e => { month = Number(e.target.value); render(); };
    document.getElementById('bd-tests').onchange = e => { tests = e.target.checked; render(); };
    root.querySelectorAll('[data-rm]').forEach(b => {
      b.onclick = async () => {
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to remove'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Remove'; }, 4000); return; }
        b.disabled = true;
        const r = await call({ method: 'POST', body: JSON.stringify({ action: 'remove', id: b.dataset.rm }) }).catch(() => null);
        if (r && r.ok) { data.entries = data.entries.filter(x => x.id !== b.dataset.rm); render(); } else { b.disabled = false; b.textContent = 'Could not remove'; }
      };
    });
  }
  window.hkBirthday = { load };
})();
