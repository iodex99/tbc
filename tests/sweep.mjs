// Sweep every page at desktop + mobile: console errors, failed requests, horizontal overflow, screenshots.
// Needs env PLAYWRIGHT_CORE (path to node_modules/playwright-core) and CHROME_PATH (Chromium executable).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
// Usage: node tests/sweep.mjs [baseUrl] [screenshotDir] [pagesToScreenshot|all]
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const BASE = process.argv[2] || 'http://localhost:4173';
const OUT = process.argv[3] || ROOT + 'test-results';
const SHOTS = (process.argv[4] || '').split(',').filter(Boolean);
const DIST = ROOT + 'dist';
mkdirSync(OUT, { recursive: true });
const xml = readFileSync(DIST + '/sitemap.xml', 'utf8');
const siteUrl = JSON.parse(readFileSync(DIST + '/../site.config.json', 'utf8')).siteUrl;
const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => !/\.(jpg|png)$/.test(u)).map((u) => u.replace(siteUrl, '') || '/');
paths.push('/404.html');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const problems = [];
for (const vp of [{ name: 'desktop', width: 1440, height: 900 }, { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1 });
  for (const p of paths) {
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
    for (let y = 0; y < h; y += vp.height * 0.8) { await page.evaluate((y) => window.scrollTo(0, y), y); await page.waitForTimeout(60); }
    await page.waitForTimeout(300);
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
  }
  await ctx.close();
}
await browser.close();
console.log(`${paths.length} pages x 2 viewports`);
console.log(problems.length ? problems.join('\n') : 'NO PROBLEMS');
if (problems.length) process.exit(1);
