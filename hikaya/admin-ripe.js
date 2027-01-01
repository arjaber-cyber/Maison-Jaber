/* Hikaya dashboard — Ripe booth (Jan 2027). Families, WhatsApp numbers, open/close the booth, booth link, CSV.
   Loaded by admin.html; started with window.hkRipe.load(password). */
(function () {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STORY = { farm: 'Little Farm Friends', market: 'Magic Market', island: 'Island in the Sky' };
  let pw = null, data = null;
  const call = (opts = {}) => fetch('/.netlify/functions/admin-ripe', { ...opts, headers: { 'x-admin-password': pw, 'Content-Type': 'application/json' } });
  const when = d => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' });
  async function load(password) {
    if (password) pw = password;
    const root = document.getElementById('rp-root'); if (!root) return;
    root.innerHTML = '<div class="state-box">Loading the booth…</div>';
    try {
      const r = await call(), j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Could not load the Ripe booth.');
      data = j; render();
    } catch (e) { root.innerHTML = `<div class="state-box">${esc(e.message)}</div>`; }
  }
  // One line per child and number, with every look they made.
  function families() {
    const m = new Map();
    data.covers.forEach(c => {
      const k = (c.phone || '') + '|' + c.child_name.toLowerCase();
      const f = m.get(k) || { phone: c.phone || '', name: c.child_name, age: c.age, gender: c.gender, story: STORY[c.story] || c.story, looks: new Set(), at: c.created_at };
      if (c.status === 'ok') f.looks.add(c.look === 'toon' ? '3D cartoon' : 'Real');
      m.set(k, f);
    });
    return [...m.values()];
  }
  function render() {
    const root = document.getElementById('rp-root'), live = data.mode === 'live', fs = families(), ok = data.covers.filter(c => c.status === 'ok');
    const aed = data.covers.reduce((a, c) => a + Number(c.cost_usd || 0), 0) * 3.6725, day = data.covers.filter(c => Date.now() - new Date(c.created_at) < 864e5).length;
    root.innerHTML = `
      <section class="dc-panel" style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
        <h2 style="margin:0;font-size:18px;flex:1 1 220px">${live ? 'The booth is open' : 'The booth is closed'}</h2>
        <button type="button" class="op-btn ghost" id="rp-copy">Copy booth link</button>
        <a class="op-btn ghost" href="${esc(data.link)}" target="_blank" rel="noopener">Open booth</a>
        <button type="button" class="op-btn" id="rp-mode">${live ? 'Close the booth' : 'Open the booth'}</button>
        <p class="vz-note" style="margin:0;flex:1 1 100%">Keep the booth link for your own devices: anyone who has it can make covers at your cost. ${day} of ${data.cap} covers used in the last 24 hours.</p>
      </section>
      <div class="op-kpis fb-kpis">
        <div class="op-kpi"><div class="l">WhatsApp numbers</div><div class="n">${new Set(fs.map(f => f.phone).filter(Boolean)).size}</div></div>
        <div class="op-kpi"><div class="l">Children</div><div class="n">${fs.length}</div></div>
        <div class="op-kpi"><div class="l">Covers made</div><div class="n">${ok.length}</div></div>
        <div class="op-kpi"><div class="l">AI cost, AED</div><div class="n">${aed.toFixed(2)}</div></div>
      </div>
      <section class="dc-panel">
        <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><h2 style="margin:0;font-size:18px;flex:1">Families</h2>${fs.length ? '<button type="button" class="op-btn ghost" id="rp-csv">Download list</button>' : ''}</div>
        ${fs.length ? `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:14px"><thead><tr>${['Time', 'WhatsApp', 'Child', 'Age', 'Story', 'Looks'].map(h => `<th style="text-align:start;padding:8px 10px;border-bottom:1px solid #e3d6c5">${h}</th>`).join('')}</tr></thead><tbody>${fs.map(f => `<tr>${[esc(when(f.at)), f.phone ? `<a href="https://wa.me/${esc(f.phone.replace(/\D/g, ''))}" target="_blank" rel="noopener">${esc(f.phone)}</a>` : '–', `<span dir="auto">${esc(f.name)}</span>`, esc(f.age), esc(f.story), esc([...f.looks].join(', ') || 'Not finished')].map(c => `<td style="padding:8px 10px;border-bottom:1px solid #efe6da;white-space:nowrap">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="vz-empty">Families appear here as soon as they make a cover.</p>'}
      </section>`;
    document.getElementById('rp-copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(data.link); b.textContent = 'Copied'; } catch (_) { b.textContent = 'Could not copy'; } setTimeout(() => { b.textContent = 'Copy booth link'; }, 2000); };
    document.getElementById('rp-mode').onclick = async e => {
      const b = e.currentTarget; b.disabled = true;
      const r = await call({ method: 'POST', body: JSON.stringify({ action: 'mode', value: live ? 'off' : 'live' }) }).catch(() => null);
      if (r && r.ok) { data.mode = live ? 'off' : 'live'; render(); } else { b.disabled = false; b.textContent = 'Could not change, try again'; }
    };
    const csv = document.getElementById('rp-csv');
    if (csv) csv.onclick = () => {
      const q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
      const text = '\uFEFF' + [['Time', 'WhatsApp', 'Child', 'Age', 'Gender', 'Story', 'Looks'], ...fs.map(f => [when(f.at), f.phone.replace('+', ''), f.name, f.age, f.gender, f.story, [...f.looks].join(' / ')])].map(r => r.map(q).join(',')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'ripe-booth-families.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
  }
  window.hkRipe = { load };
})();
