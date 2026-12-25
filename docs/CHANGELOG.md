# Changelog

Newest first. One entry per working session: what changed, and the test results at the end of it.

## 2026-12-25 — New 3D pictures, feed links out of sight

**Changed**

- All stock photographs are gone. 47 3D still lifes made for this site take their place, one object per service, article,
  page, client group and sector (`build/tools/scenes.py`, `build/tools/studio.py`; see `docs/PROJECT.md`, "Pictures").
  `content/photos.json`, `build/tools/grade.py` and the photo credits went with the photographs.
- The disclaimer page says the pictures are computer-generated illustrations.
- "RSS", "JSON Feed" and "llms.txt" are no longer linked where visitors see them: they open as raw code. The files are still
  published and announced in the `<head>`.
- `SITE_UPDATED` is 2026-12-25.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at both sizes, no problems.
- `tests/interact.mjs` locally: 56 passed in the last three runs. Two earlier runs each lost one timed check (a different
  one each time) while the laptop was busy.
- `tests/overlap.mjs` locally: 39 pages at 14 widths, nothing found.
- Deployed to https://tbc-henna.vercel.app; live: `tests/sweep.mjs` 39 pages at both sizes, no problems, and
  `tests/overlap.mjs` at 390 and 1508 px, nothing found.

## 2026-12-23 — Stray comma in the Insights title

**Fixed**

- The Insights title could start its last line with a comma. The headline splitter (`split` in `main.js`) made the
  punctuation after a highlighted word a word of its own; it now stays with the word before it, in every heading.
- `tests/overlap.mjs` also reports punctuation cut off from its word.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at both sizes, no problems. `tests/interact.mjs`: 56 passed, 0 failed.
- `tests/overlap.mjs` locally: 39 pages at 14 widths, nothing found.
- Deployed to https://tbc-henna.vercel.app; live: `tests/sweep.mjs` 39 pages at both sizes, no problems (run one size
  at a time; both at once timed out on the laptop), and `tests/overlap.mjs` at 390, 1440 and 1508 px, nothing found.

## 2026-12-23 — Overlapping heading fixed, pictures no longer served from an old cache

**Fixed**

- Section headings with a link on the right (`.split-head`): on the service pages the "Next: …" link was printed over
  the heading at some window widths. The link now has its own column and wraps instead.
- Photographs still looked blue to anyone who had visited before: the natural-colour files had replaced the tinted ones
  under the same names, and browsers keep `/assets/` for a week. Every picture address now carries a fingerprint of the
  file (`?v=…`, added in `build/build.mjs`), so a replaced picture always loads fresh.
- The placeholder behind a loading photograph is a neutral grey; it was bluish.

**Added**

