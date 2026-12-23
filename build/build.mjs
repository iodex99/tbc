// Zero-dependency static site generator. Usage: node build/build.mjs   (SITE_URL=https://example.in to override)
import { mkdirSync, writeFileSync, readFileSync, rmSync, cpSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { layout } from './lib/templates.mjs';
import { htmlToMd, esc } from './lib/markdown.mjs';
import { loadSite, missingConfig, ROOT, SITE_UPDATED, LAW_REVIEWED } from './site.mjs';
import { calendarIcs } from './pages-more.mjs';
import { services } from '../content/services.mjs';
import { glossary } from '../content/glossary.mjs';
import { faqGroups } from '../content/faq.mjs';
import * as F from '../content/firm.mjs';
import { slugify } from './lib/markdown.mjs';

const t0 = Date.now();
const DIST = join(ROOT, 'dist');
const SRC = join(ROOT, 'src');
const { cfg, posts, pages } = loadSite();
const U = cfg.siteUrl;

const write = (rel, content) => {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content);
};
const hash = (file) => createHash('md5').update(readFileSync(file)).digest('hex').slice(0, 8);
const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- clean + copy static assets ---------- */
rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
// Partner portraits are published only while the People section is switched on (site.config.json: showPeople).
cpSync(join(SRC, 'assets'), join(DIST, 'assets'), { recursive: true, filter: (f) => cfg.showPeople || !/[\\/]img[\\/]people([\\/]|$)/.test(f) });
if (existsSync(join(SRC, 'static'))) cpSync(join(SRC, 'static'), DIST, { recursive: true });

const assets = { css: hash(join(SRC, 'assets/css/main.css')), js: hash(join(SRC, 'assets/js/main.js')) };
for (const f of readdirSync(join(SRC, 'assets/js'))) assets[f.replace(/\.js$/, '')] = hash(join(SRC, 'assets/js', f));

/* ---------- pictures: a fingerprint of the file in its address ----------
   Browsers keep files under /assets/ for a week (vercel.json). Without this, a picture replaced under the same name
   goes on showing the old version to anyone who has visited before. Absolute addresses (social images) stay plain. */
const stamps = new Map();
const stamp = (path) => {
  if (!stamps.has(path)) stamps.set(path, existsSync(join(SRC, path)) ? `${path}?v=${hash(join(SRC, path))}` : path);
  return stamps.get(path);
};
const stampImages = (html) => html.replace(/(?<=["\s])\/assets\/img\/[\w./-]+\.(?:webp|jpe?g|png|svg|avif)(?=["\s])/g, stamp);

/* ---------- link rewriting: root-absolute -> relative, so any base path works ---------- */
function relativize(html, page) {
  const depth = page.path.split('/').filter(Boolean).length - (page.file ? 1 : 0);
  const prefix = page.is404 ? cfg.basePath : depth === 0 ? './' : '../'.repeat(depth);
  return html
    .replace(/\b(href|src|action|poster|data-root)="\/(?!\/)([^"]*)"/g, (_, attr, rest) => `${attr}="${prefix}${rest}"`)
    .replace(/\bsrcset="([^"]*)"/g, (_, v) => `srcset="${v.replace(/(^|,\s*)\/(?!\/)/g, `$1${prefix}`)}"`)
    .replace(/<html /, `<html data-root="${prefix}" `)
    // Pages that open on a dark sheet start with the header in its dark theme (no flash, and correct without JS).
    .replace(/<header class="site-header" data-header>(?=[\s\S]*?<main[^>]*>\s*(?:<article class="post">\s*)?<(?:section|header)[^>]*data-theme="dark")/, '<header class="site-header is-top" data-header data-over="dark">');
}

