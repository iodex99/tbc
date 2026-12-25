# Project memory

Last updated: 2026-12-23. Update this file whenever the structure, pages or behaviour change.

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

- `build/site.mjs` — loads config and posts, builds the list of 39 page objects, exports `SITE_UPDATED` and `LAW_REVIEWED`.
- `build/pages-main.mjs` — home, about, services index, service page, who we serve, industries, approach.
- `build/pages-more.mjs` — calendar, tracker, insights index, article, tools, calculators, FAQ, glossary, careers,
  contact, privacy, disclaimer, HTML sitemap, 404.
- `build/lib/templates.mjs` — header, footer, layout, shared components, JSON-LD builders.
- `build/lib/markdown.mjs` — Markdown to HTML (articles) and HTML to Markdown (the `index.md` mirrors).
- `build/lib/icons.mjs` — inline SVG icons and the brand mark.
- `build/check.mjs` — static QA over `dist/`. Fails the build on errors.
- `build/og.mjs` — renders the 1200×630 social images into `src/assets/img/og/` (needs Chromium; see below).
- `build/tools/make-logo.py` — draws the logo, favicon and app icons (Pillow). `build/tools/grade.py` — the photo grade.

A page object looks like `{ id, path, title, seoTitle?, description, crumbs, body, og, schemaType?, schema?, scripts?,
md?, noindex? }`. `layout()` wraps it with head tags, header and footer.

### Paths

Templates and content write internal links root-absolute (`/services/`). `relativize()` in `build/build.mjs` rewrites
every `href`, `src`, `action` to a relative path for the page's depth and sets `<html data-root>`, which the scripts
use to find `search-index.json`. The 404 page is the exception: it is served at unknown depths, so it uses absolute
links prefixed with the base path derived from `siteUrl`. Canonical, Open Graph, sitemap, feed and llms.txt URLs are
absolute and come from `siteUrl`.

## Pages (39)

| Section | Paths |
| --- | --- |
| Home | `/` |
| Firm | `/about/`, `/approach/`, `/who-we-serve/`, `/industries/`, `/careers/`, `/contact/` |
| Services | `/services/` and seven practice areas: `direct-taxation`, `gst-indirect-taxes`, `corporate-roc-compliance`, `accounting-mis-virtual-cfo`, `advisory-transactions`, `fema-international-nri`, `risk-forensic-governance` |
| Insights | `/insights/` and 12 articles in `content/posts/` |
| Resources | `/compliance-calendar/`, `/regulatory-tracker/`, `/tools/`, `/tools/gst-calculator/`, `/tools/advance-tax-calculator/`, `/faq/`, `/glossary/` |
| Legal and utility | `/privacy/`, `/disclaimer/`, `/sitemap/`, `/404.html` |

Each service page has: lede, intro, scope (seven items from the deck), how the work is done, deliverables, typical
triggers, four FAQs, related insights, related services.

## Content model

- `content/services.mjs` — seven services (Audit & Assurance was removed on 23 December 2026). Scope bullets are from the deck; approach, deliverables, triggers and FAQs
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

Since 23 December 2026 the look follows the "Orbit" landing page the owner chose as a reference (Behance gallery
253736431): deep indigo light on near-black, white sheets with large radii, wide headings, thin numerals. The style is
borrowed; its name, artwork, copy and logo are not.

- Colours: near-black `#040404` and `#05060f`, indigo `#202cad` and `#373d81`, iris `#6f7ae6`, lavender `#b4baf0`,
  paper `#f5f5f8`, white. Red `#b3123a` is used only for form errors.
- Layout: full-width bands. White sections sit on top of dark ones and overlap them by `--rs` with rounded corners
  (the `main > .section` rules near the top of the stylesheet). Page heroes are always dark, with a drifting `.aurora`.
- Type: Mona Sans (variable, about 122% width) for headings, Inter for text and numerals, both self-hosted.
  Devanagari uses system fonts.
- Heading gradient: runs left to right (`--g0` to `--g1`). `main.js` (`tint()`) gives each word its slice of it as
  `--a` and `--b`; without JavaScript the heading carries the gradient itself.
- Motifs: `.tri` (three dots), `.smear` (a word that dissolves in a diagonal blur: hero, footer, 404), `.round`
  (circled arrow), `.bento` (services on dark), `.facts` and `.stat` (thin numerals with fading rules),
  `.post-card--row` (article rows, first one highlighted until another is hovered).
