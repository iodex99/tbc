// Loads config + content and assembles the full page list. Shared by build.mjs and og.mjs.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFrontMatter, mdToHtml, wordCount } from './lib/markdown.mjs';
import { services } from '../content/services.mjs';
import * as main from './pages-main.mjs';
import * as more from './pages-more.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Date used as "last updated" for pages that do not carry their own. Bump when site-wide content changes.
export const SITE_UPDATED = '2026-12-25';
// Date the regulatory dates, rates and figures were last reviewed. Quoted in llms.txt. Bump only after a real review.
export const LAW_REVIEWED = '2026-12-11';

// Display order for articles that share a publication date (first = most prominent).
const POST_ORDER = [
  'income-tax-act-2025-what-changes',
  'gst-2-0-rate-changes-what-to-recheck',
  'labour-codes-payroll-wage-structure',
  'gstr-9-9c-year-end-reconciliation-checklist',
  'itr-due-dates-31-august-deadline',
  'reconcile-before-you-file-ais-26as-gstr-2b',
  'advance-tax-instalments-15-45-75-100',
  'dpdp-act-readiness-finance-hr',
  'nri-selling-property-in-india-tds-capital-gains-repatriation',
  'start-up-compliance-checklist-incorporation-to-funding',
  'msme-45-day-payment-rule-and-msme-1',
  'virtual-cfo-when-a-growing-business-needs-one'
];

export function loadConfig() {
  const cfg = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
  cfg.siteUrl = (process.env.SITE_URL || cfg.siteUrl).replace(/\/+$/, '');
  cfg.basePath = new URL(cfg.siteUrl + '/').pathname; // "/" or "/tbc/"
  cfg.year = SITE_UPDATED.slice(0, 4); // copyright year follows the last content review, so builds are reproducible
  return cfg;
}

export function loadPosts() {
  const dir = join(ROOT, 'content', 'posts');
  const posts = readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
    const slug = file.replace(/\.md$/, '');
    const { data, body } = parseFrontMatter(readFileSync(join(dir, file), 'utf8'));
    for (const k of ['title', 'description', 'date', 'category']) if (!data[k]) throw new Error(`${file}: missing front matter "${k}"`);
    const { html, toc } = mdToHtml(body);
    const words = wordCount(html);
    return {
      slug, path: `/insights/${slug}/`, title: data.title, seoTitle: data.seoTitle || null, description: data.description, date: data.date,
      updated: data.updated || data.date, category: data.category, tags: Array.isArray(data.tags) ? data.tags : [],
      service: data.service || null, body, html, toc, words, readingTime: Math.max(2, Math.round(words / 220))
    };
  });
  const rank = (p) => { const i = POST_ORDER.indexOf(p.slug); return i === -1 ? 999 : i; };
  posts.sort((a, b) => (a.date === b.date ? rank(a) - rank(b) || a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1));
  return posts;
}

export function loadSite() {
  const cfg = loadConfig();
  const posts = loadPosts();
  const ctx = { cfg, posts };
  const pages = [
    main.home(ctx),
    main.about(ctx),
    main.servicesIndex(ctx),
    ...services.map((s) => main.servicePage(s, ctx)),
    main.whoWeServe(ctx),
    main.industries(ctx),
    main.approach(ctx),
    more.calendar(ctx),
    more.tracker(ctx),
    more.insightsIndex(ctx),
    ...posts.map((p) => more.postPage(p, ctx)),
    more.toolsIndex(ctx),
    more.gstCalculator(ctx),
    more.advanceTaxCalculator(ctx),
    more.faq(ctx),
    more.glossaryPage(ctx),
    more.careers(ctx),
    more.contact(ctx),
    more.privacy(ctx),
    more.disclaimer(ctx),
    more.sitemapPage(ctx),
    more.notFound(ctx)
  ].map((p) => ({ updated: SITE_UPDATED, ...p }));
  return { cfg, posts, pages };
}

// Fields in site.config.json that are still unset; reported by the build and listed in docs/CONTENT-TODO.md.
export function missingConfig(cfg) {
  const f = cfg.firm;
  const out = [];
  const need = (v, label) => { if (v === null || v === undefined || v === '') out.push(label); };
  need(f.phone, 'firm.phone'); need(f.email, 'firm.email');
  need(f.address.street, 'firm.address.street'); need(f.address.locality, 'firm.address.locality'); need(f.address.postalCode, 'firm.address.postalCode');
  need(f.city, 'firm.city'); need(f.icaiFrn, 'firm.icaiFrn'); need(f.established, 'firm.established');
  need(f.partners, 'firm.partners'); need(f.teamStrength, 'firm.teamStrength');
  if (cfg.showPeople) cfg.people.forEach((p, i) => { need(p.role, `people[${i}].role`); need(p.qualifications, `people[${i}].qualifications`); need(p.membershipNo, `people[${i}].membershipNo`); need(p.bio, `people[${i}].bio`); need(p.photo, `people[${i}].photo`); });
  if (!cfg.formEndpoint && !f.email) out.push('formEndpoint (contact form is not connected)');
  return out;
}
