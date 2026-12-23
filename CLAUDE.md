# The Bassein Consultancy — website

Static website for a partner-led firm of Chartered Accountants in India. Built from the pitch deck and logo in
`reference/`. No framework and no npm dependencies: a small Node build script turns content modules and Markdown
into `dist/`.

**Read `docs/PROJECT.md` first.** It is the project memory: architecture, page list, design system, how each feature
works. Then `docs/CONTENT-TODO.md` for what is still a placeholder.

## Commands

```
npm run build     # node build/build.mjs  -> dist/
npm run check     # node build/check.mjs  -> static QA of dist/ (SEO, links, a11y, schema). Must print "All checks passed."
npm test          # build + check
npm run dev       # build, then serve dist/ at http://localhost:4173
node build/serve.mjs 4174 tbc   # serve under a sub-path (only if the site ever moves off a domain root)
vercel deploy --prod            # deploy to https://tbc-henna.vercel.app (builds and checks on Vercel)
```

Deploy only when the owner asks. Commit and push first, so the live site always matches `main`.

Browser tests (need playwright-core and a Chromium; see `tests/README.md`): `tests/sweep.mjs`, `tests/interact.mjs`,
`tests/overlap.mjs`.

## Rules for every change

1. **Keep the docs current.** After any change, update `docs/CHANGELOG.md` (newest first) and whichever of
   `docs/PROJECT.md`, `docs/CONTENT-TODO.md`, `docs/DECISIONS.md`, `docs/SEO.md` the change touches. The owner asked for
   this explicitly so context is never lost between sessions.
2. **Rebuild and commit `dist/`.** `dist/` is committed on purpose (it is the deployable site). Run `npm test` before
   committing; do not commit a failing check.
3. **Never invent firm facts.** Phone, email, address, ICAI firm registration number, year established, head counts and
   partner details are `null` in `site.config.json` until the owner supplies them. Templates hide anything that is
   `null`. Do not fill them with guesses or sample values.
4. **ICAI Code of Ethics.** No testimonials, client names or logos, fee quotes, rankings, superlatives ("best",
   "leading", "No. 1") or comparisons with other firms. The site informs; it does not solicit. Keep the footer
   disclaimer.
5. **Tax content must be sourced.** Dates, rates and thresholds come from the deck (`reference/`) or the law. If a
   figure cannot be verified, leave it out. Articles carry an "as of" date and a disclaimer.
6. **Internal links are written root-absolute** (`/services/`) in templates and content. The build rewrites them to
   relative paths so the site works at a domain root or under `/tbc/`. Do not hard-code `/tbc/`.
7. Bump `SITE_UPDATED` in `build/site.mjs` when site-wide content or design changes (it drives `lastmod`). Bump
   `LAW_REVIEWED` only after the tax content has actually been reviewed (it is the "last reviewed" date in `llms.txt`).
   For a change to a single page, set `updated` on that page object instead (see `docs/DECISIONS.md`).

## Where things are

| Path | What |
| --- | --- |
| `site.config.json` | Site URL, firm details (placeholders are `null`), people, form endpoint, verification codes |
| `content/*.mjs` | Structured content: services, firm, calendar, glossary, FAQ |
| `content/posts/*.md` | Articles (front matter + Markdown) |
| `build/` | Generator: `build.mjs`, `site.mjs`, `pages-main.mjs`, `pages-more.mjs`, `lib/`, `check.mjs`, `og.mjs`, `serve.mjs` |
| `src/assets/` | `css/main.css`, `js/*.js`, fonts, images |
| `src/static/` | Files copied to the site root as-is (favicons) |
| `dist/` | Build output, committed |
| `docs/` | Project memory |
| `reference/` | Source deck and logo. Read-only, and **not in git** (the repository is public; the deck is an internal document) |