- One stylesheet: `src/assets/css/main.css`. Tokens are CSS custom properties at the top.

### Set pieces (second pass, 23 December 2026)

- **Live backgrounds**, `src/assets/js/gl.js`: `<canvas data-gl="threads|silk|planet">`, plain WebGL, no library.
  `threads` (home hero) is a sheaf of 170 fine light lines (90 on phones), loose and tangled on the left, drawn into
  one calm beam on the right; sparks run along them, the pointer parts them, scrolling combs them out. `silk` is behind inner page heroes, article headers, the 404 page and the national
  figures; its folds are seeded by the page path. `planet` is under the motto (a noise pattern, not a map). Drawing
  stops off screen, resolution drops on slow machines and then settles to a still, reduced motion gets one still
  frame, and the CSS gradient shows if WebGL is missing.
- **Opening arch** (`.gate`, home): a picture in an arch grows to the full screen while pinned; `--g` runs 0 to 1.
- **Service illustrations**, `build/lib/art.mjs`: one animated inline SVG per practice area, used by `serviceBento()`.
  The Direct Taxation one shows the real advance-tax instalments (15, 45, 75, 100 per cent).
- `ribbon()` (service names sliding with the scroll), `.mosaic` (principles, commitments), `stepArches()` (one more arch
  at every process step), `.arcs` (light rippling from the arched hero picture), `.peek` (picture following the
  pointer on the services list), cards that tilt and catch the pointer light (`.spot`).

### Logo

A solid B. Three threads enter on the left and leave through the waist of the letter as one line, the same idea as the
home hero: many papers, one accountable partner. The part above the line is white and the part below lavender on dark;
black and indigo on light.

- `build/tools/make-logo.py` holds the measurements and writes everything: `build/lib/mark.json` (used by `mark()` in
  `build/lib/icons.mjs` and by `build/og.mjs`), `logo.svg` and `logo-white.svg`, the favicon and the app icons. Change
  the logo there, never in the output files, then run `node build/og.mjs --force` for the social images.
- The favicon has one thread instead of three, because three blur at 16 px.
- The strands between the threads glide in on load and on hover (`.mark__strand`), not with reduced motion.

## Motion and interaction (`src/assets/js/main.js`)

All vanilla JS. Everything respects `prefers-reduced-motion`, and the page is fully readable without JavaScript
(reveal styles only apply under `html.js`).

- Word-by-word headline reveals (`data-split`), scroll reveals with stagger (`data-reveal`, `data-stagger`),
  count-up numbers (`data-count`), scroll-scrubbed paragraph (`data-scrub`).
- Home "six-step" section pins and scrolls horizontally on desktop (`data-pin`); stacks on mobile.
- Pictures: clip-path wipe as they enter (`data-wipe`, revealed by the same observer as `data-reveal`), a slow
  inner parallax (`data-parallax`, sets `--py`), zoom on card hover, and on the home page two rows of sector photos
  that drift in opposite directions with the scroll (`data-reel`). Without JavaScript or with reduced motion the
  photos are static and the reel scrolls sideways by hand.
- Timeline and vertical-step fill lines, drifting hero light, a hero word whose blurred end leans away from the
  pointer (`data-drift="word"`), night-sky motto section, magnetic buttons.
- Header: transparent at the top of a page (`is-top`), glass once scrolled, switches light/dark theme over dark sections (`data-over`; the build sets the starting value), hides on
  scroll down, mega menus, mobile menu, scroll progress bar.
- Search palette: Ctrl/Cmd+K or `/`, reads `search-index.json`.
- "Next statutory date" widgets read the calendar JSON embedded in the page (`#cal-data`).
- Page scripts: `calendar.js` (filters, current month), `insights.js` (filters, table of contents, glossary filter),
  `tools.js` (GST and advance-tax calculators), `contact.js` (validation and delivery).

## People section and partner photos

The People section on the about page is **hidden for now** at the owner's request. `"showPeople": false` in
`site.config.json` removes the section, the `Person` and `employee` schema, the People line in `llms.txt` and the
portrait files from `dist/`. Set it to `true` and rebuild to bring everything back; the data and photo are untouched.

