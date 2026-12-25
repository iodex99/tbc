# The Bassein Consultancy — website

Website for The Bassein Consultancy, a partner-led firm of Chartered Accountants. Thirty-nine pages: seven practice areas,
twelve articles, a compliance calendar, a regulatory tracker, two calculators, a glossary and FAQs, with scroll
animation, on-site search, full SEO markup and machine-readable files for AI assistants.

It is a static site with no dependencies. A Node script builds everything into `dist/`.

## Quick start

Requires Node 20 or later.

```
npm run dev      # build and serve at http://localhost:4173
npm test         # build and run the static checks
```

## Editing content

| To change | Edit |
| --- | --- |
| Phone, email, address, registration number, partner details | `site.config.json` |
| Services | `content/services.mjs` |
| Firm profile, principles, timeline, statistics, process | `content/firm.mjs` |
| Compliance calendar | `content/calendar.mjs` |
| Glossary, FAQs | `content/glossary.mjs`, `content/faq.mjs` |
| Articles | `content/posts/*.md` |
| Pictures (3D renders) | `build/tools/scenes.py`; alt text in `content/scenes.json`, files in `src/assets/img/scenes/` |
| Design | `src/assets/css/main.css` |

Then run `npm test` and commit, including `dist/`.

Several firm details are placeholders until the firm supplies them; they are hidden on the site in the meantime.
The list is in [docs/CONTENT-TODO.md](docs/CONTENT-TODO.md).

## Deploying

The live site is **https://tbc-henna.vercel.app**, hosted on Vercel.

```
vercel deploy --prod     # builds and checks on Vercel, then publishes
```

To move to a custom domain, add it in the Vercel project, set `siteUrl` in `site.config.json`, run `npm test` and
deploy again. `dist/` is a complete static site, so any other static host works too.

## Documentation

- [docs/PROJECT.md](docs/PROJECT.md) — architecture, pages, design system, how features work
- [docs/CONTENT-TODO.md](docs/CONTENT-TODO.md) — what the firm still needs to supply or review
- [docs/SEO.md](docs/SEO.md) — search and AI-readability set-up
- [docs/DECISIONS.md](docs/DECISIONS.md) — why things are built this way
- [docs/CHANGELOG.md](docs/CHANGELOG.md) — history
- [tests/README.md](tests/README.md) — browser tests

## Notes

The site is written to comply with the ICAI Code of Ethics: it is informational, carries no testimonials, client names
or fee information, and includes a disclaimer on every page. Articles are general information and should be reviewed
by a partner before the site is promoted.

Fonts: Mona Sans and Inter, both under the SIL Open Font License.
