// Generates the 1200x630 social-preview images in src/assets/img/og/ (one per page that declares `og`).
// Optional dev tool: needs playwright-core and a Chromium binary. Not required for `npm run build`.
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core CHROME_PATH=/path/to/chrome node build/og.mjs [--only name]
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from './site.mjs';

const pwPath = process.env.PLAYWRIGHT_CORE;
const { chromium } = await import(pwPath ? pathToFileURL(join(pwPath, 'index.mjs')).href : 'playwright-core');
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;
const force = process.argv.includes('--force');

const { pages } = loadSite();
const b64 = (f) => readFileSync(join(ROOT, 'src/assets/fonts', f)).toString('base64');
const OUT = join(ROOT, 'src/assets/img/og');
mkdirSync(OUT, { recursive: true });

const h1Of = (p) => { const m = p.body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<(?!\/?em\b)[^>]+>/g, '').replace(/\s+/g, ' ').trim() : p.title; };
const jobs = new Map();
for (const p of pages) {
  if (!p.og || jobs.has(p.og)) continue;
  const kicker = p.id === 'service' ? 'Practice area' : p.id === 'post' ? p.category : p.id === 'home' || p.og === 'default' ? 'Chartered Accountants' : (p.crumbs?.[0]?.label || 'Chartered Accountants');
  jobs.set(p.og, { title: p.og === 'default' ? 'Partner-led, from the first meeting to the final <em>sign-off.</em>' : h1Of(p), kicker });
}

const html = ({ title, kicker }) => {
  const len = title.replace(/<[^>]+>/g, '').length;
  const size = len <= 34 ? 92 : len <= 52 ? 78 : len <= 76 ? 64 : len <= 100 ? 54 : 46;
  const bars = [22, 34, 30, 48, 42, 60, 78, 66, 92];
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Geist;src:url(data:font/woff2;base64,${b64('geist-latin.woff2')}) format("woff2");font-weight:100 900}
@font-face{font-family:"Instrument Serif";src:url(data:font/woff2;base64,${b64('instrument-serif-italic.woff2')}) format("woff2");font-style:italic}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#e9e9e9;font-family:Geist,sans-serif;padding:16px;-webkit-font-smoothing:antialiased}
.p{position:relative;width:100%;height:100%;border-radius:30px;background:#1b2128;color:#fff;overflow:hidden;padding:52px 60px;display:flex;flex-direction:column;justify-content:space-between}
.bars{position:absolute;right:-20px;bottom:0;width:560px;height:470px;display:flex;align-items:flex-end;gap:14px}
.bars i{flex:1;border-radius:8px 8px 0 0;background:linear-gradient(to top,rgba(255,255,255,.2),rgba(255,255,255,.05));filter:blur(9px)}
.bars i.r{background:linear-gradient(to top,#ef334b,rgba(239,51,75,.75));box-shadow:0 0 110px 10px rgba(239,51,75,.35)}
.veil{position:absolute;inset:0;background:linear-gradient(90deg,#1b2128 30%,rgba(27,33,40,.86) 55%,rgba(27,33,40,.1) 92%)}
.top,.mid,.bot{position:relative}
.top{display:flex;align-items:center;gap:18px}
.logo{width:62px;height:62px;border-radius:50%;background:#fff;display:grid;place-items:center}
.logo svg{height:34px;margin-left:5px}
.name{font-size:27px;font-weight:550;letter-spacing:-.03em;line-height:1.02}
.k{display:flex;align-items:center;gap:12px;font-size:17px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#a9b2bb;margin-bottom:22px}
.k b{width:10px;height:10px;border-radius:50%;background:#ef334b}
h1{font-size:${size}px;font-weight:500;line-height:1;letter-spacing:-.045em;max-width:${len > 60 ? 1000 : 900}px;text-wrap:balance}
h1 em{font-family:"Instrument Serif",serif;font-weight:400;font-size:1.09em;letter-spacing:-.015em;color:#ef334b}
.bot{display:flex;justify-content:space-between;align-items:center;font-size:17px;font-weight:600;letter-spacing:.3em;text-transform:uppercase;color:#dfe3e7}
.bot span:last-child{letter-spacing:.06em;text-transform:none;font-weight:500;color:#a9b2bb}
</style></head><body><div class="p">
<div class="bars">${bars.map((h, i) => `<i${i === 6 ? ' class="r"' : ''} style="height:${h}%"></i>`).join('')}</div><div class="veil"></div>
<div class="top"><div class="logo"><svg viewBox="0 0 58 112"><path fill="#0f1a1e" d="M0 0h16a25 25 0 0 1 0 50H0z"/><path fill="#ef334b" d="M0 56h30a28 28 0 0 1 0 56H0z"/></svg></div><div class="name">The Bassein<br>Consultancy</div></div>
<div class="mid"><div class="k"><b></b>${kicker}</div><h1>${title}</h1></div>
<div class="bot"><span>Chartered Accountants</span><span>Partner-led · ICAI-governed · Digital-first</span></div>
</div></body></html>`;
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
let made = 0;
for (const [name, job] of jobs) {
  if (only && name !== only) continue;
  const file = join(OUT, `${name}.jpg`);
  if (!force && !only && existsSync(file)) continue;
  await page.setContent(html(job), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
  made++;
}
await browser.close();
console.log(`OG images: ${made} written, ${jobs.size} total -> src/assets/img/og/`);