`people[].photo` in `site.config.json` is a root-absolute path to a JPEG, for example
`/assets/img/people/nitesh-jha-880.jpg`. If the name ends in `-880.jpg` and files `<name>-440.jpg`,
`<name>-440.webp` and `<name>-880.webp` exist beside it, the about page serves them as a responsive `<picture>`
(`partnerPhoto()` in `build/pages-main.mjs`). Portraits are 4:5. To add one: crop to 4:5, export 440×550 and 880×1100
as JPEG (quality about 84) and WebP (about 82) into `src/assets/img/people/`, and set `photo`. The original stays in
`reference/`, outside git. The photo also goes into the `Person` and organisation `employee` schema as `image`.

## Pictures

47 small 3D still lifes made for this site, all drawn from code. One look: porcelain, chrome, clear glass and indigo
lacquer on a seamless backdrop, with one small coral accent in each. Each service, article, page, client group and
sector has its own object (interlocking rings for transactions, an hourglass for the 45-day rule, a glass padlock for data
protection). They show objects only: no people, no figures, no names.

- Files: `src/assets/img/scenes/<key>-{480,960}.{webp,jpg}`, 3:2; `home-firm` also at 1600 px, because it fills the screen.
- Registry: `content/scenes.json`, written by the render script: `alt`, `width`, `height`, optional `large`.
- Making them: `build/tools/scenes.py` holds one short function per picture; `build/tools/studio.py` holds the materials,
  shapes, six light set-ups (`night`, `indigo`, `lavender`, `pearl`, `dusk`, `ember`) and the camera. It needs
  Blender's Python module: `python -m venv <folder>`, then `<folder>/Scripts/python -m pip install bpy pillow`, then
  `<folder>/Scripts/python build/tools/scenes.py <key>`. Add `--draft --out <folder>` for quick small previews. The full
  set takes about 40 minutes on a laptop that is plugged in, much longer on battery.
- The subject is scaled to the middle of the frame on purpose: the site crops the same picture from 2:1 (article
  covers) to nearly square inside an arch (page heroes).
- The build adds a content fingerprint (`?v=…`) to every picture address, so a picture replaced under the same name is
  never shown from an old browser cache. Write plain `/assets/img/…` paths in templates.
- Pictures with `data-wipe` (page heroes, covers, client-group panels) arrive in black and white and turn to colour.
- Keys follow the content: a service slug, a post slug, a client-group slug, `ind-*` for industries (the `scene`
  field in `content/firm.mjs`), `page-*` for page heroes, `home-firm`.
- Helper: `scene(key, { sizes, cls, alt, eager, wipe, parallax })` in `build/lib/templates.mjs` returns a
  `<span class="ph">` with a WebP/JPEG `<picture>`, so it can sit inside a card link. An unknown key renders nothing.
  Card and hero images pass `alt: ''` (decorative, the text beside them says the same); article covers keep the
  descriptive alt from the registry.
- Where they appear: page heroes (`pageHero({ image })`, two columns, the service number over the picture), service,
  client-group, industry and article cards, article covers, client-group panels, the two-row sector reel and the
  opening arch on the home page, and beside the pointer on the services list.

## Contact form

`src/assets/js/contact.js`. Delivery order: `formEndpoint` (a form backend such as Formspree or Web3Forms) → `firm.email`
(opens the visitor's mail app) → neither set (the form says it is not connected). Nothing is collected until one of
those is configured.

## Testing

- `npm test` — build plus static checks (links, anchors and `srcset` files included). Current result: 39 pages,
  0 errors, 0 warnings.
- `tests/sweep.mjs` — loads every page at desktop and mobile size, several at a time; reports console errors, failed requests,
  horizontal overflow and reveal elements that never appear.
- `tests/overlap.mjs` — text printed over other text, on every page at 14 window widths (340 to 2560 px).
- `tests/interact.mjs` — 56 checks: menus, search, both calculators, calendar and article filters, table of contents,
  glossary, FAQ, contact form validation, mobile menu, reduced motion, no-JavaScript.
- `sweep.mjs` and `interact.mjs` were run at the site root and under `/tbc/`; see `docs/CHANGELOG.md` for the last results.

## Regenerating images

```
# social images (needs playwright-core and Chromium)
PLAYWRIGHT_CORE=<path to node_modules/playwright-core> CHROME_PATH=<path to chrome> node build/og.mjs [--only name] [--force]
# favicons and app icons (needs Pillow)
python build/tools/make-logo.py
# the 3D pictures: see "Pictures" above
```