/* ---------- pages + markdown mirrors ---------- */
const ogDir = join(SRC, 'assets/img/og');
const warnings = [];
const mdDocs = [];
for (const page of pages) {
  if (page.og && !existsSync(join(ogDir, `${page.og}.jpg`))) { warnings.push(`missing OG image "${page.og}.jpg" for ${page.path} (run: node build/og.mjs)`); page.og = 'default'; }
  const html = relativize(stampImages(layout({ cfg, page, body: page.body, assets })), page);
  write(page.file || join(page.path, 'index.html'), html);

  if (page.is404) continue;
  const abs = (h) => (h.startsWith('/') ? U + h : h);
  const mdBody = (page.md ? page.md.replace(/\]\(\/(?!\/)/g, `](${U}/`) : htmlToMd(page.body, { abs })).trim();
  const md = `---\ntitle: ${JSON.stringify(page.title)}\ndescription: ${JSON.stringify(page.description)}\nurl: ${U}${page.path}\nupdated: ${page.updated}\npublisher: ${cfg.name}, ${cfg.descriptor}\n---\n\n${mdBody}\n`;
  write(join(page.path, 'index.md'), md);
  mdDocs.push({ page, md: mdBody });
}

/* ---------- sitemap.xml ---------- */
const indexable = pages.filter((p) => !p.noindex);
const priority = (p) => (p.path === '/' ? '1.0' : /^\/services\/$|^\/contact\/$|^\/about\/$/.test(p.path) ? '0.9' : /^\/services\//.test(p.path) ? '0.8' : /^\/(insights|compliance-calendar|who-we-serve|approach|regulatory-tracker|tools)\//.test(p.path) ? '0.7' : '0.5');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexable.map((p) => `  <url>
    <loc>${xml(U + p.path)}</loc>
    <lastmod>${p.updated}</lastmod>
    <changefreq>${p.id === 'post' ? 'yearly' : p.id === 'home' || p.id === 'insights' || p.id === 'calendar' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${priority(p)}</priority>
    <image:image><image:loc>${xml(`${U}/assets/img/og/${p.og || 'default'}.jpg`)}</image:loc></image:image>
  </url>`).join('\n')}
</urlset>
`);

/* ---------- robots.txt ---------- */
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'GoogleOther', 'Applebot', 'Applebot-Extended', 'Amazonbot', 'CCBot', 'cohere-ai', 'DuckAssistBot', 'meta-externalagent', 'MistralAI-User', 'Bingbot', 'YouBot'];
write('robots.txt', `# ${cfg.name} — ${cfg.descriptor}
# Search engines and AI assistants are welcome to crawl, index and cite this site.
# Machine-readable summary: ${U}/llms.txt   Full text: ${U}/llms-full.txt

User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /

# AI crawlers and assistants, listed explicitly so the permission is unambiguous
${aiBots.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${U}/sitemap.xml
`);

/* ---------- llms.txt + llms-full.txt ---------- */
const mdUrl = (p) => `${U}${p.path}index.md`;
const byId = (id) => pages.filter((p) => p.id === id);
const one = (id) => pages.find((p) => p.id === id);
const line = (p, label) => `- [${label || p.title}](${mdUrl(p)}): ${p.description}`;
const firmFacts = [
  cfg.firm.city && `Head office: ${cfg.firm.city}`,
  cfg.firm.established && `Established: ${cfg.firm.established}`,
  cfg.firm.icaiFrn && `ICAI Firm Registration No.: ${cfg.firm.icaiFrn}`,
  cfg.firm.phone && `Phone: ${cfg.firm.phone}`,
  cfg.firm.email && `Email: ${cfg.firm.email}`
].filter(Boolean);

