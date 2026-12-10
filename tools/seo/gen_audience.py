"""Audience landing pages (SEO, Dec 2026): Hikaya for children AND for grown-ups, couples and families.

Writes, from tools/seo/audience_content.py:
  - hikaya/<page>.html for every page in PAGES (English HTML; the SEO layer serves the Arabic version on ?lang=ar)
  - audience-i18n.js (T.aud, EN + AR copy used by the pages and the homepage "who is it for" section)
  - tools/seo/audience_seo.json (Google titles/descriptions for register_pages.py)

Run from the repo root, then register the pages and refresh the Arabic SEO data:
    python3 tools/seo/gen_audience.py
    python3 tools/seo/register_pages.py tools/seo/audience_seo.json 0.8 weekly
    node tools/seo/gen_ar_seo.js && python3 tools/seo/check.py

Unlike the gift pages, these pages are generated: edit audience_content.py and re-run, never the HTML.
No Product markup here on purpose (these are category/landing pages, not one product): the SEO layer adds
WebPage/CollectionPage + breadcrumb data, and each page carries its own FAQ data.
"""
import html, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audience_content import PAGES, COMMON, CS

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SITE = 'https://maison-jaber.com/hikaya/'
e = lambda s: html.escape(s, quote=True)
WA = 'https://wa.me/971508011769?text=' + 'Hi%20Hikaya%2C%20I%20have%20a%20question%20about%20a%20customised%20book'

T = {}
def k(name, en, ar):
    assert '.' not in re.sub(r'\d\.\d', '', ar.replace('<br>', '')), f'Arabic full stop in aud.{name}: {ar}'
    T[name] = {'en': en, 'ar': ar}
for n, (en, ar) in COMMON.items(): k(n, en, ar)
TITLES = {p['file']: p['crumb'] for p in PAGES}
for p in PAGES: k('n_' + p['key'], *p['crumb'])

head_tpl = open(ROOT + '/hikaya/our-world.html', encoding='utf-8').read().split('<link rel="canonical"')[0]
FONTS = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700&family=Caveat:wght@500;600&family=Amiri:wght@400;700&display=swap'
ASSETS = f'''<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="icon" type="image/png" sizes="192x192" href="/hikaya/images/favicon-192.png" />
<link rel="apple-touch-icon" href="/hikaya/images/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<!-- Fonts load without blocking the first paint. -->
<link href="{FONTS}" rel="stylesheet" media="print" onload="this.media='all'" />
<noscript><link href="{FONTS}" rel="stylesheet" /></noscript>
<link rel="stylesheet" href="hikaya.css" />'''
STYLE = '''<style>
/* Audience pages (Dec 2026) */
.aud-ideas { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; list-style: none; margin: 0; padding: 0; }
.aud-ideas li { background: var(--white, #fff); border: 1px solid rgba(216,197,179,.6); border-radius: var(--r-card, 18px); padding: 20px 18px; }
.aud-ideas h3 { font-size: 1.15rem; margin: 0 0 6px; }
.aud-ideas p { margin: 0; font-size: 14px; color: var(--ink-soft); line-height: 1.55; }
.aud-ideas a { color: inherit; text-decoration: none; }
.aud-ideas a:hover h3, .aud-ideas a:focus-visible h3 { text-decoration: underline; }
.aud-note { margin-top: 12px; font-size: 13px; color: var(--ink-soft); }
.aud-steps { counter-reset: s; }
.aud-steps li h3::before { counter-increment: s; content: counter(s) ". "; color: var(--brand, #C8643C); }
.aud-ex { display: grid; grid-template-columns: minmax(0, 300px) 1fr; gap: 28px; align-items: center; background: var(--white, #fff); border: 1px solid rgba(216,197,179,.6); border-radius: var(--r-card, 18px); padding: 22px; }
.aud-ex img { width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; border-radius: 12px; }
.aud-ex h3 { font-size: 1.5rem; margin: 0 0 8px; }
.aud-ex .card-price { font-weight: 600; margin: 10px 0 16px; }
.aud-ex .card-ctas { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
.aud-wa { margin-top: 18px; font-size: 14px; }
@media (max-width: 1023px) { .aud-ideas { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .aud-ideas { grid-template-columns: 1fr; } .aud-ex { grid-template-columns: 1fr; } }
</style>'''
SCRIPTS = '\n'.join(f'<script src="{s}" defer></script>' for s in ['/i18n.js', '/home6-i18n.js', '/pages-i18n.js', '/gifts-i18n.js', '/audience-i18n.js', '/site-photos.js', '/consent.js', '/analytics.js', '/region.js', '/cart.js', 'chrome.js', 'gifts.js'])
PH = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/></svg>'

