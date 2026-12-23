# Content and launch to-do

Things only the firm can supply or decide. Tick them off here as they are done.

## 1. Firm details (`site.config.json`)

The deck had bracketed placeholders for these, so they are `null` and hidden on the site. Fill in the real values and
rebuild; each one appears automatically (header, footer, contact page, schema, llms.txt).

| Field | Shows up as |
| --- | --- |
| `firm.phone` | Contact page, footer, schema `telephone` |
| `firm.email` | Contact page, footer; also makes the enquiry form open the visitor's mail app |
| `firm.address.street`, `locality`, `region`, `postalCode` | Contact page, footer, schema `address` |
| `firm.city` | "Head office" on the about page and in llms.txt |
| `firm.hours`, `firm.mapUrl` | Office hours and a map link on the contact page |
| `firm.icaiFrn` | ICAI firm registration number, footer and about page |
| `firm.established` | "Established" on the about page, schema `foundingDate` |
| `firm.partners`, `firm.teamStrength`, `team.*` | Figures on the about page |
| `people[0].role`, `qualifications`, `membershipNo`, `bio` | Partner card on the about page, `Person` schema. The People section is hidden until `showPeople` is `true` |
| ~~`people[0].photo`~~ | Supplied 14 Dec 2026; shown when `showPeople` is `true` |
| `formEndpoint` | Connects the enquiry form to an inbox (Formspree, Web3Forms or similar) |
| `social.*` | Footer links and schema `sameAs` |
| `googleSiteVerification`, `bingSiteVerification` | Search Console and Bing Webmaster verification tags |

More partners or team members: add objects to `people` in the same shape.

## 2. Partner review of the articles

The 12 articles in `content/posts/` and the service-page FAQs were drafted from the deck and general knowledge of the
law. **A Chartered Accountant must review each one before the site is promoted.** Check in particular:

- dates, rates and thresholds (for example the e-invoicing turnover limit, MSME-1 periods, TDS rates on property sold
  by non-residents, GSTR-9 and 9C thresholds);
- anything that changed by notification after 11 December 2026;
- that the wording fits the firm's house view.

After review, add the reviewing partner as the author if the firm wants a named byline.

Also confirm, after Audit & Assurance was removed on 23 December 2026:

- whether "Risk-based internal audit" should stay under Risk, Forensic & Governance;
- the reworded mission statement in `content/firm.mjs` (it no longer mentions assurance).

## 3. Hosting

Live on Vercel at **https://tbc-henna.vercel.app** since 14 December 2026. The site is public, although the contact
details above are still blank and the articles are unreviewed.

- **Custom domain** (recommended before promoting the site): add it in the Vercel project (Settings → Domains), set
  `siteUrl` in `site.config.json` to it, run `npm test`, commit, and `vercel deploy --prod`. Canonical links,
  sitemap, feeds and llms.txt all follow `siteUrl`.
- **Automatic deploys** (optional): connect the GitHub repository to the Vercel project so every push to `main`
  deploys. Not set up; deploys are manual for now.

After going live: add the site to Google Search Console and Bing Webmaster Tools, submit `sitemap.xml`, and fill in
the two verification fields above.

## 4. Nice to have

- Office photographs. The site uses CC0 stock photographs (see `docs/PROJECT.md`, "Stock photographs"). Photos of
  the firm's own office or team, if the owner supplies them, would replace the page-hero images on the about,
  careers and contact pages (they are only illustrative now).
- A Google Business Profile once the address is public, with the same name, address and phone as the site.
- Decide whether the compliance calendar should be regenerated each April; dates are for a regular filer under
  current law and can move by notification.
