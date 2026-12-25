# SEO and AI-readability

What is in place, where it is generated, and what to do after launch.

## On every page (`build/lib/templates.mjs`, `layout()`)

- `<title>` (brand suffix when it fits in 65 characters) and a meta description of 70 to 165 characters.
- `<link rel="canonical">` built from `siteUrl`.
- Open Graph and Twitter card tags with a per-page 1200×630 image (`/assets/img/og/<name>.jpg`).
- `<link rel="alternate" type="text/markdown">` pointing at the page's `index.md` mirror.
- RSS and JSON Feed discovery links, web manifest, favicons, theme colour.
- One `<h1>`, ordered headings, breadcrumbs, descriptive link text, `lang="en-IN"`.
- `noindex` only on the 404 page.

## Structured data (JSON-LD `@graph`)

| Type | Where |
| --- | --- |
| `AccountingService` (the firm), `WebSite`, `WebPage`, `BreadcrumbList` | every page |
| `AboutPage`, `ContactPage`, `CollectionPage` | about, contact, index pages |
| `Service` with `OfferCatalog` | services index and each service page |
| `FAQPage` | FAQ page and each service page |
| `BlogPosting`, `Blog` | articles and the insights index |
| `DefinedTermSet` | glossary |
| `Dataset` | compliance calendar |
| `WebApplication` | the two calculators |
| `Person` | about page, only while `showPeople` is `true` in `site.config.json` (currently off) |

Address, phone, founding date and `sameAs` are added to the firm entity automatically once they exist in
`site.config.json`.

## Files for crawlers (written by `build/build.mjs`)

| File | Purpose |
| --- | --- |
| `sitemap.xml` | 38 indexable URLs with `lastmod` and image entries |
| `robots.txt` | Allows all; lists AI crawlers by name; `Content-Signal`; links the sitemap |
| `llms.txt` | Short, structured summary of the firm with links to the Markdown version of every page |
| `llms-full.txt` | The whole site as one Markdown file (about 150 kB) |
| `*/index.md` | A clean Markdown mirror of each page, with front matter (title, description, URL, updated) |
| `feed.xml`, `feed.json` | RSS and JSON Feed of the articles; announced in `<head>`, not linked on the page |
| `search-index.json` | On-site search |
| `compliance-calendar.ics` | The statutory calendar as an iCalendar file |
| `site.webmanifest`, `humans.txt`, `.nojekyll` | Install metadata, credits, GitHub Pages switch |

`llms.txt` tells assistants that the content is information only, that dates are indicative and when the site was
last reviewed (`LAW_REVIEWED`), so that citations are framed correctly.

## Checks

`npm run check` enforces all of the above on every build: titles and descriptions (presence, length, uniqueness),
canonical, Open Graph image exists, one `h1`, heading order, alt text, accessible names, form labels, valid JSON-LD
with the expected types, every internal link, anchor and `srcset` file resolves, sitemap matches the pages, robots, llms files,
feeds, manifest, and Markdown mirrors free of HTML.

## Known limits

- **Domain.** The site is served at the root of `tbc-henna.vercel.app`, so crawlers find `robots.txt`, `llms.txt` and
  `sitemap.xml` on their own. A `vercel.app` subdomain carries no brand and cannot be moved later without a redirect;
  move to the firm's own domain before building links to the site.
- **Local search.** With no address or phone published, the firm cannot rank in map results. Filling in
  `site.config.json` and creating a Google Business Profile is the single biggest step.
- **Authority.** Articles are attributed to the firm. Named, reviewed authorship (see `CONTENT-TODO.md`) improves
  trust signals for tax content.

## After launch

1. Set the final `siteUrl`, rebuild, deploy.
2. Verify in Google Search Console and Bing Webmaster Tools; submit `sitemap.xml`.
3. Test a service page and an article in Google's Rich Results Test.
4. Bump `SITE_UPDATED` in `build/site.mjs` whenever content changes and `LAW_REVIEWED` only after the tax content is
   reviewed, and keep article dates honest.
