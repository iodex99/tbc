// Find text printed on top of other text, on every page, at a range of window widths. Also finds punctuation that the
// headline splitter in main.js has cut off from its word (it could then start a line on its own).
// Usage: node tests/overlap.mjs [baseUrl] [widths, e.g. 390,1440]   (env as in tests/README.md)
// Runs with reduced motion, so everything is in its resting place. Exits 1 if anything overlaps.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.argv[2] || 'http://localhost:4173';
const WIDTHS = (process.argv[3] || '340,390,600,768,980,981,1100,1280,1440,1508,1536,1680,1885,2560').split(',').map(Number);
const { siteUrl } = JSON.parse(readFileSync(ROOT + 'site.config.json', 'utf8'));
const paths = [...readFileSync(ROOT + 'dist/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(jpg|png)$/.test(u)).map((u) => u.replace(siteUrl, '') || '/');
paths.push('/404.html');

const findOverlaps = () => {
  const items = [];
  const seen = new Map();
  // false for text that is hidden, decorative, or floats over the page on purpose (fixed or sticky)
  const usable = (el) => {
    if (!el || el === document.documentElement) return true;
    if (seen.has(el)) return seen.get(el);
    const s = getComputedStyle(el);
    const ok = !(s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) < 0.05 || s.position === 'fixed' || s.position === 'sticky' || el.getAttribute('aria-hidden') === 'true' || el.matches('script,style,noscript,svg,canvas,.skip-link,.sr-only,.visually-hidden')) && usable(el.parentElement);
    seen.set(el, ok);
    return ok;
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.data.trim() || !usable(n.parentElement)) continue;
    const shut = n.parentElement.closest('details:not([open])');
    if (shut && !n.parentElement.closest('summary')) continue; // answers inside a closed accordion
    const size = parseFloat(getComputedStyle(n.parentElement).fontSize);
    const block = n.parentElement.closest('h1,h2,h3,h4,p,li,a,button,dt,dd,td,th,summary,figcaption,label,div') || n.parentElement;
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 3 || r.height < 3) continue;
      // text boxes are taller than the letters: keep the middle, about the height of a capital
      const mid = (r.top + r.bottom) / 2, half = Math.min(r.height, size * 0.72) / 2;
      let box = { l: r.left + 1, r: r.right - 1, t: mid - half, b: mid + half };
      for (let a = n.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
        const c = a.getBoundingClientRect();
        box = { l: Math.max(box.l, c.left), r: Math.min(box.r, c.right), t: Math.max(box.t, c.top), b: Math.min(box.b, c.bottom) };
      }
      if (box.r - box.l > 2 && box.b - box.t > 2) items.push({ ...box, block, text: n.data.trim().replace(/\s+/g, ' ').slice(0, 40) });
    }
  }
  items.sort((a, b) => a.t - b.t);
  const out = new Set();
  for (const w of document.querySelectorAll('.w')) if (/^[,.;:!?)\]’”]/.test(w.textContent)) out.add(`punctuation cut off from its word: "${w.textContent}" in "${w.closest('.is-split')?.getAttribute('aria-label')}"`);
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length && items[j].t < items[i].b; j++) {
    const a = items[i], b = items[j];
    if (a.block === b.block) continue;
    const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
    if (w > 2 && h > 2) out.add(`"${a.text}" x "${b.text}" (${Math.round(w)} x ${Math.round(h)} px)`);
  }
  return { out: [...out].slice(0, 8), n: items.length };
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const ctx = await browser.newContext({ reducedMotion: 'reduce' });
await ctx.route(/\/gl[^/]*\.js|\.(jpe?g|webp|avif|png)(\?|$)/, (r) => r.abort()); // text only: the pictures have fixed ratios
const found = [];
let texts = 0;
const queue = [...paths];
await Promise.all(Array.from({ length: 2 }, async () => {
  const page = await ctx.newPage();
  while (queue.length) {
    const p = queue.shift();
    await page.goto(BASE + p, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(80);
      const { out, n } = await page.evaluate(findOverlaps);
      texts += n;
      for (const o of out) found.push(`${p} @${width}: ${o}`);
    }
  }
}));
await browser.close();
console.log(`${paths.length} pages at ${WIDTHS.length} widths, ${texts} lines of text measured`);
console.log(found.length ? found.sort().join('\n') : 'NO OVERLAPPING TEXT');
if (found.length) process.exit(1);
