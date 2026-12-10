# Changelog

Newest first. One entry per working session: what changed, and the test results at the end of it.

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