- `tests/overlap.mjs`: finds text printed over other text on every page at 14 window widths.
- `build/check.mjs` fails if a picture address has no fingerprint.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/overlap.mjs` locally: 39 pages at 14 widths, no overlapping text.
- `tests/sweep.mjs` locally: 39 pages at 1440 px and 390 px, no problems.
- `tests/interact.mjs` locally: 56 passed, 0 failed.
- Deployed to https://tbc-henna.vercel.app; live: `tests/sweep.mjs` 39 pages at both sizes, no problems, and
  `tests/overlap.mjs` at 390, 1440 and 1508 px, no overlapping text.

## 2026-12-23 — New logo

**Changed**

- New logo: a solid B with three threads running into one line through its waist. It replaces the wall and arches in
  the header, footer, favicon, app icons and all 35 social images. `logo-white.svg` added for dark backgrounds.
- One script draws every logo file from one set of measurements: `build/tools/make-logo.py` (replaces
  `make-icons.py`).
- The strands of the logo glide in on load and on hover; still with reduced motion.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at 1440 px and 390 px, no problems.
- `tests/interact.mjs` locally: 56 passed, 0 failed.
- Deployed together with the entry above.

## 2026-12-23 — New home hero, photographs in natural colour

**Changed**

- Home hero: the arcade of gateways is gone. In its place, loose threads of light gather into one straight beam; they
  part around the pointer and comb out as the page scrolls (`threads` in `src/assets/js/gl.js`).
- Photographs: the indigo duotone is gone. All 47 were regraded in natural colour from the originals
  (`build/tools/grade.py` replaces `duotone.py`). Seven were replaced: direct taxation, NGOs and trusts, retail, the
  start-up checklist, the regulatory tracker, the services page and the full-screen building on the home page.
- Page-hero, cover and client-group photographs arrive in black and white and turn to colour. With reduced motion, no
  JavaScript, or a script that fails to load they are in colour from the start or within a few seconds.
- The full-screen building photograph has a 1600 px version and darkens only while the words are over it.
- `content/photos.json` accepts `large`, `focus` and `calm`; credits mention the one public-domain picture.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at 1440 px and 390 px, no problems.
- `tests/interact.mjs` locally: 56 passed, 0 failed. Earlier runs failed on timing while the machine was out of memory.
- Drawing the hero takes about 3 ms a frame on integrated graphics (the arcade took about 4). The first version, with
  the browser's antialiasing, took 12, so the threads are ribbons that soften their own edges. Frames per second were
  not measured reliably: the machine was too busy. Not measured on a phone.
- Deployed to https://tbc-henna.vercel.app; `tests/sweep.mjs` against the live site: 39 pages at both sizes, no problems.

## 2026-12-23 — Second design pass: live 3D, illustrations, bigger scroll moments

**Changed**

- Home hero is a live 3D arcade of gateways; inner page heroes, article headers, the 404 page and the national figures
  have live silk light; a planet at night sits under the motto. All in the new `src/assets/js/gl.js`.
- New on the home page: an arch-shaped photograph that opens to the full screen, an animated illustration on every
  service card, a ribbon of service names, an arch that builds up over the six steps, glowing gateways behind the
  call to action.
- Principles and commitments became a mosaic; hero and client-group photographs stand in arches; cards tilt towards
  the pointer; a photograph follows the pointer on the services list; headings are larger.

**Test results**

- `npm test`: 39 pages, 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at 1440 px and 390 px, no problems.
- `tests/interact.mjs` locally: 56 passed, 0 failed (reduced motion and no-JavaScript included).
- Home page on integrated graphics (Intel UHD): 54 frames a second idle, 48 while scrolling. Not measured on a phone.
- Deployed to https://tbc-henna.vercel.app; `tests/sweep.mjs` against the live site: 39 pages at both sizes, no problems.

## 2026-12-23 — Redesign, new logo, Audit & Assurance removed, People hidden

**Changed**

- New design across every page, following the "Orbit" landing page the owner chose: indigo light on near-black,
  overlapping white sheets with large radii, wide gradient headings (Mona Sans), Inter for text, thin numerals.
  `main.css` was rewritten; the old fonts are gone. See `docs/PROJECT.md`, "Design system".
- New logo: a B made of a wall and two arches, after the gateways of Bassein Fort. Favicon, app icons, `logo.svg` and
  all 35 social images were regenerated.
- Photographs regraded as an indigo duotone (47 remain).
- Audit & Assurance removed: seven practice areas, renumbered. The old URL redirects to `/services/`. What was kept
  and why is in `docs/DECISIONS.md`.
- People section on the about page hidden with `"showPeople": false`, including its schema and the portrait files.
- `LAW_REVIEWED` split from `SITE_UPDATED`: no tax content was reviewed, so "last reviewed" stays 11 December 2026.
- `tests/sweep.mjs` checks four pages at a time, waits for real frames instead of fixed delays, and can run one screen
  size only.

**Test results**

- `npm test`: 39 pages, 38 sitemap URLs. 0 errors, 0 warnings.
- `tests/sweep.mjs` locally: 39 pages at 1440 px and 390 px, no problems.
- `tests/interact.mjs` locally: 56 passed, 0 failed when run alone. Run beside the sweep, single timing checks failed
  because the machine was busy, so run it by itself.
- Deployed to https://tbc-henna.vercel.app; `tests/sweep.mjs` against the live site: 39 pages at both sizes, no problems.
  The old Audit & Assurance address redirects to `/services/`.

## 2026-12-16 — Stock photographs

**Changed**

- 50 CC0 stock photographs (Openverse: StockSnap, rawpixel, Flickr public-domain uploads), cropped to 3:2, lightly
  desaturated, metadata stripped, served as 480 and 960 px WebP with JPEG fallback (WebP about 47 kB at 960 px).
  Registry with alt text and credits in `content/photos.json`; credits listed on the disclaimer page.
- Where: two-column page heroes with a photo on 21 pages (each service page shows its number over its photo), photos
  on service, article, client-group and industry cards, article covers, the client-group panels, the home intro,
  and a photo behind the home call-to-action.
- New home effect: the sector chips became two rows of sector photos that drift in opposite directions as the page
  scrolls. Photos wipe in from the bottom as they enter view and move with a slow parallax; card photos zoom on
  hover. All of it is off under reduced motion, and without JavaScript the photos are static and the reel scrolls
  by hand.
- `npm run check` now verifies every `srcset` file. `tests/sweep.mjs` now flags photos whose wipe never ran.
- Fixed during testing: a photo clipped to nothing by its own `clip-path` never counts as intersecting in Chrome,
  so the wipe now clips the inner `<picture>`.
- No content was reviewed, so `SITE_UPDATED` and page dates are unchanged (see `docs/DECISIONS.md`).

**Test results**

- `npm test`: 40 pages, 4,889 internal links and image files (including every `srcset` candidate). 0 errors,
  0 warnings.
- `tests/sweep.mjs` locally: 40 pages at 1440 px and 390 px. No console errors, failed requests or horizontal
  overflow.
- `tests/interact.mjs` locally: 56 passed, 0 failed (including reduced motion and no-JavaScript passes).
- Screenshots checked at 1440 px and 390 px: home (intro, service cards, sector reel, call-to-action), a service
  page, industries, insights, an article, who we serve, contact.
- Deployed to https://tbc-henna.vercel.app; `tests/sweep.mjs` against the live site: 40 pages at both sizes, no
  problems.

## 2026-12-14 — Partner photo

**Changed**

- Added CA Nitesh Jha's portrait (supplied by the owner in `reference/`) to the partner card on the about page.
  Served as a responsive `<picture>`: 440 and 880 px wide, WebP with JPEG fallback (14 to 95 kB, against the 2.1 MB
  original). Metadata stripped. Alt text "Portrait of CA Nitesh Jha".
- `people[0].photo` set in `site.config.json`; the photo is added to the `Person` and `employee` schema as `image`.
- The build now rewrites `srcset` URLs for the page depth, like `src` and `href`.
- The about page carries its own `updated` date (14 Dec 2026); `SITE_UPDATED` is unchanged because no tax content
  was reviewed.

**Test results**

- `npm test`: 40 pages, 3,984 internal links. 0 errors, 0 warnings. 15 firm fields still unset (was 16).
- Browser check of the about page at 1440 px and 390 px: image loads (WebP), 240×300 and 160×200, no errors.
- `tests/sweep.mjs` locally: 40 pages at 1440 px and 390 px. No console errors, failed requests or horizontal overflow.
- Deployed to https://tbc-henna.vercel.app.

## 2026-12-14 — Live on Vercel

**Changed**

- Deployed to Vercel: **https://tbc-henna.vercel.app** (project `tbc`). `siteUrl` now points there, so canonical
  links, the sitemap, feeds, `robots.txt` and `llms.txt` use the live domain, and crawlers can find the root files.
- Added `vercel.json`: Vercel runs the build and the static checks, adds trailing-slash redirects, security headers
  (`nosniff`, referrer policy, frame and permissions policies), a one-week cache on `/assets/`, and correct content
  types for `.md`, `.txt`, `.ics` and the manifest.
- Added `.vercelignore` so the pitch deck, tests and tooling are never uploaded.
- Removed the GitHub Pages workflow; one host only.

**Test results**

- `npm test`: 40 pages, 3,983 internal links, 39 sitemap URLs. 0 errors, 0 warnings.
- Live checks: every page type returns 200, `/services` redirects to `/services/` (308), unknown paths return the
  404 page with status 404, headers and content types as configured.
- `tests/sweep.mjs` against the live site: 40 pages at 1440 px and 390 px. No console errors or warnings, failed
  requests or horizontal overflow (a first run flagged an obsolete `interest-cohort` entry in Permissions-Policy;
  removed and redeployed).
- `tests/interact.mjs` against the live site: 56 of 56 passed.

## 2026-12-11 — First build

**Built**

- Static site generator (Node, no dependencies) and 40 pages: home, about, approach, who we serve, industries,
  services index and eight practice-area pages, insights index and 12 articles, compliance calendar, regulatory
  tracker, tools index with GST and advance-tax calculators, FAQ, glossary (43 terms), careers, contact, privacy,
  disclaimer, HTML sitemap and 404.
- Design system from the deck and logo; scroll and pointer animation; search palette; mega and mobile menus.
- SEO: titles, descriptions, canonicals, Open Graph images (36), JSON-LD on every page, `sitemap.xml`, `robots.txt`.
- AI-readability: `llms.txt`, `llms-full.txt`, a Markdown mirror of every page, explicit AI-crawler permissions.
- Feeds (`feed.xml`, `feed.json`), `compliance-calendar.ics`, web manifest, favicons.
- Project docs (`CLAUDE.md`, `README.md`, `docs/`), CI workflow, manual GitHub Pages deploy workflow.

**Fixed during testing**

- Search titles and descriptions that were too long (added `seoTitle` for articles; brand suffix only when it fits).
- Single-column grids overflowing on phones (the advance-tax calculator page scrolled sideways).
- Footer wordmark clipped at desktop width; back-to-top button covering footer links.
- Home "six-step" section: the active card slid partly off-screen; added start and end holds.
- Header was unreadable over dark heroes without JavaScript; the starting theme is now set at build time.
- Decorative numerals leaking into the Markdown mirrors.
- Hero tagline repeated the headline.

**Test results**

- `npm test`: 40 pages, 3,983 internal links, 39 sitemap URLs. 0 errors, 0 warnings.
- `tests/sweep.mjs` under `/tbc/`: 40 pages at 1440 px and 390 px. No console errors, failed requests or horizontal
  overflow.
- `tests/interact.mjs`: 56 of 56 passed, at the root and under `/tbc/`.
- Not tested: Safari and Firefox (Chromium only), real devices, screen readers, live hosting.

**Open**

- 16 firm details are unset in `site.config.json`; the contact form is not connected. See `CONTENT-TODO.md`.
- Articles and service FAQs have not been reviewed by a Chartered Accountant.
- Not deployed.