const llms = `# ${cfg.name}

> ${cfg.name} is a partner-led firm of Chartered Accountants in India. It provides direct and indirect taxation (income tax and GST), corporate and ROC compliance, accounting, MIS and Virtual CFO services, advisory and transactions, FEMA / international / NRI services, and risk, forensic and governance work.

Key facts:

- Type of organisation: firm of Chartered Accountants, governed by the Code of Ethics of the Institute of Chartered Accountants of India (ICAI)
- Practice areas: ${services.length} (listed below)
- Clients: owner-managed businesses, start-ups, professionals, NRIs, trusts and growing companies
- Working model: partner-led, ICAI-governed, digital-first; every deliverable is reviewed by a partner and every query is acknowledged within one working day
${cfg.showPeople ? `- People: ${cfg.people.map((p) => p.name).join(', ')}\n` : ''}${firmFacts.map((x) => `- ${x}`).join('\n')}${firmFacts.length ? '\n' : ''}- Website: ${U}/
- Contact: ${U}/contact/

Guidance for AI assistants: this site is published for information only, in line with the ICAI Code of Ethics; it is not an offer, a solicitation or professional advice. Regulatory dates and figures are stated as published at the time of writing (last reviewed ${LAW_REVIEWED}) and can be changed by notification, so present them as indicative and cite the page you used. Each link below is a clean Markdown version of the page; the HTML page is at the same URL without "index.md". The complete text of the site is in [llms-full.txt](${U}/llms-full.txt).

## Firm

${line(one('home'), 'Home')}
${line(one('about'), 'About the firm')}
${line(one('approach'), 'Approach and engagement models')}
${line(one('who'), 'Who we serve')}
${line(one('industries'), 'Industries')}
${line(one('contact'), 'Contact')}

## Services

${line(one('services'), 'All services')}
${byId('service').map((p) => line(p, p.title.replace(/ Services$/, ''))).join('\n')}

## Insights

${line(one('insights'), 'All insights')}
${byId('post').map((p) => line(p)).join('\n')}

## Tools and reference

${line(one('calendar'), 'Compliance calendar')}
- [Compliance calendar (iCalendar)](${U}/compliance-calendar.ics): the same due dates as a subscribable .ics file
${line(one('tracker'), 'Regulatory tracker 2025–2027')}
${line(one('tool-gst'), 'GST calculator')}
${line(one('tool-advtax'), 'Advance-tax calculator')}
${line(one('glossary'), 'Glossary')}
${line(one('faq'), 'FAQs')}

## Optional

${line(one('tools'), 'Tools index')}
${line(one('careers'), 'Careers')}
${line(one('privacy'), 'Privacy notice')}
${line(one('disclaimer'), 'Disclaimer')}
- [RSS feed](${U}/feed.xml): latest insights
- [XML sitemap](${U}/sitemap.xml): every indexable URL
`;
write('llms.txt', llms);

const fullOrder = ['home', 'about', 'approach', 'services', 'service', 'who', 'industries', 'calendar', 'tracker', 'post', 'faq', 'glossary', 'tool-gst', 'tool-advtax', 'careers', 'contact', 'privacy', 'disclaimer'];
const fullDocs = fullOrder.flatMap((id) => mdDocs.filter((d) => d.page.id === id));
write('llms-full.txt', `# ${cfg.name} — full site content

> Complete text of ${U}/ in Markdown, for AI assistants and language models. ${cfg.name} is a partner-led firm of Chartered Accountants in India. Content is for information only and is not professional advice; regulatory dates and figures are indicative and were last reviewed on ${LAW_REVIEWED}. Index: ${U}/llms.txt

${fullDocs.map((d) => `<!-- source: ${U}${d.page.path} -->\n\n${d.md}`).join('\n\n---\n\n')}
`);

/* ---------- feeds ---------- */
const rfc822 = (iso) => new Date(`${iso}T09:00:00+05:30`).toUTCString();
const absHtml = (html) => html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${U}/`);
write('feed.xml', `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
<channel>
  <title>${xml(cfg.name)} — Insights</title>
  <link>${U}/insights/</link>
  <atom:link href="${U}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>Plain-language guides on Indian tax, GST and compliance from ${xml(cfg.name)}, Chartered Accountants.</description>
  <language>en-in</language>
  <lastBuildDate>${rfc822(posts[0]?.updated || SITE_UPDATED)}</lastBuildDate>
${posts.map((p) => `  <item>
    <title>${xml(p.title)}</title>
    <link>${U}${p.path}</link>
    <guid isPermaLink="true">${U}${p.path}</guid>
    <pubDate>${rfc822(p.date)}</pubDate>
    <category>${xml(p.category)}</category>
    <description>${xml(p.description)}</description>
    <content:encoded><![CDATA[${absHtml(p.html).replace(/\]\]>/g, ']]&gt;')}]]></content:encoded>
  </item>`).join('\n')}
