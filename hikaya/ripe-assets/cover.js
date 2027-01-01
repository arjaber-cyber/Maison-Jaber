// Ripe cover booth (Jan 2027): story titles and the cover composer, shared by ripe-booth.html and ripe-cover.html.
// The AI paints no text. The title and the Hikaya logo are drawn here, so names are always spelled as typed.
// The parent picks the cover language; the name is always written in that language's letters.
window.RipeCover = (() => {
  const API = 'https://zxzlarlpoctpnnnvzced.supabase.co/functions/v1/ripe-booth';
  const T = { farm: ['Little Farm Friends', 'وأصدقاء المزرعة الصغار'], market: ['Magic Market', 'والسوق السحري'], island: ['Island in the Sky', 'وجزيرة في السماء'] };
  const isArabic = n => /[\u0621-\u064A]/.test(n);
  // Two lines with their size as % of the cover width.
  function title(name, story, arabic) {
    const ar = arabic == null ? isArabic(name) : arabic, a = ar ? name : name + ' and the', b = T[story][ar ? 1 : 0];
    return ar ? { ar, a, b, sa: Math.min(9.8, 110 / a.length), sb: Math.min(7.8, 165 / b.length) }
              : { ar, a, b, sa: Math.min(7.6, 140 / a.length), sb: Math.min(8.8, 150 / b.length) };
  }
  async function api(body) {
    const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    return Object.assign(j, { http: r.status });
  }
  const load = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
  // Finished cover as a JPEG blob, 1600 x 1600.
  async function compose(url, name, story) {
    const t = title(name, story), W = 1600, fam = t.ar ? '"Baloo Bhaijaan 2"' : '"Berkshire Swash"', wt = t.ar ? 700 : 400;
    const [art, logo] = await Promise.all([load(url), load('/hikaya/ripe-assets/hikaya.png'), document.fonts.load(`${wt} 100px ${fam}`, t.a + t.b)]);
    const c = document.createElement('canvas'); c.width = c.height = W;
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    x.drawImage(art, 0, 0, W, W);
    x.fillStyle = '#0b4a4c'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.direction = t.ar ? 'rtl' : 'ltr';
    const A = t.sa * W / 100, B = t.sb * W / 100, top = (t.ar ? .01 : .024) * W;
    x.font = `${wt} ${A}px ${fam}`; x.fillText(t.a, W / 2, top + A * (t.ar ? .86 : .9));
    x.font = `${wt} ${B}px ${fam}`; x.fillText(t.b, W / 2, top + A * (t.ar ? 1.15 : 1.08) + B * (t.ar ? .86 : .88));
    const h = .11 * W, w = h * logo.width / logo.height;
    x.drawImage(logo, t.ar ? W - .055 * W - w : .055 * W, W - .03 * W - h, w, h);
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('canvas')), 'image/jpeg', .92));
  }
  return { api, title, compose, isArabic };
})();
