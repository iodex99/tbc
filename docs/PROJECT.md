# Project memory

Last updated: 2026-12-11. Update this file whenever the structure, pages or behaviour change.

## What this is

Website for **The Bassein Consultancy**, a partner-led firm of Chartered Accountants (India). The source material is
the 23-slide pitch deck and the logo in `reference/`. The brief from the owner: a professional site with scroll
animation, many detailed pages, a blog, files that help AI assistants read and cite the site, a sitemap, strong SEO,
and Markdown docs that keep project context between sessions.

- Repository: `github.com/iodex99/tbc` (public), branch `main`.
- Live site: **https://tbc-henna.vercel.app** on Vercel (project `tbc`). This is `siteUrl` in `site.config.json`
  (override with the `SITE_URL` environment variable at build time).
- Deploying: `vercel deploy --prod` from the project folder. Vercel runs the build and the static checks
  (`vercel.json`), so a failing check stops the deploy. `.vercelignore` keeps `reference/`, tests and tooling out of
  the upload. Pushing to GitHub does not deploy; the repository is not connected to Vercel.

## Architecture

Zero-dependency static site generator in Node (ESM, Node 20+).

```
site.config.json ─┐
content/*.mjs ────┼─> build/site.mjs (loadSite) ─> page objects ─> build/lib/templates.mjs (layout) ─> dist/**/index.html
content/posts/*.md┘                                                      │
src/assets, src/static ── copied ──────────────────────────────────────> dist/
                                             build/build.mjs also writes: index.md mirrors, sitemap.xml, robots.txt,
                                             llms.txt, llms-full.txt, feed.xml, feed.json, search-index.json,
                                             site.webmanifest, compliance-calendar.ics, humans.txt, .nojekyll
```

- `build/site.mjs` — loads config and posts, builds the list of 40 page objects, exports `SITE_UPDATED`.
- `build/pages-main.mjs` — home, about, services index, service page, who we serve, industries, approach.
- `build/pages-more.mjs` — calendar, tracker, insights index, article, tools, calculators, FAQ, glossary, careers,
  contact, privacy, disclaimer, HTML sitemap, 404.
- `build/lib/templates.mjs` — header, footer, layout, shared components, JSON-LD builders.
- `build/lib/markdown.mjs` — Markdown to HTML (articles) and HTML to Markdown (the `index.md` mirrors).
- `build/lib/icons.mjs` — inline SVG icons and the brand mark.
- `build/check.mjs` — static QA over `dist/`. Fails the build on errors.
- `build/og.mjs` — renders the 1200×630 social images into `src/assets/img/og/` (needs Chromium; see below).
- `build/tools/make-icons.py` — regenerates favicon and app icons (Pillow).

A page object looks like `{ id, path, title, seoTitle?, description, crumbs, body, og, schemaType?, schema?, scripts?,
md?, noindex? }`. `layout()` wraps it with head tags, header and footer.

### Paths

Templates and content write internal links root-absolute (`/services/`). `relativize()` in `build/build.mjs` rewrites
every `href`, `src`, `action` to a relative path for the page's depth and sets `<html data-root>`, which the scripts
use to find `search-index.json`. The 404 page is the exception: it is served at unknown depths, so it uses absolute
links prefixed with the base path derived from `siteUrl`. Canonical, Open Graph, sitemap, feed and llms.txt URLs are
absolute and come from `siteUrl`.

## Pages (40)

| Section | Paths |
| --- | --- |
| Home | `/` |
| Firm | `/about/`, `/approach/`, `/who-we-serve/`, `/industries/`, `/careers/`, `/contact/` |
| Services | `/services/` and eight practice areas: `audit-assurance`, `direct-taxation`, `gst-indirect-taxes`, `corporate-roc-compliance`, `accounting-mis-virtual-cfo`, `advisory-transactions`, `fema-international-nri`, `risk-forensic-governance` |
| Insights | `/insights/` and 12 articles in `content/posts/` |
| Resources | `/compliance-calendar/`, `/regulatory-tracker/`, `/tools/`, `/tools/gst-calculator/`, `/tools/advance-tax-calculator/`, `/faq/`, `/glossary/` |
| Legal and utility | `/privacy/`, `/disclaimer/`, `/sitemap/`, `/404.html` |

Each service page has: lede, intro, scope (seven items from the deck), how the work is done, deliverables, typical
triggers, four FAQs, related insights, related services.

## Content model

- `content/services.mjs` — eight services. Scope bullets are from the deck; approach, deliverables, triggers and FAQs
  were written for the site.
- `content/firm.mjs` — vision, mission, six principles, ICAI motto, regulatory timeline, statistics, client groups,
  industries, process steps, engagement models, digital practices, platforms, commitments, sources.
- `content/calendar.mjs` — monthly recurring dates and month-by-month dates (April to March), from the deck.
- `content/glossary.mjs` — 43 terms. `content/faq.mjs` — 15 questions in three groups.
- `content/posts/*.md` — front matter: `title`, `seoTitle` (optional, shorter title for search results),
  `description`, `date`, `category`, `service` (slug of the related practice area), `tags`. Callouts are written as
  `> **Key point:** …` (also `Note`, `Action`, `Caution`, `Example`).

To add an article: create the `.md` file, add its slug to `POST_ORDER` in `build/site.mjs`, run
`node build/og.mjs --only <slug>` for the social image, then `npm test`.

## Design system

Taken from the deck and logo.

- Colours: ink `#0f1a1e`, panel `#1b2128`, dark card `#262d36`, paper `#f5f3f4`, canvas `#e9e9e9`, brand red
  `#ef334b` (button `#d91a3c`, red text on light `#c2143a`).
