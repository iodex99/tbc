import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_CORE);
// Interaction tests. Usage: node tests/interact.mjs [baseUrl] [screenshotDir]
// Needs env PLAYWRIGHT_CORE (path to node_modules/playwright-core) and CHROME_PATH (Chromium executable).
const B = process.argv[2] || 'http://localhost:4173';
const SHOTDIR = process.argv[3] || fileURLToPath(new URL('../test-results', import.meta.url));
mkdirSync(SHOTDIR, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let pass = 0; const fails = [];
const ok = (name, cond, extra = '') => { if (cond) pass++; else fails.push(`${name} ${extra}`); console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra && !cond ? '  -> ' + extra : ''}`); };
const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
const errs = [];
const newPage = async (ctx, path) => { const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(`${path}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error') errs.push(`${path}: ${m.text()}`); }); await p.goto(B + path, { waitUntil: 'load' }); await p.waitForTimeout(400); return p; };

// ---------- home ----------
{
  const p = await newPage(desk, '/');
  ok('home: html has js class', await p.evaluate(() => document.documentElement.classList.contains('js')));
  const next = await p.textContent('[data-next-one-value]');
  ok('home: next statutory date filled', /\d+ \w{3} · .+ · (today|tomorrow|in \d+ days)/.test(next), next);
  ok('home: upcoming list has 5 rows', (await p.locator('[data-next-list] li').count()) === 5);
  // header theme
  const cls0 = await p.getAttribute('[data-header]', 'class');
  await p.evaluate(() => document.querySelector('.stats, [data-count]').scrollIntoView({ block: 'center' }));
  await p.waitForTimeout(2600);
  const counts = await p.$$eval('[data-count]', (els) => els.map((e) => e.textContent.trim() + '|' + e.dataset.count));
  ok('home: count-up reaches final values', counts.every((c) => { const [t, v] = c.split('|'); return t.replace(/[^\d.]/g, '') === String(v); }), counts.join(', '));
  const cls1 = await p.getAttribute('[data-header]', 'class');
  ok('home: header theme switches between dark hero and light section', cls0 !== cls1, `${cls0} / ${cls1}`);
  // pinned process
  const pin = await p.evaluate(async () => {
    const s = document.querySelector('[data-pin]'); const top = s.getBoundingClientRect().top + scrollY; const dist = parseFloat(getComputedStyle(s).getPropertyValue('--pin-dist'));
    const out = [];
    for (const f of [0, 0.5, 1]) { scrollTo({ top: top + dist * f, behavior: 'instant' }); await new Promise((r) => setTimeout(r, 450)); out.push({ f, active: [...s.querySelectorAll('[data-step]')].findIndex((x) => x.classList.contains('is-active')), tx: s.querySelector('[data-pin-track]').style.transform, stickyTop: Math.round(s.querySelector('.process__sticky').getBoundingClientRect().top) }); }
    const last = s.querySelectorAll('[data-step]')[5].getBoundingClientRect();
    return { pinned: s.classList.contains('is-pinned'), dist, out, lastRight: Math.round(last.right), vw: innerWidth };
  });
  ok('home: process section pinned on desktop', pin.pinned && pin.dist > 300, JSON.stringify(pin));
  ok('home: pin steps go 1 -> 6 and stay stuck', pin.out[0].active === 0 && pin.out[2].active === 5 && pin.out.every((o) => o.stickyTop === 0), JSON.stringify(pin.out));
  ok('home: last step fully visible at end of pin', pin.lastRight <= pin.vw, `${pin.lastRight} vs ${pin.vw}`);
  // mega menu
  await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  const trig = p.locator('[data-menu] > button, [data-menu] > a').first();
  await trig.hover(); await p.waitForTimeout(350);
  const megaVisible = await p.evaluate(() => { const m = document.querySelector('[data-menu] .mega, [data-menu] [class*="mega"]'); if (!m) return 'no mega el'; const s = getComputedStyle(m); return s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.9 && m.getBoundingClientRect().height > 50; });
  ok('nav: mega menu opens on hover', megaVisible === true, String(megaVisible));
  await p.mouse.move(700, 800); await p.waitForTimeout(500);
  await trig.focus(); await p.waitForTimeout(350);
  const megaFocus = await p.evaluate(() => { const m = document.querySelector('[data-menu] .mega'); const s = getComputedStyle(m); return s.visibility !== 'hidden' && parseFloat(s.opacity) > 0.9; });
  ok('nav: mega menu visible on keyboard focus', megaFocus);
  const expanded = await p.evaluate(() => document.querySelector('[data-menu] [aria-expanded]')?.getAttribute('aria-expanded'));
  ok('nav: aria-expanded true on focus', expanded === 'true', String(expanded));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  ok('nav: Escape closes mega menu', (await p.evaluate(() => document.querySelector('[data-menu] [aria-expanded]')?.getAttribute('aria-expanded'))) === 'false');
  // search
  await p.keyboard.press('Control+k'); await p.locator('.search__item').nth(7).waitFor({ timeout: 5000 }).catch(() => {});
  ok('search: Ctrl+K opens dialog', await p.evaluate(() => document.querySelector('[data-search]').open));
  ok('search: suggestions shown when empty', (await p.locator('.search__item').count()) >= 8);
  await p.keyboard.type('nri property'); await p.waitForTimeout(250);
  const first = await p.locator('.search__item').first().getAttribute('href');
  ok('search: "nri property" finds the NRI article first', /nri-selling-property/.test(first || ''), first);
  await p.fill('[data-search-input]', 'zzzzqq'); await p.waitForTimeout(150);
  ok('search: empty state for nonsense', (await p.locator('.search__empty').count()) === 1);
  await p.fill('[data-search-input]', 'gst calc'); await p.waitForTimeout(150);
  await p.keyboard.press('Enter'); await p.waitForURL(/gst-calculator/, { timeout: 8000 }).catch(() => {});
  ok('search: Enter navigates to GST calculator', /tools\/gst-calculator\/$/.test(p.url()), p.url());
  await p.close();
}
// ---------- GST calculator ----------
{
  const p = await newPage(desk, '/tools/gst-calculator/');
  const read = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-gst-out] [data-o]')].map((e) => [e.dataset.o, e.textContent.trim()])));
  await p.fill('[name="amount"]', '10000');
  await p.check('[name="rate"][value="18"]', { force: true });
  await p.check('[name="mode"][value="add"]', { force: true });
  let r = await read();
  ok('gst: 10,000 + 18% = 11,800 (CGST 900)', r.gross === '₹11,800.00' && r.cgst === '₹900.00' && r.net === '₹10,000.00', JSON.stringify(r));
  const modes = await p.$$eval('[name="mode"]', (els) => els.map((e) => e.value));
  await p.check(`[name="mode"][value="${modes.find((m) => m !== 'add')}"]`, { force: true });
  r = await read();
  ok('gst: 10,000 inclusive of 18% -> net 8,474.58, tax 1,525.42', r.net === '₹8,474.58' && r.igst === '₹1,525.42' && r.gross === '₹10,000.00', JSON.stringify(r));
  await p.check('[name="supply"][value="inter"]', { force: true });
  ok('gst: inter-state shows IGST row only', await p.evaluate(() => document.querySelector('[data-row="cgst"]').hidden && !document.querySelector('[data-row="igst"]').hidden));
  await p.check('[name="rate"][value="custom"]', { force: true });
  await p.fill('[name="custom"]', '40'); await p.check('[name="mode"][value="add"]', { force: true });
  r = await read();
  ok('gst: custom 40% on 10,000 = 14,000', r.gross === '₹14,000.00', JSON.stringify(r));
  await p.fill('[name="amount"]', 'abc'); r = await read();
  ok('gst: non-numeric input does not produce NaN', !/NaN/.test(JSON.stringify(r)), JSON.stringify(r));
  await p.click('[data-copy-result]'); await p.waitForTimeout(200);
  ok('gst: copy result works', /Copied/.test(await p.textContent('[data-copy-result]')));
  await p.close();
}
// ---------- advance tax ----------
{
  const p = await newPage(desk, '/tools/advance-tax-calculator/');
  await p.fill('[name="tax"]', '500000'); await p.fill('[name="tds"]', '100000');
  let rows = await p.$$eval('[data-at-table] tbody tr', (t) => t.map((r) => r.textContent.replace(/\s+/g, ' ').trim()));
  ok('advtax: 4 instalments 60k / 1.8L / 3L / 4L', rows.length === 4 && /₹60,000 15%/.test(rows[0]) && /₹1,80,000 45%/.test(rows[1]) && /₹3,00,000 75%/.test(rows[2]) && /₹4,00,000 100%/.test(rows[3]) && /₹1,00,000$/.test(rows[3]), rows.join(' | '));
  await p.check('[name="presumptive"]'); rows = await p.$$eval('[data-at-table] tbody tr', (t) => t.map((r) => r.textContent.replace(/\s+/g, ' ').trim()));
  ok('advtax: presumptive -> one instalment 15 March', rows.length === 1 && /15 March/.test(rows[0]) && /₹4,00,000/.test(rows[0]), rows.join(' | '));
  await p.uncheck('[name="presumptive"]'); await p.fill('[name="tax"]', '15000'); await p.fill('[name="tds"]', '9000');
  ok('advtax: below ₹10,000 -> not required', /not required/.test(await p.textContent('[data-at-note]')) && /₹0/.test(await p.textContent('[data-at-headline]')));
  await p.close();
}
// ---------- calendar ----------
{
  const p = await newPage(desk, '/compliance-calendar/');
  const total = await p.locator('.month__items li:not(.is-off)').count();
  await p.click('[data-cal-filter="gst"]'); await p.waitForTimeout(150);
  const gst = await p.locator('.month__items li:not(.is-off)').count();
  const allGst = await p.$$eval('.month__items li:not(.is-off)', (l) => l.every((x) => x.dataset.cat === 'gst'));
  const listGst = await p.$$eval('[data-next-list] li small', (l) => l.map((x) => x.textContent));
  ok('calendar: GST filter narrows months and upcoming list', gst > 0 && gst < total && allGst && listGst.length > 0 && listGst.every((t) => t === 'GST'), `${gst}/${total} ${listGst}`);
  await p.click('[data-cal-filter="all"]');
  ok('calendar: All restores', (await p.locator('.month__items li:not(.is-off)').count()) === total);
  ok('calendar: current month (Dec) highlighted', (await p.locator('.month.is-current, [data-month].is-current').count()) === 1 && (await p.getAttribute('[data-month].is-current', 'data-month')) === String(new Date().getMonth() + 1));
  const ics = await p.request.get(B + '/compliance-calendar.ics'); const icsText = await ics.text();
  ok('calendar: .ics is valid-looking iCalendar', ics.status() === 200 && /^BEGIN:VCALENDAR/.test(icsText) && /END:VCALENDAR\s*$/.test(icsText) && (icsText.match(/BEGIN:VEVENT/g) || []).length > 20, `${(icsText.match(/BEGIN:VEVENT/g) || []).length} events`);
  await p.close();
}
// ---------- insights ----------
{
  const p = await newPage(desk, '/insights/');
  const all = await p.locator('.post-card:not(.is-off)').count();
  const chip = p.locator('[data-post-filter]').nth(1); const cat = await chip.getAttribute('data-post-filter');
  await chip.click(); const n = await p.locator('.post-card:not(.is-off)').count();
  ok(`insights: 12 articles, filter "${cat}" narrows`, all === 12 && n > 0 && n < 12, `${all} -> ${n}`);
  await p.click('[data-post-filter="all"]'); await p.fill('[data-post-search]', 'gratuity');
  ok('insights: text filter "gratuity" -> Labour Codes article', (await p.locator('.post-card:not(.is-off)').count()) >= 1 && /Labour/.test(await p.locator('.post-card:not(.is-off)').first().textContent()));
  await p.fill('[data-post-search]', 'qqqzzz');
  ok('insights: empty state + reset', await p.isVisible('[data-posts-empty]'));
  await p.click('[data-posts-reset]');
  ok('insights: reset shows all', (await p.locator('.post-card:not(.is-off)').count()) === 12);
  const vis = await p.$$eval('.post-card', (c) => c.every((x) => parseFloat(getComputedStyle(x).opacity) > 0.9));
  ok('insights: all cards visible after filtering (no stuck reveal)', vis);
  await p.close();
}
// ---------- article ----------
{
  const p = await newPage(desk, '/insights/gst-2-0-rate-changes-what-to-recheck/');
  const tocLinks = await p.locator('[data-toc] a').count();
  await p.locator('[data-toc] a').nth(1).click(); await p.waitForTimeout(900);
  const act = await p.evaluate(() => [...document.querySelectorAll('[data-toc] a')].findIndex((a) => a.classList.contains('is-active')));
  ok('article: TOC has links and scroll-spy follows click', tocLinks >= 3 && act === 1, `${tocLinks} links, active ${act}`);
  const hy = await p.evaluate(() => { const id = decodeURIComponent(location.hash.slice(1)); return Math.round(document.getElementById(id).getBoundingClientRect().top); });
  ok('article: anchored heading clears the fixed header', hy >= 70 && hy < 260, String(hy));
  await p.click('[data-copy-link]'); await p.waitForTimeout(150);
  ok('article: copy link', /copied/i.test(await p.textContent('[data-copy-link]')));
  await p.close();
}
// ---------- glossary + faq ----------
{
  const p = await newPage(desk, '/glossary/');
  const all = await p.locator('.gloss__item:not(.is-off)').count();
  await p.fill('[data-gloss-search]', 'gstr');
  const n = await p.locator('.gloss__item:not(.is-off)').count();
  ok('glossary: 43 terms, filter narrows', all === 43 && n > 0 && n < 43, `${all} -> ${n}`);
  await p.close();
  const f = await newPage(desk, '/faq/');
  const d = f.locator('details').first();
  await d.locator('summary').click(); await f.waitForTimeout(300);
  ok('faq: accordion opens', await d.evaluate((e) => e.open && e.querySelector('summary ~ *').getBoundingClientRect().height > 10));
  await f.close();
}
// ---------- contact ----------
{
  const p = await newPage(desk, '/contact/');
  await p.click('[data-contact-form] [type="submit"]');
  ok('contact: empty submit shows 3 field errors and focuses first', (await p.locator('.field__error').count()) === 3 && (await p.evaluate(() => document.activeElement.name)) === 'name');
  await p.fill('[name="name"]', 'Test Person'); await p.fill('[name="email"]', 'bad@'); await p.fill('[name="message"]', 'We need help with GST returns.');
  await p.click('[data-contact-form] [type="submit"]');
  ok('contact: invalid email flagged', (await p.locator('.field__error').count()) === 1 && (await p.getAttribute('[name="email"]', 'aria-invalid')) === 'true');
  await p.fill('[name="email"]', 'test@example.com'); await p.click('[data-contact-form] [type="submit"]');
  ok('contact: consent required', /consent/.test(await p.textContent('[data-form-status]')));
  await p.check('[name="consent"]'); await p.click('[data-contact-form] [type="submit"]');
  ok('contact: unconnected form says so honestly', /not connected/.test(await p.textContent('[data-form-status]')), await p.textContent('[data-form-status]'));
  await p.close();
}
await desk.close();
// ---------- mobile ----------
{
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await newPage(mob, '/services/');
  ok('mobile: desktop nav hidden, toggle visible', (await p.isVisible('[data-menu-toggle]')) && !(await p.isVisible('.nav, [data-menu]')));
  await p.tap('[data-menu-toggle]'); await p.waitForTimeout(500);
  const mm = await p.evaluate(() => { const m = document.querySelector('[data-mobile-menu]'); const r = m.getBoundingClientRect(); return { vis: getComputedStyle(m).visibility !== 'hidden' && r.height > 300, links: m.querySelectorAll('a').length, exp: document.querySelector('[data-menu-toggle]').getAttribute('aria-expanded'), lock: getComputedStyle(document.documentElement).overflow + '/' + getComputedStyle(document.body).overflow }; });
  ok('mobile: menu opens with links, aria-expanded, scroll lock', mm.vis && mm.links >= 12 && mm.exp === 'true' && /hidden/.test(mm.lock), JSON.stringify(mm));
  await p.screenshot({ path: SHOTDIR + '/mobile-menu.png' });
  await p.locator('[data-mobile-menu] a', { hasText: 'Approach' }).first().tap(); await p.waitForURL(/approach/, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  ok('mobile: menu link navigates', /\/approach\/$/.test(p.url()), p.url());
  ok('mobile: process is not pinned on approach/home mobile', await p.evaluate(() => !document.querySelector('.is-pinned')));
  await p.goto(B + '/', { waitUntil: 'load' }); await p.waitForTimeout(300);
  ok('mobile: home process section not pinned (stacked)', await p.evaluate(() => !document.querySelector('[data-pin]').classList.contains('is-pinned')));
  await p.tap('[data-search-open]:visible'); await p.waitForTimeout(400);
  ok('mobile: search opens and fits viewport', await p.evaluate(() => { const d = document.querySelector('[data-search]'); const r = d.getBoundingClientRect(); return d.open && r.left >= 0 && r.right <= innerWidth + 1; }));
  await p.screenshot({ path: SHOTDIR + '/mobile-search.png' });
  await mob.close();
}
// ---------- reduced motion ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const p = await newPage(ctx, '/');
  const r = await p.evaluate(() => ({ hidden: [...document.querySelectorAll('[data-reveal],[data-stagger]>*,[data-split] *,[data-scrub] *')].filter((e) => parseFloat(getComputedStyle(e).opacity) < 0.3).length, pinned: !!document.querySelector('.is-pinned'), counts: [...document.querySelectorAll('[data-count]')].map((e) => e.textContent.trim()).join(',') }));
  ok('reduced motion: everything visible without scrolling, no pinning', r.hidden === 0 && !r.pinned, JSON.stringify(r));
  await ctx.close();
}
// ---------- no JS ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
  for (const path of ['/', '/services/direct-taxation/', '/compliance-calendar/', '/insights/', '/contact/']) {
    const p = await ctx.newPage(); await p.goto(B + path, { waitUntil: 'load' });
    const r = await p.evaluate(() => ({ hidden: [...document.querySelectorAll('main *')].filter((e) => e.offsetParent && parseFloat(getComputedStyle(e).opacity) < 0.3 && !e.closest('[aria-hidden="true"]')).length, h1: !!document.querySelector('h1') && document.querySelector('h1').getBoundingClientRect().height > 20, links: document.querySelectorAll('header a[href]').length }));
    ok(`no-JS: ${path} content visible and navigable`, r.hidden === 0 && r.h1 && r.links > 5, JSON.stringify(r));
    if (path === '/') await p.screenshot({ path: SHOTDIR + '/nojs-home.png' });
    await p.close();
  }
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fails.length} failed`);
if (errs.length) console.log('PAGE ERRORS:\n' + [...new Set(errs)].join('\n'));
if (fails.length) { console.log('FAILED:\n' + fails.join('\n')); process.exit(1); }
