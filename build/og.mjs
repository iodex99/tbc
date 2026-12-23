// Generates the 1200x630 social-preview images in src/assets/img/og/ (one per page that declares `og`).
// Optional dev tool: needs playwright-core and a Chromium binary. Not required for `npm run build`.
//   PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core CHROME_PATH=/path/to/chrome node build/og.mjs [--only name]
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadSite, ROOT } from './site.mjs';
import { MARK } from './lib/icons.mjs';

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
  const size = len <= 34 ? 80 : len <= 52 ? 66 : len <= 76 ? 55 : len <= 100 ? 46 : 40;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Mona Sans";src:url(data:font/woff2;base64,${b64('mona-sans-latin.woff2')}) format("woff2");font-weight:200 900;font-stretch:75% 125%}
@font-face{font-family:Inter;src:url(data:font/woff2;base64,${b64('inter-latin.woff2')}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:Inter,sans-serif;color:#fff;-webkit-font-smoothing:antialiased;overflow:hidden;padding:52px 60px;display:flex;flex-direction:column;justify-content:space-between;position:relative;
background:radial-gradient(52% 80% at 0% 0%,#6072dc 0%,rgba(96,114,220,0) 72%),radial-gradient(60% 60% at 100% 110%,rgba(44,61,192,.8),rgba(44,61,192,0) 75%),linear-gradient(104deg,#2c3dc0 0%,#1d2aa2 26%,#10175c 52%,#070a24 76%,#05060f 94%)}
.ghost{position:absolute;right:-30px;bottom:-150px;height:640px;opacity:.13}
.ghost svg{height:100%}
.top,.mid,.bot{position:relative}
.top{display:flex;align-items:center;gap:20px}
.top svg{height:62px}
.name{font-family:"Mona Sans";font-stretch:118%;font-size:26px;font-weight:550;letter-spacing:-.035em;line-height:1.08}
.k{font-size:21px;letter-spacing:-.01em;color:#d3d7f4;margin-bottom:20px}
h1{font-family:"Mona Sans";font-stretch:122%;font-size:${size}px;font-weight:500;line-height:1.1;letter-spacing:-.035em;max-width:1010px;text-wrap:balance;background:linear-gradient(96deg,#fff 40%,#8b95e6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;padding-bottom:.1em}
h1 em{font-style:normal}
.bot{display:flex;justify-content:space-between;align-items:center;font-size:17px;letter-spacing:.015em;text-transform:uppercase;padding-top:22px;border-top:1px solid rgba(220,224,255,.28)}
.bot span:last-child{text-transform:none;letter-spacing:-.01em;color:#d3d7f4}
</style></head><body>
<div class="ghost"><svg viewBox="${MARK.box}"><path fill="#fff" d="${MARK.frame}"/><path fill="#fff" d="${MARK.core}"/></svg></div>
<div class="top"><svg viewBox="${MARK.box}"><path fill="#fff" d="${MARK.frame}"/><path fill="#b4baf0" d="${MARK.core}"/></svg><div class="name">The Bassein<br>Consultancy</div></div>
<div class="mid"><p class="k">${kicker}</p><h1>${title}</h1></div>
<div class="bot"><span>Chartered Accountants</span><span>Partner-led · ICAI-governed · Digital-first</span></div>
</body></html>`;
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