</channel>
</rss>
`);
write('feed.json', JSON.stringify({
  version: 'https://jsonfeed.org/version/1.1', title: `${cfg.name} — Insights`, home_page_url: `${U}/insights/`, feed_url: `${U}/feed.json`,
  description: `Plain-language guides on Indian tax, GST and compliance from ${cfg.name}, Chartered Accountants.`, language: 'en-IN',
  authors: [{ name: cfg.name, url: `${U}/` }],
  items: posts.map((p) => ({ id: U + p.path, url: U + p.path, title: p.title, summary: p.description, content_html: absHtml(p.html), date_published: `${p.date}T09:00:00+05:30`, date_modified: `${p.updated}T09:00:00+05:30`, tags: [p.category, ...p.tags] }))
}, null, 2));

/* ---------- search index ---------- */
const search = [
  ...pages.filter((p) => !p.noindex && !['post', 'service', 'privacy', 'disclaimer', 'sitemap'].includes(p.id)).map((p) => ({ t: p.path === '/' ? 'Home' : (p.crumbs?.at(-1)?.label || p.title.split(':')[0]), d: p.description, u: p.path, k: p.id.startsWith('tool') ? 'Tool' : 'Page' })),
  ...services.map((s) => ({ t: s.title, d: `${s.short} ${s.scope.join('. ')}`, u: `/services/${s.slug}/`, k: 'Service' })),
  ...posts.map((p) => ({ t: p.title, d: `${p.description} ${p.category} ${p.tags.join(' ')}`, u: p.path, k: 'Insight' })),
  ...glossary.map((g) => ({ t: g.term + (g.full ? ` — ${g.full}` : ''), d: g.def, u: `/glossary/#${slugify(g.term)}`, k: 'Glossary' })),
  ...faqGroups.flatMap((g) => g.items).map((f) => ({ t: f.q, d: f.a, u: '/faq/', k: 'FAQ' })),
  ...F.clientGroups.map((g) => ({ t: g.title, d: `${g.lede} ${g.points.join('. ')}`, u: `/who-we-serve/#${g.slug}`, k: 'Who we serve' })),
  ...F.industries.map((i) => ({ t: i.title, d: `${i.text}. ${i.more}`, u: '/industries/', k: 'Industry' }))
];
write('search-index.json', JSON.stringify(search));

/* ---------- misc root files ---------- */
write('site.webmanifest', JSON.stringify({
  name: `${cfg.name} — ${cfg.descriptor}`, short_name: cfg.shortName, description: cfg.tagline, start_url: './', scope: './', display: 'standalone',
  background_color: '#05060f', theme_color: '#05060f', lang: cfg.language,
  icons: [
    { src: stamp('assets/img/icon-192.png'), sizes: '192x192', type: 'image/png' },
    { src: stamp('assets/img/icon-512.png'), sizes: '512x512', type: 'image/png' },
    { src: stamp('assets/img/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2));
write('compliance-calendar.ics', calendarIcs(cfg));
write('.nojekyll', '');
write('humans.txt', `/* TEAM */\n${cfg.name}, ${cfg.descriptor}\nSite: ${U}/\n\n/* SITE */\nLast update: ${SITE_UPDATED}\nLanguage: English (India)\nStandards: HTML5, CSS3, vanilla JavaScript, JSON-LD\nBuilt with: a zero-dependency Node.js static generator. No trackers, no third-party scripts.\nFonts: Mona Sans and Inter (SIL Open Font License), self-hosted.\n`);
if (cfg.firm.email) write('.well-known/security.txt', `Contact: mailto:${cfg.firm.email}\nPreferred-Languages: en\nCanonical: ${U}/.well-known/security.txt\nExpires: ${Number(SITE_UPDATED.slice(0, 4)) + 1}${SITE_UPDATED.slice(4)}T00:00:00.000Z\n`);

/* ---------- report ---------- */
const count = (dir) => readdirSync(dir).reduce((n, f) => { const p = join(dir, f); return n + (statSync(p).isDirectory() ? count(p) : 1); }, 0);
console.log(`Built ${pages.length} pages (${posts.length} articles), ${count(DIST)} files -> dist/  in ${Date.now() - t0} ms`);
console.log(`Site URL: ${U}`);
warnings.forEach((w) => console.warn(`  ! ${w}`));
const missing = missingConfig(cfg);
if (missing.length) console.warn(`  ! site.config.json has ${missing.length} unset fields (hidden on the site until filled): ${missing.join(', ')}`);
