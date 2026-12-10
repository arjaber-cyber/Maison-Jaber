"""Genuine <lastmod> dates for the live sitemap (Dec 2026).

The live sitemap (netlify/edge-functions/sitemap.js) used to stamp every static page with today's date,
which tells Google that nothing's date can be trusted. This writes PAGE_LASTMOD in sitemap.js from the
date each page file last changed in git (or today, for a page with uncommitted changes).

Run from the repo root before pushing page changes:   python3 tools/seo/lastmod.py
(check.py warns when a page's date is missing.) Needs real git history: in a shallow clone run
`git fetch --depth=400 origin main` first, or every page gets the same date.
"""
import datetime, json, os, re, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
os.chdir(ROOT)
SM = 'netlify/edge-functions/sitemap.js'
src = open(SM, encoding='utf-8').read()
files = sorted({(m.group(1).split('?')[0] or 'index.html') for m in re.finditer(r'^\s*\["([^"]*)", "[0-9.]+", "\w+"\],', src, re.M)})
files += ['privacy.html', 'terms.html', 'refund-policy.html']
today = datetime.date.today().isoformat()
dirty = set(subprocess.run(['git', 'status', '--porcelain'], capture_output=True, text=True).stdout.split())
out = {}
for f in files:
    p = 'hikaya/' + f
    if not os.path.exists(p): continue
    d = subprocess.run(['git', 'log', '-1', '--format=%cs', '--', p], capture_output=True, text=True).stdout.strip()
    out[f] = today if (p in dirty or not d) else d
block = 'const PAGE_LASTMOD = ' + json.dumps(out, indent=1) + ';'
if 'const PAGE_LASTMOD = ' in src:
    src = re.sub(r'const PAGE_LASTMOD = \{[\s\S]*?\};', block, src, count=1)
else:
    src = src.replace('const x = s =>', '// Last real change of each page (tools/seo/lastmod.py writes this from git history).\n' + block + '\n\nconst x = s =>', 1)
open(SM, 'w', encoding='utf-8').write(src)
print('lastmod for', len(out), 'pages')
