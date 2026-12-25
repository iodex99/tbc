# Decisions

Why things are the way they are. Add an entry when a choice is made that a later session might otherwise undo.

## No framework, no dependencies

The site is content pages with light interaction. A Node script and plain CSS and JS build in under a second, have
nothing to update or audit, and produce small pages (one 100 kB stylesheet, 21 kB main script, no third-party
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

`SITE_UPDATED` drives `lastmod`. The "last reviewed" date that `llms.txt` gives for regulatory figures is a separate
constant, `LAW_REVIEWED`, since 23 December 2026: the redesign touched every page but nobody reviewed the tax content.
Move `LAW_REVIEWED` only after a real review. A change to one page (such as adding the partner photo) sets `updated` on that page object
instead.

## Hosted on Vercel; deploys are manual

The owner asked for Vercel (14 December 2026). Vercel builds from the uploaded source and runs the static checks,
with security and content-type headers set in `vercel.json`. Deploys run only when asked (`vercel deploy --prod`);
the GitHub repository is not connected, so a push does not publish. The earlier GitHub Pages workflow was removed:
two hosts serving the same pages would compete in search.

## Logo: threads through a B

The owner asked for a complete rethink (23 December 2026). The first redesign, a wall and two arches, was a stack of
outlines that blurred when small, and its story no longer matched the home page. Sixteen sketches were compared at
real sizes. Two half-discs were ruled out as too close to the logo in the pitch deck, and a tick was never drawn
because the ICAI's own CA logo uses one. The chosen mark repeats the hero's idea and stays legible at 16 px.

## Home hero: threads into one beam

The owner liked the second pass except the hero, an arcade of gateways (23 December 2026). It was replaced by loose
threads of light that gather into a single line: what the firm does with a client's papers, without a literal picture.
The arcade scene was deleted, not kept as an option.

## Pictures: our own 3D still lifes instead of stock photographs

The site first used CC0 stock photographs (16 December 2026), tinted indigo and then, because the tint looked ugly, in
natural colour. The owner found them boring beside the rest of the design (25 December 2026) and asked for something
new that is true to it. Options: other stock photographs, AI-generated images, or our own renders. More stock would
have had the same problem: pictures by many hands in many styles. The renders were chosen because the whole set shares one
light, one palette and one cast of materials, belongs to the firm with no licence to track, can be extended by
writing a few lines, and cannot be mistaken for the firm's people, office or clients.

One coral accent per picture keeps the set from reading as a blue tint, which the owner disliked. The pictures are not used
as social images and carry no `ImageObject` schema.

Returning visitors kept seeing replaced pictures, because browsers cache `/assets/` for a week and the names had not
changed. Picture addresses therefore carry a content fingerprint, like the CSS and scripts. The one-week cache stays.

## Feeds and llms.txt: published, but not linked for visitors

The owner clicked "RSS" and "JSON Feed" and got a page of code (25 December 2026). These files are for news readers and AI
assistants, not for people. The visible links on the insights page, in the footer and on the sitemap page were removed.
The files remain, announced in the `<head>` of every page, where the programs that use them look.

## Redesign after "Orbit": the style, not the assets

The owner asked for the aesthetic and colour scheme of the Orbit landing page (23 December 2026). Palette, layout
rhythm, type character and motifs follow it closely; its name, logo, illustrations and copy belong to its designer and
are not used. The word in the hero and footer is "Bassein", in our own type treatment. Mona Sans was chosen because the
Open Font License allows self-hosting in a public repository; Clash Display, a closer match, does not allow that.

## Hand-written shaders instead of a 3D library

The owner found the first version of the redesign too plain. The live scenes are three small hand-written
WebGL scenes in `gl.js` (about 11 kB, no dependency); a 3D library would add several hundred kB for the same picture. The arch is the
shape that frames photographs and sections; it is no longer the logo. Illustrations show process or real statutory figures, never
invented firm data.

## Audit & Assurance removed

The owner asked for the service to go completely (23 December 2026). Removed: the service, its page, photo, social image
and links; audits in the tagline, mission, client groups, engagement models and FAQs; and the "Banks, NBFCs &
co-operatives" sector, which described only audit work. `vercel.json` redirects the old URL to `/services/`. Kept,
because they are law or another service: tax-audit and statutory-audit due dates, thresholds and glossary terms, GST
department audits under notices, and "Risk-based internal audit" in Risk, Forensic & Governance (a separate deck item).

## People section hidden by a flag

Hidden "for the time being", so it is a flag (`showPeople`) and not a deletion. Nothing about the partner is published
while it is off.
