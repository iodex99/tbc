// Static checks over dist/: broken links and anchors, SEO basics, JSON-LD, sitemap, feeds, llms.txt.
// Usage: node build/check.mjs   (exit code 1 when an error is found)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, 'dist');
const cfg = JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8'));
const U = (process.env.SITE_URL || cfg.siteUrl).replace(/\/+$/, '');
const errors = [], warns = [];
const err = (f, m) => errors.push(`${f}: ${m}`);
const warn = (f, m) => warns.push(`${f}: ${m}`);

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(DIST);
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const rel = (f) => relative(DIST, f).replace(/\\/g, '/');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const idsOf = new Map();
for (const f of htmlFiles) idsOf.set(f, new Set([...readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

const titles = new Map(), descs = new Map();
let links = 0;

for (const f of htmlFiles) {
  const name = rel(f);
  const html = readFileSync(f, 'utf8');
  const is404 = name === '404.html';

  // ---- head ----
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!title) err(name, 'missing <title>');
  else { const t = decode(title); if (t.length > 65) warn(name, `title is ${t.length} chars (aim for 65 or fewer): "${t}"`); if (titles.has(t)) err(name, `duplicate title with ${titles.get(t)}`); titles.set(t, name); }
  if (!desc) err(name, 'missing meta description');
  else { const d = decode(desc); if (d.length < 70 || d.length > 165) warn(name, `meta description is ${d.length} chars (aim for 70 to 165)`); if (descs.has(d) && !is404) err(name, `duplicate description with ${descs.get(d)}`); descs.set(d, name); }
  if (!is404) {
    const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const expected = `${U}/${name.replace(/index\.html$/, '')}`;
    if (canon !== expected) err(name, `canonical is "${canon}", expected "${expected}"`);
    if (!/<link rel="alternate" type="text\/markdown"/.test(html)) err(name, 'missing markdown alternate link');
    if (!existsSync(join(dirname(f), 'index.md'))) err(name, 'missing index.md mirror');
  }
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) if (!html.includes(`property="${p}"`)) err(name, `missing ${p}`);
  if (!/<html[^>]*\slang="en-IN"/.test(html)) err(name, 'missing lang attribute');
  if (!/name="viewport"/.test(html)) err(name, 'missing viewport');
  const ogImg = (html.match(/property="og:image" content="([^"]+)"/) || [])[1];
  if (ogImg && !existsSync(join(DIST, ogImg.replace(U + '/', '')))) err(name, `og:image file not found: ${ogImg}`);

  // ---- body structure ----
  const h1 = html.match(/<h1\b/g) || [];
  if (h1.length !== 1) err(name, `expected exactly one <h1>, found ${h1.length}`);
  const heads = [...html.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  heads.reduce((prev, cur) => { if (cur > prev + 1) warn(name, `heading level jumps from h${prev} to h${cur}`); return cur; }, 0);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) { if (!/\balt="/.test(m[0])) err(name, `img without alt: ${m[0].slice(0, 80)}`); if (!/\bwidth=/.test(m[0])) warn(name, `img without width/height: ${m[0].slice(0, 80)}`); }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) err(name, `duplicate ids: ${[...new Set(dup)].join(', ')}`);
  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    if (!text(m[2]) && !/aria-label="/.test(m[1])) err(name, `link without accessible text: <a${m[1].slice(0, 70)}>`);
    if (/target="_blank"/.test(m[1]) && !/rel="[^"]*noopener/.test(m[1])) err(name, `target=_blank without rel=noopener: <a${m[1].slice(0, 70)}>`);
  }
  for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) if (!text(m[2]) && !/aria-label="/.test(m[1])) err(name, `button without accessible name: <button${m[1].slice(0, 70)}>`);
  for (const m of html.matchAll(/<(input|select|textarea)\b([^>]*)>/g)) {
    if (/type="(hidden|radio|checkbox|submit)"/.test(m[2])) continue;
    const id = (m[2].match(/\bid="([^"]+)"/) || [])[1];
    if (!(id && html.includes(`for="${id}"`)) && !/aria-label="/.test(m[2]) && !new RegExp(`<label[^>]*>(?:(?!</label>)[\\s\\S])*${m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(html)) err(name, `form control without label: ${m[0].slice(0, 80)}`);
  }
  if (/\[\s*(00|Year|City|000000W?)\s*\]|firmdomain|undefined|\[object Object\]|NaN/.test(text(html.replace(/<script[\s\S]*?<\/script>/g, '')))) err(name, 'placeholder or template leak in visible text');

  // ---- JSON-LD ----
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!ld.length) err(name, 'missing JSON-LD');
  for (const m of ld) {
    try {
      const j = JSON.parse(m[1]);
      const types = (j['@graph'] || []).flatMap((n) => [].concat(n['@type']));
      for (const t of ['AccountingService', 'WebSite']) if (!types.includes(t)) err(name, `JSON-LD missing ${t}`);
      if (JSON.stringify(j).includes('null')) warn(name, 'JSON-LD contains null values');
    } catch (e) { err(name, `invalid JSON-LD: ${e.message}`); }
  }

  // ---- links ----
  for (const m of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    const raw = decode(m[2]);
    if (!raw || /^(https?:|mailto:|tel:|data:|javascript:)/.test(raw)) { if (raw.startsWith(U)) { const p = raw.slice(U.length).split(/[?#]/)[0]; const t = join(DIST, p); if (!existsSync(t) && !existsSync(join(t, 'index.html'))) err(name, `absolute self-link not found: ${raw}`); } continue; }
    links++;
    if (is404) continue; // 404 uses base-path absolute links, checked in the browser test
    const [pathPart, hash] = raw.split('#');
    const clean = pathPart.split('?')[0];
    let target = clean ? resolve(dirname(f), clean) : f;
    if (!target.startsWith(resolve(DIST))) { err(name, `link escapes the site root: ${raw}`); continue; }
    if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
    if (!existsSync(target)) { err(name, `broken link: ${raw}`); continue; }
    if (hash && target.endsWith('.html') && !idsOf.get(target)?.has(decodeURIComponent(hash))) err(name, `broken anchor: ${raw}`);
  }
  // ---- every picture address carries its fingerprint, so a replaced picture is never served from an old cache ----
  for (const m of html.matchAll(/["\s]((?:\.{0,2}\/)*assets\/img\/[\w./-]+\.(?:webp|jpe?g|png|svg|avif))(?=["\s])/g)) err(name, `picture address without ?v= fingerprint: ${m[1]}`);
  // ---- responsive image candidates ----
  if (!is404) for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const cand of m[1].split(',')) {
      const url = cand.trim().split(/\s+/)[0];
      if (!url || /^(https?:|data:)/.test(url)) continue;
      links++;
      if (!existsSync(resolve(dirname(f), url.split('?')[0]))) err(name, `srcset file not found: ${url}`);
    }
  }
}

// ---- site-level files ----
const need = ['sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt', 'feed.xml', 'feed.json', 'search-index.json', 'site.webmanifest', 'favicon.svg', 'favicon.ico', '404.html', 'compliance-calendar.ics', 'humans.txt', '.nojekyll'];
for (const n of need) if (!existsSync(join(DIST, n))) err(n, 'file missing from dist');

const sm = readFileSync(join(DIST, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((l) => !l.includes('/assets/'));
for (const l of locs) { if (!l.startsWith(U + '/')) err('sitemap.xml', `URL outside site: ${l}`); const p = join(DIST, l.slice(U.length), 'index.html'); if (!existsSync(p)) err('sitemap.xml', `URL has no page: ${l}`); }
const indexable = htmlFiles.filter((f) => !/noindex/.test(readFileSync(f, 'utf8')));
if (locs.length !== indexable.length) err('sitemap.xml', `lists ${locs.length} URLs but ${indexable.length} indexable pages exist`);
if (new Set(locs).size !== locs.length) err('sitemap.xml', 'duplicate URLs');

const robots = readFileSync(join(DIST, 'robots.txt'), 'utf8');
if (!robots.includes(`Sitemap: ${U}/sitemap.xml`)) err('robots.txt', 'missing Sitemap line');
if (/Disallow:\s*\/\s*$/m.test(robots)) err('robots.txt', 'blocks the whole site');
for (const b of ['GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) if (!robots.includes(b)) err('robots.txt', `does not mention ${b}`);

const llms = readFileSync(join(DIST, 'llms.txt'), 'utf8');
if (!/^# .+\n\n> /.test(llms)) err('llms.txt', 'must start with "# Title" then a "> summary" blockquote');
for (const m of llms.matchAll(/\]\((https?:[^)]+)\)/g)) { if (!m[1].startsWith(U)) continue; const p = join(DIST, m[1].slice(U.length)); if (!existsSync(p)) err('llms.txt', `link target missing: ${m[1]}`); }
const full = readFileSync(join(DIST, 'llms-full.txt'), 'utf8');
if (full.length < 20000) err('llms-full.txt', `suspiciously short (${full.length} chars)`);
if (/<\/?(div|span|section|p|a)\b/.test(full)) err('llms-full.txt', 'contains leftover HTML tags');

try { const feed = JSON.parse(readFileSync(join(DIST, 'feed.json'), 'utf8')); if (!feed.items?.length) err('feed.json', 'no items'); } catch (e) { err('feed.json', e.message); }
const rss = readFileSync(join(DIST, 'feed.xml'), 'utf8');
if ((rss.match(/<item>/g) || []).length < 1) err('feed.xml', 'no items');
try { const idx = JSON.parse(readFileSync(join(DIST, 'search-index.json'), 'utf8')); for (const e of idx) { const p = e.u.split('#')[0]; if (!existsSync(join(DIST, p, 'index.html'))) err('search-index.json', `entry points to missing page: ${e.u}`); } } catch (e) { err('search-index.json', e.message); }
try { JSON.parse(readFileSync(join(DIST, 'site.webmanifest'), 'utf8')); } catch (e) { err('site.webmanifest', e.message); }

for (const f of files.filter((x) => x.endsWith('.md'))) {
  const md = readFileSync(f, 'utf8');
  if (/<\/?(div|span|section|article|svg|button)\b/.test(md)) err(rel(f), 'markdown mirror contains HTML tags');
  if (md.length < 300) warn(rel(f), `markdown mirror is very short (${md.length} chars)`);
}

const bytes = (f) => statSync(join(DIST, f)).size;
console.log(`Checked ${htmlFiles.length} HTML pages, ${links} internal links, ${locs.length} sitemap URLs.`);
console.log(`CSS ${(bytes('assets/css/main.css') / 1024).toFixed(1)} kB, JS (main) ${(bytes('assets/js/main.js') / 1024).toFixed(1)} kB, llms-full ${(full.length / 1024).toFixed(1)} kB`);
if (warns.length) { console.log(`\n${warns.length} warning(s):`); warns.forEach((w) => console.log('  ~ ' + w)); }
if (errors.length) { console.log(`\n${errors.length} error(s):`); errors.forEach((e) => console.log('  x ' + e)); process.exit(1); }
console.log('\nAll checks passed.');
