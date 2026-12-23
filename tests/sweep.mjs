// Sweep every page at desktop + mobile: console errors, failed requests, horizontal overflow, screenshots.
// Needs env PLAYWRIGHT_CORE (path to node_modules/playwright-core) and CHROME_PATH (Chromium executable).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
// Usage: node tests/sweep.mjs [baseUrl] [screenshotDir] [pagesToScreenshot|all|none] [desktop|mobile]
// Leave the last argument out for both viewports. Each viewport checks 4 pages at a time (SWEEP_WORKERS to change).
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.argv[2] || 'http://localhost:4173';
const OUT = process.argv[3] || ROOT + 'test-results';
const SHOTS = (process.argv[4] || '').split(',').filter(Boolean);
const ONLY = process.argv[5];
const WORKERS = Number(process.env.SWEEP_WORKERS) || 4;
const DIST = ROOT + 'dist';
mkdirSync(OUT, { recursive: true });
const xml = readFileSync(DIST + '/sitemap.xml', 'utf8');
const siteUrl = JSON.parse(readFileSync(DIST + '/../site.config.json', 'utf8')).siteUrl;
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(jpg|png)$/.test(u)).map((u) => u.replace(siteUrl, '') || '/');
paths.push('/404.html');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const problems = [];
const viewports = [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }].filter((v) => !ONLY || v.name === ONLY);
if (!viewports.length) { console.error(`Unknown viewport "${ONLY}": use desktop or mobile.`); process.exit(2); }
let checked = 0;
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1 });
  const queue = [...paths];
  const check = async (p) => {
    const page = await ctx.newPage();
    const log = (m) => problems.push(`[${vp.name}] ${p}: ${m}`);
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') log(`console.${m.type()}: ${m.text()}`); });
    page.on('pageerror', (e) => log(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => log(`requestfailed: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400 && !(p === '/404.html' && r.url().endsWith('404.html'))) log(`HTTP ${r.status()}: ${r.url()}`); });
    await page.goto(BASE + p, { waitUntil: 'load' });
    await page.waitForTimeout(250);
    // scroll through to trigger reveals
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += vp.height * 0.8) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y); await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 30))))); }
    // give the last reveals up to 4 s to finish; whatever is still hidden after that is reported below
    await page.waitForFunction(() => ![...document.querySelectorAll('[data-reveal],[data-split]')].some((el) => el.offsetParent && parseFloat(getComputedStyle(el).opacity) < 0.05), null, { timeout: 4000 }).catch(() => {});
    await page.waitForTimeout(150);
    const info = await page.evaluate(() => {
      const de = document.documentElement, vw = de.clientWidth;
      const over = [];
      if (de.scrollWidth > vw + 1) {
        for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect();
          if (r.width && (r.right > vw + 2 || r.left < -2)) {
            // ignore things clipped by an overflow-hidden/auto ancestor
            let a = el.parentElement, clipped = false;
            while (a && a !== document.body) { const o = getComputedStyle(a); if (/hidden|auto|scroll|clip/.test(o.overflowX)) { clipped = true; break; } a = a.parentElement; }
            if (!clipped && getComputedStyle(el).position !== 'fixed') over.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} [${Math.round(r.left)}..${Math.round(r.right)}]`);
          }
        }
      }
      const hidden = [...document.querySelectorAll('[data-reveal],[data-stagger]>*,[data-split]')].filter((el) => { const s = getComputedStyle(el); return el.offsetParent && parseFloat(s.opacity) < 0.05; }).length;
      const unwiped = [...document.querySelectorAll('.ph[data-wipe]:not(.is-in)')].filter((el) => el.offsetParent).length;
      return { sw: de.scrollWidth, vw, over: over.slice(0, 6), hidden, unwiped, h: de.scrollHeight };
    });
    if (info.sw > info.vw + 1) log(`horizontal overflow ${info.sw} > ${info.vw}: ${info.over.join(' | ')}`);
    if (info.hidden) log(`${info.hidden} reveal elements still invisible after scrolling`);
    if (info.unwiped) log(`${info.unwiped} photos never revealed (data-wipe without is-in)`);
    const key = p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[\/.]/g, '_');
    if (SHOTS.includes('all') || SHOTS.includes(key)) {
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(350);
      await page.screenshot({ path: `${OUT}/${vp.name}-${key}-top.png` });
      await page.screenshot({ path: `${OUT}/${vp.name}-${key}-full.jpg`, fullPage: true, type: 'jpeg', quality: 60 });
    }
    await page.close();
    checked++;
  };
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (queue.length) await check(queue.shift()); }));
  await ctx.close();
}
await browser.close();
console.log(`${checked} page checks (${paths.length} pages, ${viewports.map((v) => v.name).join(' + ')})`);
console.log(problems.length ? problems.join('\n') : 'NO PROBLEMS');
if (problems.length) process.exit(1);