- Shapes: rounded dark "sheets" on a grey canvas, a floating pill header, uppercase tracked labels.
- Type: Geist (variable, self-hosted) with Instrument Serif italic for the accent word in headings. Devanagari uses
  system fonts.
- One stylesheet: `src/assets/css/main.css`. Tokens are CSS custom properties at the top.

## Motion and interaction (`src/assets/js/main.js`)

All vanilla JS. Everything respects `prefers-reduced-motion`, and the page is fully readable without JavaScript
(reveal styles only apply under `html.js`).

- Word-by-word headline reveals (`data-split`), scroll reveals with stagger (`data-reveal`, `data-stagger`),
  count-up numbers (`data-count`), scroll-scrubbed paragraph (`data-scrub`).
- Home "six-step" section pins and scrolls horizontally on desktop (`data-pin`); stacks on mobile.
- Photographs: clip-path wipe as they enter (`data-wipe`, revealed by the same observer as `data-reveal`), a slow
  inner parallax (`data-parallax`, sets `--py`), zoom on card hover, and on the home page two rows of sector photos
  that drift in opposite directions with the scroll (`data-reel`). Without JavaScript or with reduced motion the
  photos are static and the reel scrolls sideways by hand.
- Timeline and vertical-step fill lines, hero bars with pointer parallax, service marquee, night-sky motto section,
  cursor spotlight on cards, magnetic buttons.
- Header: switches light/dark theme over dark sections (`data-over`; the build sets the starting value), hides on
  scroll down, mega menus, mobile menu, scroll progress bar.
- Search palette: Ctrl/Cmd+K or `/`, reads `search-index.json`.
- "Next statutory date" widgets read the calendar JSON embedded in the page (`#cal-data`).
- Page scripts: `calendar.js` (filters, current month), `insights.js` (filters, table of contents, glossary filter),
  `tools.js` (GST and advance-tax calculators), `contact.js` (validation and delivery).

## Partner photos

`people[].photo` in `site.config.json` is a root-absolute path to a JPEG, for example
`/assets/img/people/nitesh-jha-880.jpg`. If the name ends in `-880.jpg` and files `<name>-440.jpg`,
`<name>-440.webp` and `<name>-880.webp` exist beside it, the about page serves them as a responsive `<picture>`
(`partnerPhoto()` in `build/pages-main.mjs`). Portraits are 4:5. To add one: crop to 4:5, export 440×550 and 880×1100
as JPEG (quality about 84) and WebP (about 82) into `src/assets/img/people/`, and set `photo`. The original stays in
`reference/`, outside git. The photo also goes into the `Person` and organisation `employee` schema as `image`.

## Stock photographs

50 CC0 photographs from Openverse (StockSnap, rawpixel and Flickr public-domain uploads) give the site its imagery.
They are illustrative only and never presented as the firm, its people, offices or clients.

- Files: `src/assets/img/photos/<key>-{480,960}.{webp,jpg}`, cropped to 3:2, lightly desaturated (colour 0.86,
  contrast 1.04), metadata stripped. About 50 kB (WebP) and 100 kB (JPEG) at 960 px.
- Registry: `content/photos.json`, keyed by `<key>`: `alt`, `width`, `height`, and the credit (`title`, `creator`,
  `source`, `url`, `license`). The disclaimer page lists every credit under "Photographs".
- Keys follow the content: a service slug, a post slug, a client-group slug, `ind-*` for industries (the `photo`
  field in `content/firm.mjs`), `page-*` for page heroes, `home-firm` and `home-band`.
- Helper: `photo(key, { sizes, cls, alt, eager, wipe, parallax })` in `build/lib/templates.mjs` returns a
  `<span class="ph">` with a WebP/JPEG `<picture>`, so it can sit inside a card link. An unknown key renders nothing.
  Card and hero images pass `alt: ''` (decorative, the text beside them says the same); article covers keep the
  descriptive alt from the registry.
- Where they appear: page heroes (`pageHero({ image })`, two columns, the service number over the photo), service,
  client-group, industry and article cards, article covers, client-group panels, the home intro, the two-row sector
  reel on the home page, and behind the home call-to-action (`ctaBand({ image })`).
- Adding or swapping one: save a CC0 photo, crop it to 3:2, export the four files with the same grade, and add its
  entry to `content/photos.json` with alt text and credit.

## Contact form

`src/assets/js/contact.js`. Delivery order: `formEndpoint` (a form backend such as Formspree or Web3Forms) → `firm.email`
(opens the visitor's mail app) → neither set (the form says it is not connected). Nothing is collected until one of
those is configured.

## Testing

- `npm test` — build plus static checks (links, anchors and `srcset` files included). Current result: 40 pages,
  0 errors, 0 warnings.
- `tests/sweep.mjs` — loads every page at desktop and mobile size; reports console errors, failed requests,
  horizontal overflow and reveal elements that never appear.
- `tests/interact.mjs` — 56 checks: menus, search, both calculators, calendar and article filters, table of contents,
  glossary, FAQ, contact form validation, mobile menu, reduced motion, no-JavaScript.
- Both were run at the site root and under `/tbc/`; see `docs/CHANGELOG.md` for the last results.

## Regenerating images

```
# social images (needs playwright-core and Chromium)
PLAYWRIGHT_CORE=<path to node_modules/playwright-core> CHROME_PATH=<path to chrome> node build/og.mjs [--only name] [--force]
# favicons and app icons (needs Pillow)
python build/tools/make-icons.py
```
