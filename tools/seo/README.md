# Hikaya SEO tools

Generators for the public SEO pages, kept here so they can be re-run.

- `guides_content.py`: the gift guides (EN + AR). Add a new guide by appending to `GUIDES`.
- `gen_guides.py`: writes `hikaya/guide-*.html`, `hikaya/guides.html`, `guides-i18n.js` and `guide_seo.json`.
- `gen_countries.py`: writes the GCC country pages `hikaya/personalised-books-*.html`, `countries-i18n.js` and `country_seo.json`.
- `gen_ar_seo.js`: writes `netlify/shared/ar-seo-data.js` (Arabic H1 + Arabic FAQ structured data served on `?lang=ar`). Re-run after changing page copy: `node tools/seo/gen_ar_seo.js` (check.py fails if it is stale).
- `register_pages.py`: registers new pages in the SEO layer, both sitemaps and page titles.
- `audience_content.py` + `gen_audience.py` (Dec 2026): the audience landing pages (children, adults, couples, love story,
  anniversary, adult birthdays, husband & wife, family memory books, parents & grandparents, customised storybooks) and
  `audience-i18n.js`. Generated: edit `audience_content.py` and re-run, never the HTML. Only promise what the shop does.
- `lastmod.py` (Dec 2026): writes each page's real last-change date (from git) into the live sitemap. Run it after
  changing pages, before pushing (needs history: `git fetch --depth=400 origin main` in a shallow clone).

Add a guide: append it to `guides_content.py`, then from the repo root run
`python3 tools/seo/gen_guides.py && python3 tools/seo/register_pages.py tools/seo/guide_seo.json`.
Change an existing page's Google title/description: edit the content, re-run its generator, then `register_pages.py <json> --update`.

Audience pages: `python3 tools/seo/gen_audience.py && python3 tools/seo/register_pages.py tools/seo/audience_seo.json 0.8 weekly --update && node tools/seo/gen_ar_seo.js && python3 tools/seo/lastmod.py`.

**Always run `python3 tools/seo/check.py` before pushing** (structured data, Arabic punctuation, sitemap, SEO layer). Do not push if it fails.
Long titles: set `seo_title_en` on a guide to keep its Google title under ~60 characters.
Rules: Arabic copy has no full stops; never claim a gift card/tag in the package (there is none);
prices, delivery times and policies must match `region.js` and the FAQs.

The gift landing pages (`hikaya/gift*.html`) were generated once and then edited by hand; edit them directly.