def hero_img(p):
    img, w, h = p['img'], p['w'], p['h']
    has900 = p.get('has900') or img.startswith('aud-')
    srcset = f' srcset="images/{img}-900.webp 900w, images/{img}.webp {w}w" sizes="100vw"' if has900 else ''
    return f'<img src="images/{img}.webp"{srcset} width="{w}" height="{h}" fetchpriority="high" alt="" />'

OTHER = {'gifts.html': 'gifts', 'gift-birthday.html': 'bday_kids', 'gift-eid-ramadan.html': 'eid', 'free-cover-preview.html': 'fcp', 'guide-gifts-from-grandparents.html': 'gp_guide'}
seo = {}
for p in PAGES:
    kk, f = p['key'], p['file']
    url = SITE + f
    kids = p['forv'] == 'child'
    for name in ('h1', 'lede', 'intro', 'ideas_h'): k(f'{kk}_{name}', *p[name])
    for i, (te, de, ta, da) in enumerate(p['ideas']): k(f'{kk}_i{i}_t', te, ta); k(f'{kk}_i{i}_d', de, da)
    for i, (qe, ae, qa, aa) in enumerate(p['faq']): k(f'{kk}_q{i}', qe, qa); k(f'{kk}_a{i}', ae, aa)
    seo[f] = p['seo']
    for l in ('en', 'ar'):
        t, d = p['seo'][l]
        if l == 'ar': assert '.' not in re.sub(r'\d\.\d', '', t + d), (f, 'Arabic full stop in Google copy')

    cta_href = 'personalize.html' if kids else f"personalize.html?story={CS}" + (f"&amp;for={p['forv']}" if p['forv'] else '')
    cta_key = 'cta_kids' if kids else 'cta_start'
    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q[0], "acceptedAnswer": {"@type": "Answer", "text": q[1]}} for q in p['faq']]}
    head = head_tpl + f'''<link rel="canonical" href="{url}" />
<meta property="og:url" content="{url}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Hikaya by Maison Jaber" />
<meta property="og:image" content="{SITE}images/{p['img']}.webp" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<title>{e(p['seo']['en'][0])}</title>
<meta name="description" content="{e(p['seo']['en'][1])}" />
<meta property="og:title" content="{e(p['seo']['en'][0])}" />
<meta property="og:description" content="{e(p['seo']['en'][1])}" />
{ASSETS}
{STYLE}
<script type="application/ld+json">{json.dumps(faq_ld, ensure_ascii=False)}</script>
</head>'''

    links = p.get('idea_links')
    def idea(i, it):
        te, de = it[0], it[1]
        inner = f'<h3 data-i18n="aud.{kk}_i{i}_t">{e(te)}</h3><p data-i18n="aud.{kk}_i{i}_d">{e(de)}</p>'
        return f'<li><a href="{e(links[i])}">{inner}</a></li>' if links else f'<li>{inner}</li>'
    ideas = ''.join(idea(i, it) for i, it in enumerate(p['ideas']))
    note = '' if (kids or links) else '<p class="aud-note" data-i18n="aud.ideas_note">' + e(COMMON['ideas_note'][0]) + '</p>'
    steps = ''.join(f'<li><h3 data-i18n="aud.{s}_t">{e(COMMON[s + "_t"][0])}</h3><p data-i18n="aud.{s}_d">{e(COMMON[s + "_d"][0])}</p></li>' for s in (['k1', 'k2', 'k3', 'k4'] if kids else ['s1', 's2', 's3', 's4']))
    fact_rows = ([('f_price', 'f_price_kids'), ('f_ages', 'f_ages_v')] if kids else [('f_price', 'f_price_cs'), ('f_look', 'f_look_v'), ('f_chars', 'f_chars_v')]) + [('f_book', 'f_book_v'), ('f_lang', 'f_lang_v'), ('f_del', 'f_del_v'), ('f_privacy', 'f_privacy_v')]
    facts = '<dl class="ctry-facts">' + ''.join(f'<div><dt data-i18n="aud.{a}">{e(COMMON[a][0])}</dt><dd data-i18n="aud.{b}">{e(COMMON[b][0])}</dd></div>' for a, b in fact_rows) + '</dl>'
    faq_html = ''.join(f'<details><summary><span data-i18n="aud.{kk}_q{i}">{e(q[0])}</span></summary><div class="faq-a"><p data-i18n="aud.{kk}_a{i}">{e(q[1])}</p></div></details>' for i, q in enumerate(p['faq']))
    more = ''.join(f'<a class="pill" href="{r}"' + (f' data-i18n="aud.n_{next(x["key"] for x in PAGES if x["file"] == r)}">{e(TITLES[r][0])}</a>' if r in TITLES else f' data-i18n="aud.x_{OTHER[r]}">{e(COMMON["x_" + OTHER[r]][0])}</a>') for r in p['related'])
    if kids:
        product = f'''<section class="sec wrap" aria-labelledby="shelf-h">
  <div class="sec-head"><h2 id="shelf-h" class="small" data-i18n="aud.shelf_kids">{e(COMMON['shelf_kids'][0])}</h2></div>
  <ul class="sgrid" id="gift-shelf" aria-busy="true"></ul>
  <p style="margin-top:22px"><a class="text-link" href="stories.html"><span data-i18n="aud.browse_kids">{e(COMMON['browse_kids'][0])}</span> <span aria-hidden="true">→</span></a></p>
</section>'''
    else:
        product = f'''<section class="sec wrap" aria-labelledby="ex-h">
  <div class="sec-head"><h2 id="ex-h" class="small" data-i18n="aud.ex_h">{e(COMMON['ex_h'][0])}</h2></div>
  <div class="aud-ex">
    <img src="/story-assets/{CS}/cover-600.jpg" srcset="/story-assets/{CS}/cover-600.jpg 600w, /story-assets/{CS}/cover-900.webp 900w" sizes="(max-width: 600px) 100vw, 300px" onerror="this.onerror=null;this.removeAttribute('srcset');this.src='/story-assets/{CS}/cover.jpg'" width="600" height="600" loading="lazy" decoding="async" alt="{e(COMMON['ex_alt'][0])}" data-i18n-alt="aud.ex_alt" />
    <div>
      <h3 data-i18n="aud.ex_t">{e(COMMON['ex_t'][0])}</h3>
      <p data-i18n="aud.ex_d">{e(COMMON['ex_d'][0])}</p>
      <p class="card-price" data-hk-price-now data-hk-fixed="199"><span class="hk-now"><bdi>AED 199</bdi></span></p>
      <div class="card-ctas"><a class="btn btn-primary" href="{cta_href}"><span data-i18n="aud.cta_start">{e(COMMON['cta_start'][0])}</span> <span class="arr" aria-hidden="true">→</span></a> <a class="text-link" href="story.html?s={CS}" data-i18n="aud.ex_see">{e(COMMON['ex_see'][0])}</a></div>
    </div>
  </div>
</section>'''
    body = f'''
<body data-page="gift" data-occasion="" data-audience="{p['forv'] or 'all'}">
<div id="hk-top"></div>
<main id="main" tabindex="-1">

<section class="page-hero" aria-labelledby="aud-title">
  <div class="hero-media">{hero_img(p)}</div>
  <div class="wrap"><div class="hero-copy">
    <nav class="crumbs" aria-label="Breadcrumb" data-i18n-aria="a11y.breadcrumb"><ol><li><a href="index.html" data-i18n="aud.crumb_home">Home</a></li><li aria-current="page" data-i18n="aud.n_{kk}">{e(p['crumb'][0])}</li></ol></nav>
    <h1 id="aud-title" data-i18n="aud.{kk}_h1">{e(p['h1'][0])}</h1>
    <p class="lede" data-i18n="aud.{kk}_lede">{e(p['lede'][0])}</p>
    <p style="margin-top:22px"><a class="btn btn-primary" href="{cta_href}" data-aud-cta="{kk}"><span data-i18n="aud.{cta_key}">{e(COMMON[cta_key][0])}</span> <span class="arr" aria-hidden="true">→</span></a></p>
  </div></div>
</section>
<section class="wrap gift-intro"><p data-i18n="aud.{kk}_intro">{e(p['intro'][0])}</p></section>
<section class="sec wrap" aria-labelledby="ideas-h">
  <div class="sec-head"><h2 id="ideas-h" class="small" data-i18n="aud.{kk}_ideas_h">{e(p['ideas_h'][0])}</h2></div>
  <ul class="aud-ideas">{ideas}</ul>
  {note}
</section>
{product}
<section class="sec wrap" aria-labelledby="how-h">
  <div class="sec-head"><h2 id="how-h" class="small" data-i18n="aud.how_h">{e(COMMON['how_h'][0])}</h2></div>
  <ol class="aud-ideas aud-steps">{steps}</ol>
</section>
<section class="sec wrap" aria-labelledby="facts-h">
  <div class="sec-head"><h2 id="facts-h" class="small" data-i18n="aud.facts">{e(COMMON['facts'][0])}</h2></div>
  {facts}
</section>
<section class="sec wrap gift-faq faq-group" aria-labelledby="faq-h">
  <h2 id="faq-h" data-i18n="aud.faq_h">{e(COMMON['faq_h'][0])}</h2>
  {faq_html}
  <p class="aud-wa"><a class="text-link" href="{WA}" target="_blank" rel="noopener" data-wa-click="aud_{kk}" data-i18n="aud.wa">{e(COMMON['wa'][0])}</a></p>
</section>
<section class="sec wrap" aria-labelledby="more-h">
  <div class="sec-head"><h2 id="more-h" class="small" data-i18n="aud.more_h">{e(COMMON['more_h'][0])}</h2></div>
  <nav class="gift-links" aria-labelledby="more-h">{more}</nav>
</section>
<section class="final section-gap" aria-labelledby="final-title" style="padding-top:var(--sec)">
  <div class="wrap"><div class="band">
    <div class="band-media"><img src="images/hom-cta-01.webp" srcset="images/hom-cta-01-900.webp 900w, images/hom-cta-01.webp 2000w" sizes="(max-width: 767px) 100vw, 60vw" width="1400" height="933" loading="lazy" alt="" /></div>
    <div class="band-copy"><h2 id="final-title" data-i18n-html="aud.final_t">{COMMON['final_t'][0]}</h2>
      <a class="btn btn-primary" href="{cta_href}"><span data-i18n="aud.{cta_key}">{e(COMMON[cta_key][0])}</span> <span class="arr" aria-hidden="true">→</span></a></div>
  </div></div>
</section>
</main>
<div id="hk-foot"></div>
{SCRIPTS}
</body>
</html>
'''
    open(f'{ROOT}/hikaya/{f}', 'w', encoding='utf-8').write(head + body)

js = ('/* Audience landing pages + homepage "who is it for" (SEO, Dec 2026): EN + AR copy.\n'
      '   GENERATED by tools/seo/gen_audience.py from tools/seo/audience_content.py. Arabic carries no full stops. */\n'
      '(function () {\n  const T = window.HIKAYA_TRANSLATIONS = window.HIKAYA_TRANSLATIONS || {};\n  T.aud = ' + json.dumps(T, ensure_ascii=False, indent=1) + ';\n})();\n')
open(ROOT + '/audience-i18n.js', 'w', encoding='utf-8').write(js)
json.dump(seo, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'audience_seo.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(PAGES), 'pages,', len(T), 'strings')
for f, v in seo.items():
    for l in ('en', 'ar'):
        if len(v[l][0]) > 62 or len(v[l][1]) > 165: print(f'  length {f} {l}: title {len(v[l][0])}, desc {len(v[l][1])}')
