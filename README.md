# Moving to Ireland — website

Marketing site and organic-traffic funnel for the
[Moving to Ireland](https://apps.apple.com/app/moving-to-ireland/id6446055261) iOS app
(source: `~/Developer/ProgressApp`). Same strategy as
[ukdrivingtestcentres.co.uk](https://github.com/Theyigit/uk-driving-test-centres-website):
content pages rank, every page funnels to the App Store.

**Domain:** `www.movingtoireland.co` (set in `astro.config.mjs`, `src/lib/site.ts`,
`public/CNAME` and the sitemap line of `public/robots.txt`).

## How the funnel works

The app bundles 99 guides (about 59,000 words) across 14 categories. The site
publishes the **opening ~20% of every guide** as its own page, then a Medium-style
gate: the last visible paragraph fades out under a "keep reading in the app" panel
listing the sections still to come. Only the preview is ever emitted — the rest of
each article never reaches the build output, so there is nothing to un-hide.

```
/                                  home: hero, categories, start-here, app features, FAQ
/guides/                           every guide grouped by category
/guides/<category>/                category hub, guides in the app's step order
/guides/<category>/<slug>/         guide preview + gate + neighbours + app CTA
/tools/take-home-pay-calculator/   income tax, USC and PRSI calculator (src/data/tax<year>.json)
/about/                            who publishes the site, how guides are written and corrected
/<code>/…                          the same pages in 14 other languages (see Languages)
/llms.txt  /llms-full.txt          index and full text of every guide for AI assistants
/privacy/  /terms/                 legal (old /privacypolicy and /termsofservice redirect here)
```

The full text of every guide is in the page HTML (the part after the preview
sits in a hidden `.gated` section declared with schema.org paywall markup), so
search engines and AI crawlers index whole articles while readers see the gate.

## The current year

Nothing says "2026" or "2027" by hand where it means "now". Guides, titles and
interface texts carry `{year}` (or `{year-4}`), filled in with the year of the
build; the deploy workflow also runs on the 1st of each month, so the site rolls
over on 1 January. Dated facts ("the thresholds from 1 March 2026") stay dated.
The iOS app fills the same tokens in on the device.

Tax figures live in `src/data/tax<year>.json`, one file per year. The calculator
uses the newest file that is not ahead of the current year, and names that year.
**After each Budget:** add next year's file and update the figures in the guides.

## Languages

English lives at the root; pt-br, es, ro, pl, it, tr, ru, uk, hi, ur, ar, tl, vi
and zh live under `/<code>/` with the same slugs (`src/i18n/locales.mjs`). Every
page links to all its versions with `hreflang`, and so does the sitemap.

```
src/i18n/en.json             interface texts
src/i18n/meta.en.json        search descriptions of the guides
src/i18n/glossary/<code>.json  fixed terms and how to address the reader
src/i18n/<code>.json         the translation: interface, guides, descriptions, country names
scripts/app-strings.json     texts only the iOS app shows, translated along with the rest
```

Guide text is keyed by a hash of the English passage, so after an edit only the
changed passages need translating. `npm run build` stops while one is missing.

```bash
node scripts/translate.mjs export        # writes .i18n/<code>/NNN.txt and .i18n/RULES.md
# translate each NNN.txt into NNN.out.txt (a person, or an assistant)
node scripts/translate.mjs check pl      # tags, links, numbers, placeholders, lengths
node scripts/translate.mjs import        # adds the good ones to src/i18n/<code>.json
```

The country guides are translated as templates plus country names in the cases
each language needs (`src/data/country-templates.json`), not as finished pages.

## Content pipeline

```
~/Developer/ProgressApp/.../Content/content.json + <Category>/<n>-<slug>.html
   │   (Google Docs HTML exports, as bundled in the app)
   ▼
scripts/build_content.py  →  src/data/guides.json   (committed)
scripts/build_images.py   →  favicons, CTA screenshot WebP, OG card
```

```bash
npm run content:build   # re-run when the app's content changes, then translate
```

### Country guides (website-only)

`/guides/moving-from/` also carries a generated "Moving to Ireland from X" guide
for 145 countries (every sovereign state above roughly a million people, plus
the EU/EEA members). They are not in the app, so they are published in full with
no gate and `isAccessibleForFree: true`.

```
scripts/countries/facts.py   per-country facts: visa status, licence exchange,
                             tax and social security treaties, working holiday,
                             pet listing, currency, direct flights
scripts/countries/prose.json per-country editorial passages (intro, community,
                             daily-life contrasts, language)
scripts/build_countries.py   → src/data/country-guides.json   (committed)
```

```bash
python3 scripts/build_countries.py   # re-run after editing facts or prose
```

The generator branches every rules section on the facts, so a change to, say,
the employment permit salary thresholds is made once in `build_countries.py`.
The nine hand-written country guides in the app take precedence over a generated
one with the same slug.

`build_content.py` strips the Google Docs CSS and classes, unwraps the
`google.com/url` redirect links, maps document styles to `h2`/`h3`/`strong`, and
cuts the preview at a block boundary near `PREVIEW_SHARE` (a long list or table can
push individual articles to 10–40%). Titles that were misspelt or ambiguous in the
app are corrected in `TITLE_FIXES`.

## Tech stack

Astro 6 static output, Tailwind CSS 4, no client JavaScript except the optional
deferred Google tag loader (`GTAG_IDS` in `src/lib/site.ts`: the Ads tag, plus a GA4 id if you add one). Requires Node 22+.

```bash
nvm use 22
npm install
npm run dev       # http://localhost:4321
npm run build     # → dist/
```

## Getting new pages indexed

`python3 scripts/indexnow.py` pushes every sitemap URL to IndexNow (Bing and
partners). Google only takes the sitemap: resubmit it in Search Console after a
content release. The IndexNow key file lives in `public/` and `scripts/indexnow.key`.

## Deploy

GitHub Pages via `.github/workflows/deploy.yml`. The repo was a Jekyll template
that Pages built itself; **Settings → Pages → Source must be switched to "GitHub
Actions"** once, after which every push to `master` deploys. `public/CNAME` keeps
the custom domain.
