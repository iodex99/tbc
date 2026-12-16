# Decisions

Why things are the way they are. Add an entry when a choice is made that a later session might otherwise undo.

## No framework, no dependencies

The site is content pages with light interaction. A Node script and plain CSS and JS build in under a second, have
nothing to update or audit, and produce small pages (one 81 kB stylesheet, 19 kB main script, no third-party
requests). Fonts are self-hosted.

## `dist/` is committed

So the repository always contains a deployable site and GitHub Pages can serve it without a build step if wanted.
Always rebuild before committing.

## Relative links at build time

The output was first meant for `https://iodex99.github.io/tbc/` and now runs at a domain root on Vercel; it has to
keep working wherever it moves. Templates write
root-absolute links and the build makes them relative, so nothing depends on the base path except the 404 page and
the absolute SEO URLs, which come from `siteUrl`.

## Placeholders are hidden, not filled

The deck leaves phone, email, address, registration number, year, head counts and the partner's role and
qualifications as bracketed placeholders. Inventing them would publish false statements about a regulated firm, so
they are `null` and the templates omit them. The build prints which fields are unset.

## ICAI Code of Ethics shapes the copy

Chartered Accountants in India may not advertise or solicit. The site therefore has no testimonials, client names,
fees, rankings or superlatives, describes services factually, and carries an information-only disclaimer. The deck's
Appendix A (a reference comparison with large firms, marked "remove before sharing") is deliberately not used.

## Article authorship and dates

Articles are attributed to the firm, not to a named person, because no partner has reviewed them yet. All are dated
11 December 2026, the day they were written, and each states that it is general information as of that date.

## Search titles

The brand suffix (" | The Bassein Consultancy") is added only when the whole title stays within about 65 characters.
Articles can set a shorter `seoTitle` while keeping the full headline on the page.

## AI crawlers are allowed

`robots.txt` allows search and AI crawlers explicitly and sets `Content-Signal: search=yes, ai-input=yes,
ai-train=yes`, because the owner wants AI assistants to read and cite the site. Change the signal there if the firm
later prefers not to permit training.

## Social images are JPEG

36 images as PNG were 9.8 MB; as JPEG (quality 88) they are 2.3 MB with no visible difference at preview size.

## The header menu opens on focus

"Services" and "Resources" are links that also open a panel on hover and on keyboard focus. Enter follows the link;
Tab moves into the panel; Escape closes it. On touch screens the first tap opens the panel and the second follows the
link; the mobile menu replaces it below 1100 px.

## `reference/` stays out of the repository

The repository is public. The pitch deck is an internal document with unfilled placeholders and an appendix marked
"remove before sharing", so `reference/` is listed in `.gitignore` and exists only on the owner's machine. Everything
the site needs from it is already in `content/`. Remove the ignore line if the owner wants it tracked.

## Builds are reproducible

The output depends only on the repository contents: no build-time timestamps (the copyright year comes from
`SITE_UPDATED`), and `.gitattributes` forces LF line endings so asset hashes match on Windows and Linux. CI rebuilds
and fails if the committed `dist/` differs.

## Page dates move one page at a time

`SITE_UPDATED` is also the "last reviewed" date that `llms.txt` gives for regulatory figures. A change to one page
that is not a review of the tax content (such as adding the partner photo) sets `updated` on that page object
instead, so the site does not claim a fresh review that did not happen.

## Hosted on Vercel; deploys are manual

The owner asked for Vercel (14 December 2026). Vercel builds from the uploaded source and runs the static checks,
with security and content-type headers set in `vercel.json`. Deploys run only when asked (`vercel deploy --prod`);
the GitHub repository is not connected, so a push does not publish. The earlier GitHub Pages workflow was removed:
two hosts serving the same pages would compete in search.

## Stock photographs: CC0, illustrative, no people posed as the firm

The owner asked for free stock images "wherever possible" (16 December 2026). Only CC0 photographs are used, so there
is no licence condition to track; they are credited on the disclaimer page anyway. Pictures were chosen to show
objects, places and work (ledgers, warehouses, offices, tools) rather than posed staff or handshakes, because a
stock face next to the firm's name would imply a person who does not work there. Public figures and politicians were
excluded. The images carry no `ImageObject` schema and are not used as social images: they illustrate, they are not
the firm. Applying them did not move `SITE_UPDATED` or page dates, because no content was reviewed.
