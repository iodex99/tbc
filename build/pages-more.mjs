// Page renderers: calendar, tracker, insights, tools, FAQ, glossary, careers, contact, legal, sitemap, 404.
import { esc, icon, eyebrow, btn, linkArrow, sectionHead, pageHero, postCard, postRow, smear, faqList, ctaBand, faqSchema, fmtDate, RESOURCES, photo, PHOTOS } from './lib/templates.mjs';
import { services, countWord } from '../content/services.mjs';
import * as F from '../content/firm.mjs';
import * as CAL from '../content/calendar.mjs';
import { glossary } from '../content/glossary.mjs';
import { faqGroups } from '../content/faq.mjs';
import { calData, timelineBlock, statsBlock } from './pages-main.mjs';
import { slugify } from './lib/markdown.mjs';

const catLabel = Object.fromEntries(CAL.categories.map((c) => [c.id, c.label]));
const ord = (d) => (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');

/* ---------- compliance calendar ---------- */
export function calendar({ cfg, posts }) {
  const rel = ['itr-due-dates-31-august-deadline', 'advance-tax-instalments-15-45-75-100', 'gstr-9-9c-year-end-reconciliation-checklist'].map((s) => posts.find((p) => p.slug === s)).filter(Boolean);
  const body = `
${pageHero({ eyebrow: 'Compliance calendar', title: 'Your statutory year at a <em>glance</em>', lede: 'Income tax, TDS, GST, MCA and payroll due dates for a regular filer, from April to March. Filter by category, see what is due next, or add the dates to your own calendar.', crumbs: [{ label: 'Compliance calendar' }], image: 'page-calendar' })}

<section class="section section--flush-top">
  <div class="wrap">
    <div class="cal-top">
      <div class="cal-next sheet sheet--dark" data-theme="dark" data-reveal>
        <p class="eyebrow"><span class="pulse" aria-hidden="true"></span>Coming up next</p>
        <ol class="next-list next-list--lg" data-next-list="6">
          ${CAL.monthly.map((m) => `<li><span class="next-list__date">${m.day}${ord(m.day)} of every month</span><span class="next-list__label">${m.label}</span></li>`).join('')}
        </ol>
      </div>
      <div class="cal-side" data-reveal>
        <div class="card">
          <h2 class="h4">Every month</h2>
          <ul class="monthly monthly--stack">
            ${CAL.monthly.map((m) => `<li data-cat="${m.cat}"><b>${m.day}<sup>${ord(m.day)}</sup></b><span><strong>${m.label}</strong><small>${m.note}</small></span></li>`).join('')}
          </ul>
        </div>
        <a class="btn btn--primary btn--block" href="/compliance-calendar.ics" download>${icon('download')}<span>Add to my calendar (.ics)</span></a>
      </div>
    </div>

    <div class="cal-filters" role="group" aria-label="Filter by category" data-reveal>
      <button class="chip chip--btn is-active" type="button" data-cal-filter="all" aria-pressed="true">All</button>
      ${CAL.categories.filter((c) => c.id !== 'oth').map((c) => `<button class="chip chip--btn" type="button" data-cal-filter="${c.id}" aria-pressed="false"><i class="cat cat--${c.id}" aria-hidden="true"></i>${c.label}</button>`).join('')}
    </div>

    <ol class="months" data-months data-stagger>
      ${CAL.months.map((m) => `<li class="month card" data-month="${m.month}" data-reveal>
        <h2 class="month__name"><abbr title="${m.name}">${m.short}</abbr><span class="month__now" hidden>This month</span></h2>
        <ul class="month__items">
          ${m.items.map((it) => `<li data-cat="${it.cat}" data-day="${it.day}"><b>${it.day}</b><span>${esc(it.label)}${it.isNew ? ` <em class="tag-new">${it.isNew}</em>` : ''}</span><i class="cat cat--${it.cat}" title="${catLabel[it.cat]}" aria-hidden="true"></i></li>`).join('')}
        </ul>
      </li>`).join('')}
    </ol>
    <p class="fine cal-foot">${CAL.footnote}</p>
  </div>
</section>

<section class="section sheet sheet--paper">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Read alongside', title: 'The dates, <em>explained</em>' })}
    <div class="grid cols-3" data-stagger>${rel.map(postCard).join('')}</div>
  </div>
</section>

${ctaBand({ title: 'Want one dated calendar for all your <em>entities?</em>', text: 'Every client receives a shared compliance calendar with advance reminders. Tell us what you file today.' })}
${calData()}`;

  const md = `# Compliance calendar: your statutory year at a glance

Indicative due dates for regular filers in India under current law, in financial-year order (April to March). An iCalendar file is available at [/compliance-calendar.ics](/compliance-calendar.ics).

## Every month

| Date | Filing | Category |
| --- | --- | --- |
${CAL.monthly.map((m) => `| ${m.day}${ord(m.day)} | ${m.label} — ${m.note} | ${catLabel[m.cat]} |`).join('\n')}

## Month by month

| Month | Date | Filing | Category |
| --- | --- | --- | --- |
${CAL.months.flatMap((m) => m.items.map((it) => `| ${m.name} | ${it.day} | ${it.label}${it.isNew ? ` (${it.isNew})` : ''} | ${catLabel[it.cat]} |`)).join('\n')}

${CAL.footnote}

Related: [ITR due dates](/insights/itr-due-dates-31-august-deadline/) · [Advance tax](/insights/advance-tax-instalments-15-45-75-100/) · [GSTR-9 and 9C](/insights/gstr-9-9c-year-end-reconciliation-checklist/)
`;

  return {
    id: 'calendar', path: '/compliance-calendar/', title: 'Compliance Calendar India 2026–27', ogTitle: 'Compliance calendar: tax, GST, TDS and ROC due dates',
    description: 'Month-by-month statutory due dates in India: income-tax returns, advance tax, TDS, GSTR-1, GSTR-3B, GSTR-9, MCA filings, PF and ESI. Filter, download and plan.',
    crumbs: [{ label: 'Compliance calendar' }], body, md, og: 'calendar', scripts: ['calendar'],
    schema: [{ '@type': 'Dataset', name: 'Indian statutory compliance calendar', description: 'Indicative income-tax, TDS, GST, MCA and payroll due dates for regular filers in India, by month.', url: `${cfg.siteUrl}/compliance-calendar/`, creator: { '@id': `${cfg.siteUrl}/#organization` }, license: `${cfg.siteUrl}/disclaimer/`, distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/calendar', contentUrl: `${cfg.siteUrl}/compliance-calendar.ics` }] }]
  };
}

export function calendarIcs(cfg) {
  const pad = (n) => String(n).padStart(2, '0');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Bassein Consultancy//Compliance Calendar//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Statutory due dates (India)', 'X-WR-CALDESC:Indicative due dates for regular filers under current law. Dates can be extended by notification.'];
  const ev = (uid, y, m, d, summary, rrule, desc) => {
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    lines.push('BEGIN:VEVENT', `UID:${uid}@${new URL(cfg.siteUrl).hostname}`, 'DTSTAMP:20261211T000000Z', `DTSTART;VALUE=DATE:${y}${pad(m)}${pad(d)}`, `DTEND;VALUE=DATE:${next.getUTCFullYear()}${pad(next.getUTCMonth() + 1)}${pad(next.getUTCDate())}`, `RRULE:${rrule}`, `SUMMARY:${summary.replace(/[,;]/g, (c) => '\\' + c)}`, `DESCRIPTION:${desc.replace(/[,;]/g, (c) => '\\' + c)}`, `URL:${cfg.siteUrl}/compliance-calendar/`, 'TRANSP:TRANSPARENT', 'END:VEVENT');
  };
  const note = 'Indicative due date for regular filers under current law. Dates can be extended by notification. Source: The Bassein Consultancy compliance calendar.';
  CAL.monthly.forEach((m) => ev(`monthly-${m.day}-${slugify(m.label)}`, 2027, 1, m.day, `${m.label} due`, `FREQ=MONTHLY;BYMONTHDAY=${m.day}`, `${m.note} ${note}`));
  CAL.months.forEach((mo) => mo.items.forEach((it) => ev(`annual-${mo.month}-${it.day}-${slugify(it.label)}`, 2027, mo.month, it.day, it.label.replace(/\*/g, '').replace(/ — /g, ': '), `FREQ=YEARLY;BYMONTH=${mo.month};BYMONTHDAY=${it.day}`, note)));
  lines.push('END:VCALENDAR');
  return lines.join('\r\n') + '\r\n';
}

/* ---------- regulatory tracker ---------- */
const trackerActions = {
  'GST 2.0': ['Review HSN and SAC rate masters against current notifications', 'Update price lists and check tax clauses in long-term contracts', 'Quantify credit accumulated where output rates fell'],
  'Labour Codes': ['Run the 50% wages test across every salary grade', 'Re-value gratuity and leave provisions on the new wage base', 'Update appointment letters, HR policies and payroll software'],
  'DPDP Rules': ['Build an inventory of personal data held by finance and HR', 'Draft privacy notices for employees, candidates and vendors', 'Add data-protection clauses to processor contracts'],
  'Income-tax Act, 2025': ['Re-map section references in templates, contracts and checklists', 'Update TDS masters and accounting software', 'Track open proceedings under the 1961 Act separately'],
  'New ITR due date': ['Close books by April and reconcile AIS and Form 26AS in June', 'File business returns in July; keep August as a buffer', 'Plan cash for the 15 June advance-tax instalment'],
  'DPDP in full force': ['Set retention periods and run the first deletion cycle', 'Test the breach-response process', 'Confirm security safeguards with every vendor that holds your data']
};

export function tracker({ cfg, posts }) {
  const body = `
${pageHero({ eyebrow: 'Regulatory tracker', title: 'India’s compliance rulebook has been <em>rewritten</em> since 2025', lede: 'GST 2.0, four Labour Codes, data-protection rules, a new Income-tax Act and a new filing calendar, all within twenty months. Here is each change, with what to do about it.', crumbs: [{ label: 'Regulatory tracker' }], image: 'page-tracker' })}

<section class="section">
  <div class="wrap narrow-wide">
    <ol class="track" data-vsteps>
      ${F.timeline.map((t) => {
        const post = posts.find((p) => p.slug === t.post);
        return `<li class="track__item${t.upcoming ? ' is-upcoming' : ''}" id="${slugify(t.title)}" data-reveal>
          <div class="track__when"><time datetime="${t.iso}">${t.date}</time>${t.upcoming ? '<span class="tag-new">Upcoming</span>' : ''}</div>
          <div class="track__body card">
            <h2 class="h3">${t.title}</h2>
            <p class="lede">${t.text}</p>
            <p class="card__kicker">What to do</p>
            <ul class="ticks">${trackerActions[t.title].map((a) => `<li>${a}</li>`).join('')}</ul>
            ${post ? `<p>${linkArrow(`Read: ${esc(post.title)}`, post.path)}</p>` : ''}
          </div>
        </li>`;
      }).join('')}
    </ol>
    <div class="strip strip--dark" data-reveal>
      <p class="strip__label">What it means for you</p>
      <p class="strip__text">${F.timelineMeaning}</p>
    </div>
  </div>
</section>

<section class="section section--flush-top">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Scale', title: 'Compliance now runs at <em>national</em> scale' })}
    ${statsBlock()}
    <div class="strip strip--dark strip--why" data-reveal>
      <p class="strip__title">Why it matters</p>
      <p class="strip__text">${F.statsWhy}</p>
      <p class="strip__punch"><span class="tri" aria-hidden="true"></span>${F.statsPunch}</p>
    </div>
  </div>
</section>

<section class="section section--flush-top">
  <div class="wrap narrow-wide">
    <details class="sources">
      <summary>Sources and notes</summary>
      <dl>${F.sources.map((s) => `<div><dt>${s.topic}</dt><dd>${s.text}</dd></div>`).join('')}</dl>
      <p class="fine">${F.sourcesNote}</p>
    </details>
  </div>
</section>

${ctaBand({ title: 'We turn each change into a dated action list for your <em>business.</em>' })}`;
  return {
    id: 'tracker', path: '/regulatory-tracker/', title: 'India Compliance Changes 2025–2027',
    description: 'A dated tracker of India’s major compliance changes: GST 2.0, the four Labour Codes, DPDP rules, the Income-tax Act, 2025 and the new 31 August ITR due date.',
    crumbs: [{ label: 'Regulatory tracker' }], body, og: 'tracker'
  };
}

/* ---------- insights ---------- */
export function insightsIndex({ cfg, posts }) {
  const cats = [...new Set(posts.map((p) => p.category))];
  const body = `
${pageHero({ eyebrow: 'Insights', title: 'Plain-language guides to what <em>changed</em>, and what to do', lede: 'Working notes on income tax, GST, payroll, company law and cross-border rules, written for owners and finance teams.', crumbs: [{ label: 'Insights' }], image: 'page-insights' })}

<section class="section section--flush-top">
  <div class="wrap">
    <h2 class="sr-only">All articles</h2>
    <div class="filterbar" data-reveal>
      <div class="filterbar__chips" role="group" aria-label="Filter by topic">
        <button class="chip chip--btn is-active" type="button" data-post-filter="all" aria-pressed="true">All</button>
        ${cats.map((c) => `<button class="chip chip--btn" type="button" data-post-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}
      </div>
      <label class="filterbar__search">${icon('search')}<span class="sr-only">Filter articles</span><input type="search" placeholder="Filter articles" data-post-search></label>
    </div>
    <div class="posts posts--rows" data-posts>
      ${posts.map(postRow).join('')}
    </div>
    <p class="empty" data-posts-empty hidden>No articles match. Try a different word, or <button type="button" class="linklike" data-posts-reset>clear the filter</button>.</p>
    <p class="fine feed-note">${icon('rss')}<span>Subscribe by <a href="/feed.xml">RSS</a> or <a href="/feed.json">JSON Feed</a>.</span></p>
  </div>
</section>

${ctaBand()}`;
  return {
    id: 'insights', path: '/insights/', title: 'Insights: Tax, GST & Compliance Guides',
    description: 'Plain-language guides from The Bassein Consultancy on the Income-tax Act, 2025, GST 2.0, Labour Codes, DPDP, NRI taxation, start-up compliance and more.',
    crumbs: [{ label: 'Insights' }], body, schemaType: 'CollectionPage', og: 'insights', scripts: ['insights'],
    schema: [{ '@type': 'Blog', '@id': `${cfg.siteUrl}/insights/#blog`, name: `${cfg.name} — Insights`, url: `${cfg.siteUrl}/insights/`, publisher: { '@id': `${cfg.siteUrl}/#organization` }, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: cfg.siteUrl + p.path, datePublished: p.date })) }]
  };
}

export function postPage(p, { cfg, posts }) {
  const svc = services.find((s) => s.slug === p.service);
  const related = posts.filter((x) => x.slug !== p.slug).map((x) => ({ x, score: x.tags.filter((t) => p.tags.includes(t)).length + (x.category === p.category ? 1 : 0) })).sort((a, b) => b.score - a.score).slice(0, 3).map((r) => r.x);
  const body = `
<article class="post">
  <header class="page-hero sheet sheet--dark post__hero" data-theme="dark">
    <div class="aurora" aria-hidden="true"><canvas data-gl="silk"></canvas></div>
    <div class="wrap narrow-wide">
      <nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/insights/">Insights</a></li><li aria-current="page">${esc(p.category)}</li></ol></nav>
      <p class="post__meta"><span class="chip chip--sm">${esc(p.category)}</span><time datetime="${p.date}">${fmtDate(p.date)}</time><span>${p.readingTime} min read</span></p>
      <h1 class="h1 post__title" data-split>${esc(p.title)}</h1>
      <p class="lede" data-reveal>${esc(p.description)}</p>
      <p class="post__by" data-reveal>By <a href="/about/">The Bassein Consultancy</a>, Chartered Accountants</p>
    </div>
  </header>
  <div class="post__body">
  ${PHOTOS[p.slug] ? `<!--md:skip--><div class="wrap narrow-wide"><figure class="post__cover">${photo(p.slug, { sizes: '(max-width: 1180px) 100vw, 1100px', eager: true, wipe: true, parallax: true })}</figure></div><!--/md:skip-->` : ''}
  <div class="wrap narrow-wide post__grid">
    <!--md:skip-->
    <aside class="toc" aria-label="On this page">
      <p class="eyebrow">On this page</p>
      <ol data-toc>${p.toc.map((t) => `<li><a href="#${t.id}">${t.text}</a></li>`).join('')}</ol>
      <button class="btn btn--ghost btn--sm" type="button" data-copy-link>${icon('link')}<span>Copy link</span></button>
    </aside>
    <!--/md:skip-->
    <div class="prose" data-prose>
      ${p.html}
      <aside class="callout callout--disclaimer">
        <p class="callout__label">Please note</p>
        <p>This article is general information as of ${fmtDate(p.updated)}, not professional advice. Tax and regulatory positions depend on facts and change by notification. Verify against the latest law before acting, or <a href="/contact/">speak to us</a>.</p>
      </aside>
    </div>
  </div>
  </div>
</article>

${svc ? `<section class="section section--flush-top">
  <div class="wrap narrow-wide">
    <a class="related-svc sheet sheet--dark spot" data-theme="dark" href="/services/${svc.slug}/" data-reveal>
      <span class="related-svc__icon">${icon(svc.icon)}</span>
      <span class="related-svc__body"><span class="eyebrow">Related practice area</span><strong>${esc(svc.title)}</strong><span>${esc(svc.short)}</span></span>
      <span class="related-svc__go">${icon('arrow-up-right')}</span>
    </a>
  </div>
</section>` : ''}

<section class="section section--flush-top">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Keep reading', title: 'Related <em>insights</em>' })}
      <p class="split-head__aside" data-reveal>${linkArrow('All insights', '/insights/')}</p>
    </div>
    <div class="grid cols-3" data-stagger>${related.map(postCard).join('')}</div>
  </div>
</section>

${ctaBand()}`;

  const md = `# ${p.title}

> ${p.description}

Published ${fmtDate(p.date)} · ${p.readingTime} min read · Category: ${p.category} · By The Bassein Consultancy, Chartered Accountants

${p.body.trim()}

---

*This article is general information as of ${fmtDate(p.updated)}, not professional advice. Tax and regulatory positions depend on facts and change by notification. Verify against the latest law before acting.*
`;

  return {
    id: 'post', path: p.path, title: p.title, seoTitle: p.seoTitle, description: p.description, body, md,
    crumbs: [{ label: 'Insights', href: '/insights/' }, { label: p.title }],
    ogType: 'article', og: `post-${p.slug}`, date: p.date, updated: p.updated, category: p.category, scripts: ['insights'],
    schema: [{
      '@type': 'BlogPosting', '@id': `${cfg.siteUrl}${p.path}#article`, headline: p.title, description: p.description,
      datePublished: `${p.date}T09:00:00+05:30`, dateModified: `${p.updated}T09:00:00+05:30`,
      author: { '@id': `${cfg.siteUrl}/#organization` }, publisher: { '@id': `${cfg.siteUrl}/#organization` },
      mainEntityOfPage: { '@id': `${cfg.siteUrl}${p.path}#webpage` }, image: `${cfg.siteUrl}/assets/img/og/post-${p.slug}.jpg`,
      articleSection: p.category, keywords: p.tags.join(', '), wordCount: p.words, inLanguage: cfg.language,
      isAccessibleForFree: true
    }]
  };
}

/* ---------- tools ---------- */
export function toolsIndex() {
  const tools = [
    { href: '/tools/gst-calculator/', icon: 'calculator', title: 'GST calculator', text: 'Add GST to a net amount or extract it from a gross amount, at 5%, 18%, 40% or a custom rate, with the CGST / SGST / IGST split.' },
    { href: '/tools/advance-tax-calculator/', icon: 'chart', title: 'Advance-tax calculator', text: 'Turn an estimated annual tax liability into the four cumulative instalments due on 15 June, 15 September, 15 December and 15 March.' },
    { href: '/compliance-calendar/', icon: 'calendar', title: 'Compliance calendar', text: 'Every statutory due date for a regular filer, month by month, with category filters and a calendar download.' }
  ];
  const body = `
${pageHero({ eyebrow: 'Tools', title: 'Small tools for <em>everyday</em> numbers', lede: 'Free, private calculators that run entirely in your browser. Nothing you type is sent anywhere.', crumbs: [{ label: 'Tools' }], image: 'page-tools' })}
<section class="section section--flush-top">
  <div class="wrap">
    <div class="grid cols-3" data-stagger>
      ${tools.map((t) => `<a class="card card--link card--tool spot" href="${t.href}" data-reveal>
        ${icon(t.icon, 'card__icon card__icon--lg')}
        <span class="card__title">${t.title}</span>
        <span class="card__text">${t.text}</span>
        <span class="card__go" aria-hidden="true">${icon('arrow-right')}</span>
      </a>`).join('')}
    </div>
    <div class="grid cols-2 more-res" data-stagger>
      <a class="card card--link spot" href="/glossary/" data-reveal>${icon('book', 'card__icon')}<span class="card__title">Glossary</span><span class="card__text">Forty-odd compliance terms, from AIS to Virtual CFO, in plain words.</span><span class="card__go" aria-hidden="true">${icon('arrow-right')}</span></a>
      <a class="card card--link spot" href="/regulatory-tracker/" data-reveal>${icon('flag', 'card__icon')}<span class="card__title">Regulatory tracker</span><span class="card__text">The six dates that rewrote India’s compliance rulebook, with what to do about each.</span><span class="card__go" aria-hidden="true">${icon('arrow-right')}</span></a>
    </div>
  </div>
</section>
${ctaBand()}`;
  return { id: 'tools', path: '/tools/', title: 'Free GST & Advance-tax Calculators', description: 'Free browser-based tools from The Bassein Consultancy: a GST calculator for 5%, 18% and 40% rates, an advance-tax instalment calculator and a compliance calendar.', crumbs: [{ label: 'Tools' }], body, og: 'tools', schemaType: 'CollectionPage' };
}

const toolSchema = (cfg, path, name, description) => ({ '@type': 'WebApplication', name, description, url: cfg.siteUrl + path, applicationCategory: 'FinanceApplication', operatingSystem: 'Any', browserRequirements: 'Requires JavaScript', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' }, provider: { '@id': `${cfg.siteUrl}/#organization` } });

export function gstCalculator({ cfg }) {
  const body = `
${pageHero({ eyebrow: 'Tool', title: 'GST <em>calculator</em>', lede: 'Add GST to a net amount, or work backwards from a GST-inclusive amount. Rates reflect the GST 2.0 structure in force from 22 September 2025.', crumbs: [{ label: 'Tools', href: '/tools/' }, { label: 'GST calculator' }] })}
<section class="section section--flush-top">
  <div class="wrap tool">
    <form class="tool__form card" data-gst novalidate>
      <fieldset class="seg">
        <legend>Calculation</legend>
        <label><input type="radio" name="mode" value="add" checked><span>Add GST to amount</span></label>
        <label><input type="radio" name="mode" value="remove"><span>Extract GST from amount</span></label>
      </fieldset>
      <div class="field">
        <label for="gst-amount">Amount (₹)</label>
        <input id="gst-amount" name="amount" type="text" inputmode="decimal" autocomplete="off" value="10,000" aria-describedby="gst-amount-help">
        <p class="help" id="gst-amount-help">The taxable value, or the invoice total if you are extracting GST.</p>
      </div>
      <fieldset class="seg seg--rates">
        <legend>GST rate</legend>
        <label><input type="radio" name="rate" value="5"><span>5%</span></label>
        <label><input type="radio" name="rate" value="18" checked><span>18%</span></label>
        <label><input type="radio" name="rate" value="40"><span>40%</span></label>
        <label><input type="radio" name="rate" value="custom"><span>Custom</span></label>
      </fieldset>
      <div class="field" data-custom-rate hidden>
        <label for="gst-custom">Custom rate (%)</label>
        <input id="gst-custom" name="custom" type="text" inputmode="decimal" autocomplete="off" value="3">
      </div>
      <fieldset class="seg">
        <legend>Supply</legend>
        <label><input type="radio" name="supply" value="intra" checked><span>Within the state</span></label>
        <label><input type="radio" name="supply" value="inter"><span>Inter-state</span></label>
      </fieldset>
    </form>
    <div class="tool__out sheet sheet--dark" data-theme="dark" aria-live="polite">
      <p class="eyebrow">Result</p>
      <dl class="result" data-gst-out>
        <div><dt>Taxable value</dt><dd data-o="net">₹10,000.00</dd></div>
        <div data-row="cgst"><dt>CGST <span data-o="half">9%</span></dt><dd data-o="cgst">₹900.00</dd></div>
        <div data-row="sgst"><dt>SGST <span data-o="half2">9%</span></dt><dd data-o="sgst">₹900.00</dd></div>
        <div data-row="igst" hidden><dt>IGST <span data-o="full">18%</span></dt><dd data-o="igst">₹1,800.00</dd></div>
        <div class="result__total"><dt>Invoice total</dt><dd data-o="gross">₹11,800.00</dd></div>
      </dl>
      <button class="btn btn--ghost btn--sm" type="button" data-copy-result>${icon('file')}<span>Copy result</span></button>
    </div>
  </div>
</section>
<section class="section section--flush-top">
  <div class="wrap narrow prose">
    <h2>How the calculation works</h2>
    <ul>
      <li><strong>Adding GST:</strong> tax = amount × rate ÷ 100, and the invoice total is the amount plus tax.</li>
      <li><strong>Extracting GST:</strong> taxable value = amount × 100 ÷ (100 + rate), and tax is the difference.</li>
      <li><strong>Within the state,</strong> the tax is split equally between CGST and SGST. <strong>Inter-state</strong> supplies carry IGST at the full rate.</li>
    </ul>
    <p>The main slabs after GST 2.0 are 5% and 18%, with 40% for select goods. Some goods and services carry special rates, such as 3% on gold, or are exempt; use the custom rate for those. The rate that applies to a supply depends on its HSN or SAC classification. See <a href="/insights/gst-2-0-rate-changes-what-to-recheck/">GST 2.0: what businesses should re-check</a> and our <a href="/services/gst-indirect-taxes/">GST practice</a>.</p>
    <p class="fine">This tool is for quick arithmetic. It does not determine the rate applicable to your product or service and is not professional advice.</p>
  </div>
</section>
${ctaBand()}`;
  const path = '/tools/gst-calculator/';
  return { id: 'tool-gst', path, title: 'GST Calculator (5%, 18%, 40% Rates)', description: 'Free GST calculator for India. Add or extract GST at 5%, 18%, 40% or a custom rate, with the CGST, SGST and IGST split. Updated for GST 2.0.', crumbs: [{ label: 'Tools', href: '/tools/' }, { label: 'GST calculator' }], body, og: 'tool-gst', scripts: ['tools'], schema: [toolSchema(cfg, path, 'GST calculator', 'Add or extract GST at 5%, 18%, 40% or a custom rate, with the CGST, SGST and IGST split.')] };
}

export function advanceTaxCalculator({ cfg }) {
  const body = `
${pageHero({ eyebrow: 'Tool', title: 'Advance-tax <em>calculator</em>', lede: 'Enter your estimated tax for the year and the TDS you expect. The calculator shows the four cumulative instalments and what to pay on each date.', crumbs: [{ label: 'Tools', href: '/tools/' }, { label: 'Advance-tax calculator' }] })}
<section class="section section--flush-top">
  <div class="wrap tool">
    <form class="tool__form card" data-advtax novalidate>
      <div class="field">
        <label for="at-tax">Estimated tax for the year (₹)</label>
        <input id="at-tax" name="tax" type="text" inputmode="decimal" autocomplete="off" value="4,00,000" aria-describedby="at-tax-help">
        <p class="help" id="at-tax-help">Total income tax including surcharge and cess, before TDS.</p>
      </div>
      <div class="field">
        <label for="at-tds">Expected TDS / TCS (₹)</label>
        <input id="at-tds" name="tds" type="text" inputmode="decimal" autocomplete="off" value="1,00,000">
      </div>
      <label class="check"><input type="checkbox" name="presumptive"><span>I use the presumptive taxation scheme</span></label>
      <p class="help">Under the presumptive scheme, the whole of the advance tax is due in one instalment by 15 March.</p>
    </form>
    <div class="tool__out sheet sheet--dark" data-theme="dark" aria-live="polite">
      <p class="eyebrow">Your instalments</p>
      <p class="result__headline" data-at-headline>Advance tax payable: <strong>₹3,00,000</strong></p>
      <div class="table-wrap table-wrap--dark" tabindex="0" role="region" aria-label="Instalment schedule">
        <table data-at-table>
          <thead><tr><th scope="col">Due date</th><th scope="col">Cumulative</th><th scope="col">Pay now</th></tr></thead>
          <tbody>
            <tr><td>15 June</td><td>₹45,000 <small>15%</small></td><td>₹45,000</td></tr>
            <tr><td>15 September</td><td>₹1,35,000 <small>45%</small></td><td>₹90,000</td></tr>
            <tr><td>15 December</td><td>₹2,25,000 <small>75%</small></td><td>₹90,000</td></tr>
            <tr><td>15 March</td><td>₹3,00,000 <small>100%</small></td><td>₹75,000</td></tr>
          </tbody>
        </table>
      </div>
      <p class="fine" data-at-note></p>
    </div>
  </div>
</section>
<section class="section section--flush-top">
  <div class="wrap narrow prose">
    <h2>How advance tax works</h2>
    <ul>
      <li>Advance tax applies when the estimated tax for the year, after TDS and TCS, is <strong>₹10,000 or more</strong>.</li>
      <li>It is paid in four instalments: <strong>15%</strong> by 15 June, <strong>45%</strong> by 15 September, <strong>75%</strong> by 15 December and <strong>100%</strong> by 15 March. The percentages are cumulative.</li>
      <li>Taxpayers using the presumptive taxation scheme pay the whole amount by 15 March.</li>
      <li>A resident senior citizen with no business or professional income is not required to pay advance tax.</li>
      <li>Short or late payment attracts interest at 1% per month.</li>
    </ul>
    <p>Re-estimate before each due date using actual results. For the detail and a worked example, read <a href="/insights/advance-tax-instalments-15-45-75-100/">Advance tax in four instalments</a>, or see the <a href="/compliance-calendar/">compliance calendar</a>.</p>
    <p class="fine">This tool schedules a tax figure you provide. It does not compute your tax liability and is not professional advice.</p>
  </div>
</section>
${ctaBand()}`;
  const path = '/tools/advance-tax-calculator/';
  return { id: 'tool-advtax', path, title: 'Advance-tax Instalment Calculator', description: 'Free advance-tax calculator for India. Convert your estimated annual tax into the 15%, 45%, 75% and 100% instalments due in June, September, December and March.', crumbs: [{ label: 'Tools', href: '/tools/' }, { label: 'Advance-tax calculator' }], body, og: 'tool-advance-tax', scripts: ['tools'], schema: [toolSchema(cfg, path, 'Advance-tax calculator', 'Convert an estimated annual tax liability into the four cumulative advance-tax instalments.')] };
}

/* ---------- FAQ ---------- */
export function faq({ cfg }) {
  const all = faqGroups.flatMap((g) => g.items);
  const body = `
${pageHero({ eyebrow: 'FAQs', title: 'Questions we are asked <em>most</em>', lede: 'About the firm, how an engagement runs, and the compliance changes of 2026 and 2027.', crumbs: [{ label: 'FAQs' }], image: 'page-faq' })}
<section class="section section--flush-top">
  <div class="wrap narrow">
    ${faqGroups.map((g) => `<div class="faq-group">
      <h2 class="h3" data-reveal>${g.title}</h2>
      ${faqList(g.items.map((f) => ({ q: f.q, a: esc(f.a) })))}
    </div>`).join('')}
    <p class="faq-more" data-reveal>Each practice area has its own questions: ${services.map((s) => `<a href="/services/${s.slug}/#faq">${esc(s.title)}</a>`).join(', ')}.</p>
  </div>
</section>
${ctaBand({ title: 'Have a question that is not <em>here?</em>' })}`;
  return { id: 'faq', path: '/faq/', title: 'Frequently Asked Questions', description: 'Answers to common questions about The Bassein Consultancy: services, the partner-led model, engagement steps, fees, remote working and data handling.', crumbs: [{ label: 'FAQs' }], body, og: 'faq', schema: [faqSchema(cfg, { path: '/faq/' }, all)] };
}

/* ---------- glossary ---------- */
export function glossaryPage({ cfg }) {
  const sorted = [...glossary].sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const letters = [...new Set(sorted.map((g) => g.term[0].toUpperCase()))];
  const body = `
${pageHero({ eyebrow: 'Glossary', title: 'Compliance terms, in <em>plain</em> words', lede: `${sorted.length} terms that appear in returns, notices and company filings, each defined in a sentence or two.`, crumbs: [{ label: 'Glossary' }], image: 'page-glossary' })}
<section class="section section--flush-top">
  <div class="wrap narrow-wide">
    <div class="gloss-bar" data-reveal>
      <label class="filterbar__search">${icon('search')}<span class="sr-only">Filter terms</span><input type="search" placeholder="Filter terms" data-gloss-search></label>
      <nav class="az" aria-label="Jump to letter"><ul>${letters.map((l) => `<li><a href="#letter-${l}">${l}</a></li>`).join('')}</ul></nav>
    </div>
    <div class="gloss" data-gloss>
      ${letters.map((l) => `<section class="gloss__group" id="letter-${l}" aria-labelledby="h-letter-${l}">
        <h2 class="gloss__letter" id="h-letter-${l}">${l}</h2>
        <dl>
          ${sorted.filter((g) => g.term[0].toUpperCase() === l).map((g) => `<div class="gloss__item" id="${slugify(g.term)}">
            <dt>${esc(g.term)}${g.full ? ` <span>${esc(g.full)}</span>` : ''}</dt>
            <dd>${esc(g.def)}${g.link ? ` <a href="${g.link}">More</a>` : ''}</dd>
          </div>`).join('')}
        </dl>
      </section>`).join('')}
    </div>
    <p class="empty" data-gloss-empty hidden>No terms match that filter.</p>
  </div>
</section>
${ctaBand()}`;
  return {
    id: 'glossary', path: '/glossary/', title: 'Tax & Compliance Glossary (India)', description: 'Plain-language definitions of Indian tax and compliance terms: AIS, Form 26AS, GSTR-2B, CARO, FC-GPR, DTAA, tax year, UDIN, Virtual CFO and more.', crumbs: [{ label: 'Glossary' }], body, og: 'glossary', scripts: ['insights'],
    schema: [{ '@type': 'DefinedTermSet', '@id': `${cfg.siteUrl}/glossary/#terms`, name: 'Glossary of Indian tax and compliance terms', url: `${cfg.siteUrl}/glossary/`, hasDefinedTerm: sorted.map((g) => ({ '@type': 'DefinedTerm', name: g.term, ...(g.full ? { alternateName: g.full } : {}), description: g.def, url: `${cfg.siteUrl}/glossary/#${slugify(g.term)}`, inDefinedTermSet: { '@id': `${cfg.siteUrl}/glossary/#terms` } })) }]
  };
}

/* ---------- careers ---------- */
export function careers() {
  const body = `
${pageHero({ eyebrow: 'Careers', title: 'Work where every file gets a second <em>review</em>', lede: `We are a partner-led practice across ${countWord(services.length)} areas of tax, compliance and advisory. People who join us work close to partners and close to clients.`, crumbs: [{ label: 'Careers' }], image: 'page-careers' })}
<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Who we look for', title: 'Three ways to <em>join</em>' })}
    <div class="grid cols-3" data-stagger>
      <article class="card spot" data-reveal>${icon('seal', 'card__icon card__icon--lg')}<h3 class="card__title">Chartered Accountants</h3><p class="card__text">Qualified professionals who want to own engagements across direct tax, GST, corporate compliance or advisory, with a partner in the review.</p></article>
      <article class="card spot" data-reveal>${icon('book', 'card__icon card__icon--lg')}<h3 class="card__title">Articleship and semi-qualified</h3><p class="card__text">Article assistants and semi-qualified professionals who want broad exposure: return filing, GST reconciliations, book-keeping and MCA work.</p></article>
      <article class="card spot" data-reveal>${icon('users', 'card__icon card__icon--lg')}<h3 class="card__title">Accounts, payroll and support</h3><p class="card__text">Accountants and payroll executives who are comfortable on Tally Prime, Zoho Books or QuickBooks and who care about closing on time.</p></article>
    </div>
  </div>
</section>
<section class="section sheet sheet--paper">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'How we work', title: 'The principles are the <em>job description</em>' })}
    <div class="grid cols-3" data-stagger>
      ${F.principles.map((p) => `<article class="card card--plain" data-reveal><span class="card__top"><span class="card__num">${p.num}</span>${icon(p.icon, 'card__icon')}</span><h3 class="card__title">${p.title}</h3><p class="card__text">${p.text}</p></article>`).join('')}
    </div>
  </div>
</section>
<section class="section">
  <div class="wrap narrow prose" data-reveal>
    <h2>How to apply</h2>
    <p>We do not list individual openings on this page. If the work described here interests you, write to us through the <a href="/contact/">contact page</a> with a short note on your background, the practice area you are interested in and when you could start. Articleship applicants should mention their CA Intermediate status.</p>
  </div>
</section>
${ctaBand({ title: 'Interested in working with <em>us?</em>', label: 'Write to us', text: 'Tell us about your background and the practice area you are interested in.' })}`;
  return { id: 'careers', path: '/careers/', title: 'Careers & Articleship', description: 'Careers at The Bassein Consultancy for Chartered Accountants, article assistants, semi-qualified professionals and accounts and payroll staff.', crumbs: [{ label: 'Careers' }], body, og: 'careers' };
}

/* ---------- contact ---------- */
export function contact({ cfg }) {
  const f = cfg.firm;
  const addr = [f.address.street, f.address.locality, f.address.region, f.address.postalCode].filter(Boolean).join(', ');
  const cards = [
    f.phone && `<a class="card card--link contact-card spot" href="tel:${esc(String(f.phone).replace(/[^+\d]/g, ''))}">${icon('phone', 'card__icon card__icon--lg')}<span class="card__kicker">Phone</span><span class="card__title">${esc(f.phone)}</span></a>`,
    f.email && `<a class="card card--link contact-card spot" href="mailto:${esc(f.email)}">${icon('mail', 'card__icon card__icon--lg')}<span class="card__kicker">Email</span><span class="card__title">${esc(f.email)}</span></a>`,
    addr && `<${f.mapUrl ? `a href="${esc(f.mapUrl)}" target="_blank" rel="noopener noreferrer"` : 'div'} class="card ${f.mapUrl ? 'card--link ' : ''}contact-card spot">${icon('pin', 'card__icon card__icon--lg')}<span class="card__kicker">Office</span><span class="card__title card__title--sm">${esc(addr)}</span>${f.hours ? `<span class="card__text">${esc(f.hours)}</span>` : ''}</${f.mapUrl ? 'a' : 'div'}>`
  ].filter(Boolean);
  const connected = Boolean(cfg.formEndpoint || f.email);
  const body = `
${pageHero({ eyebrow: 'Contact', title: 'We would be glad to understand your <em>business</em>', lede: 'Tell us about your entities, your current filings and what is on your mind. Every query is acknowledged within one working day.', crumbs: [{ label: 'Contact' }], image: 'page-contact' })}
<section class="section">
  <div class="wrap contact">
    <div class="contact__side">
      ${cards.length ? `<div class="contact__cards" data-stagger>${cards.join('')}</div>` : `<div class="card notice" data-reveal>${icon('bell', 'card__icon card__icon--lg')}<h2 class="card__title">Contact details</h2><p class="card__text">The office address, phone number and email will be listed here. In the meantime, the enquiry form on this page is the way to reach the firm.</p></div>`}
      <div class="contact__next" data-reveal>
        <p class="eyebrow">What happens next</p>
        <ol class="mini-steps">
          ${F.processSteps.slice(0, 3).map((s) => `<li><b>${s.num}</b><span><strong>${s.title}.</strong> ${s.text}</span></li>`).join('')}
        </ol>
        <p>${linkArrow('See all six steps', '/approach/')}</p>
      </div>
    </div>
    <form class="form card" data-contact-form data-endpoint="${esc(cfg.formEndpoint || '')}" data-email="${esc(f.email || '')}" action="${esc(cfg.formEndpoint || '#')}" method="post" novalidate>
      <h2 class="h3">Send an enquiry</h2>
      <div class="form__row">
        <div class="field"><label for="c-name">Your name <span aria-hidden="true">*</span></label><input id="c-name" name="name" type="text" autocomplete="name" required></div>
        <div class="field"><label for="c-org">Organisation</label><input id="c-org" name="organisation" type="text" autocomplete="organization"></div>
      </div>
      <div class="form__row">
        <div class="field"><label for="c-email">Email <span aria-hidden="true">*</span></label><input id="c-email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="c-phone">Phone</label><input id="c-phone" name="phone" type="tel" autocomplete="tel"></div>
      </div>
      <div class="form__row">
        <div class="field"><label for="c-who">I am</label><select id="c-who" name="profile"><option value="">Select</option><option>A business owner</option><option>A start-up founder</option><option>An NRI</option><option>A trust or NGO</option><option>An individual or family</option><option>A professional</option><option>Other</option></select></div>
        <div class="field"><label for="c-svc">Interested in</label><select id="c-svc" name="service"><option value="">Select</option>${services.map((s) => `<option>${esc(s.title)}</option>`).join('')}<option>Careers</option><option>Not sure yet</option></select></div>
      </div>
      <div class="field"><label for="c-msg">How can we help? <span aria-hidden="true">*</span></label><textarea id="c-msg" name="message" rows="5" required></textarea></div>
      <p class="hp" aria-hidden="true"><label>Leave this field empty <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
      <label class="check"><input type="checkbox" name="consent" required><span>I agree to the firm using these details to respond to my enquiry, as described in the <a href="/privacy/">privacy notice</a>.</span></label>
      <div class="form__foot">
        <button class="btn btn--primary" type="submit" data-magnetic><span>Send enquiry</span>${icon('arrow-right')}</button>
        <p class="form__status" data-form-status role="status" aria-live="polite"></p>
      </div>
      ${connected ? '' : '<p class="fine form__pre">This form is not yet connected to the firm’s inbox. It will be switched on when the contact details are published.</p>'}
    </form>
  </div>
</section>
<section class="section section--flush-top">
  <div class="wrap narrow">
    <p class="fine" data-reveal>Please do not send confidential documents, passwords or identity numbers through this form. This website is provided for information only, in line with the ICAI Code of Ethics, and an enquiry does not create a professional engagement.</p>
  </div>
</section>`;
  return { id: 'contact', path: '/contact/', title: 'Contact the Firm', description: 'Contact The Bassein Consultancy, Chartered Accountants. Tell us about your business and current filings; every query is acknowledged within one working day.', crumbs: [{ label: 'Contact' }], body, og: 'contact', schemaType: 'ContactPage', scripts: ['contact'] };
}

/* ---------- legal ---------- */
const legalPage = (id, path, title, description, eyebrowText, heading, html) => ({
  id, path, title, description, crumbs: [{ label: title }], og: 'default',
  body: `${pageHero({ eyebrow: eyebrowText, title: heading, crumbs: [{ label: title }] })}
<section class="section section--flush-top"><div class="wrap narrow prose">${html}</div></section>`
});

export function privacy({ cfg }) {
  return legalPage('privacy', '/privacy/', 'Privacy Notice', 'How The Bassein Consultancy handles personal information on this website: no tracking cookies, no third-party analytics, and enquiry details used only to respond.', 'Privacy', 'Privacy <em>notice</em>', `
<p class="lede">This notice explains what personal information this website collects and how it is used. It applies to the website only; client engagements are governed by the engagement letter.</p>
<h2>What this website collects</h2>
<ul>
  <li><strong>Enquiries.</strong> If you use the contact form, we receive the details you type: your name, email address, phone number, organisation and message.</li>
  <li><strong>Calculators.</strong> The GST and advance-tax calculators run entirely in your browser. The figures you enter are not sent to us or to anyone else.</li>
  <li><strong>Server logs.</strong> The hosting provider may record standard technical logs, such as IP address, browser type and pages requested, to operate and secure the service.</li>
</ul>
<h2>What it does not do</h2>
<ul>
  <li>It does not set advertising or tracking cookies.</li>
  <li>It does not use third-party analytics or advertising scripts.</li>
  <li>Fonts, styles and scripts are served from this website itself, not from third-party networks.</li>
</ul>
<h2>How enquiry details are used</h2>
<p>Enquiry details are used only to respond to you and, if you engage the firm, to set up the engagement. They are not sold or shared for marketing. They are kept for as long as needed to deal with the enquiry and to meet legal and professional record-keeping requirements.</p>
<h2>Confidentiality</h2>
<p>Chartered Accountants are bound by a professional duty of confidentiality under the ICAI Code of Ethics. Please do not send confidential documents, passwords or identity numbers through the website form.</p>
<h2>Your choices</h2>
<p>You may ask what information the firm holds about you from an enquiry, ask for it to be corrected, or ask for it to be deleted, subject to legal and professional obligations. Use the <a href="/contact/">contact page</a> to make a request.</p>
<h2>Changes</h2>
<p>This notice will be updated if the website starts to collect information differently, for example if analytics are added. Last reviewed: 11 December 2026.</p>`);
}

export function disclaimer() {
  return legalPage('disclaimer', '/disclaimer/', 'Disclaimer', 'Website disclaimer of The Bassein Consultancy: information only, in line with the ICAI Code of Ethics; not an offer, solicitation or professional advice.', 'Disclaimer', 'Website <em>disclaimer</em>', `
<p class="lede">This website is provided for information only, in line with the Code of Ethics of the Institute of Chartered Accountants of India. It is not an offer, a solicitation or professional advice.</p>
<h2>No solicitation</h2>
<p>The website is intended to provide information about the firm and its areas of practice to those who seek it. Nothing on it is an advertisement, an invitation or an inducement of any kind. By using the website you acknowledge that you are seeking information about the firm of your own accord.</p>
<h2>No professional advice</h2>
<p>Articles, calculators, calendars and other material are general in nature. They do not take account of your circumstances and are not a substitute for professional advice. No professional relationship is created by using this website or by sending an enquiry. An engagement begins only when an engagement letter is signed.</p>
<h2>Accuracy and currency</h2>
<p>Regulatory dates, rates and figures are stated as published at the time of writing and are indicative. Tax and regulatory law changes frequently and due dates are extended by notification. Verify every date and position against the latest law and notifications before relying on it. Statistics are attributed to their published sources on the <a href="/regulatory-tracker/">regulatory tracker</a>.</p>
<h2>Liability</h2>
<p>The firm accepts no liability for any loss arising from reliance on the content of this website or from the use of its tools.</p>
<h2>Third-party names and links</h2>
<p>Product and platform names mentioned on the website are trademarks of their respective owners and are referred to for identification only. Links to other websites are provided for convenience; the firm is not responsible for their content.</p>
<h2>Copyright</h2>
<p>The content of this website belongs to The Bassein Consultancy, except the photographs listed below. It may be quoted with attribution and a link to the source page.</p>
<h2 id="photo-credits">Photographs</h2>
<p>Photographs on this website are stock images in the public domain or released under the Creative Commons CC0 1.0 public-domain dedication. They are illustrative only: they do not show the firm, its people, its offices or its clients. Credit is given below although neither requires it.</p>
<ul class="credits">
${Object.values(Object.fromEntries(Object.values(PHOTOS).map((c) => [c.url, c]))).map((c) => `  <li><a href="${esc(c.url)}" rel="nofollow">${esc(c.title)}</a>${c.creator ? `, ${esc(c.creator)}` : ''} (${esc(c.source)}, ${esc(c.license)})</li>`).join('\n')}
</ul>`);
}

/* ---------- sitemap (HTML) ---------- */
export function sitemapPage({ posts }) {
  const col = (title, links) => `<div class="smap__col" data-reveal><h2 class="h4">${title}</h2><ul>${links.map(([l, h]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></div>`;
  const body = `
${pageHero({ eyebrow: 'Sitemap', title: 'Everything on this <em>site</em>', crumbs: [{ label: 'Sitemap' }] })}
<section class="section section--flush-top">
  <div class="wrap smap">
    ${col('Firm', [['Home', '/'], ['About', '/about/'], ['Approach', '/approach/'], ['Who we serve', '/who-we-serve/'], ['Industries', '/industries/'], ['Careers', '/careers/'], ['Contact', '/contact/']])}
    ${col('Services', [['All services', '/services/'], ...services.map((s) => [s.title, `/services/${s.slug}/`])])}
    ${col('Resources', [['Compliance calendar', '/compliance-calendar/'], ['Regulatory tracker', '/regulatory-tracker/'], ['Tools', '/tools/'], ['GST calculator', '/tools/gst-calculator/'], ['Advance-tax calculator', '/tools/advance-tax-calculator/'], ['Glossary', '/glossary/'], ['FAQs', '/faq/']])}
    ${col('Insights', [['All insights', '/insights/'], ...posts.map((p) => [p.title, p.path])])}
    ${col('Legal and machine-readable', [['Privacy notice', '/privacy/'], ['Disclaimer', '/disclaimer/'], ['XML sitemap', '/sitemap.xml'], ['RSS feed', '/feed.xml'], ['JSON feed', '/feed.json'], ['llms.txt', '/llms.txt'], ['llms-full.txt', '/llms-full.txt'], ['Calendar (.ics)', '/compliance-calendar.ics']])}
  </div>
</section>`;
  return { id: 'sitemap', path: '/sitemap/', title: 'Sitemap', description: 'A list of every page on the website of The Bassein Consultancy, Chartered Accountants: services, insights, tools, calendar and firm information.', crumbs: [{ label: 'Sitemap' }], body, og: 'default' };
}

export function notFound() {
  const body = `
<section class="page-hero sheet sheet--dark nf" data-theme="dark">
  <div class="aurora" aria-hidden="true"><canvas data-gl="silk"></canvas></div>
  <div class="wrap">
    ${eyebrow('Error 404')}
    <h1 class="h1" data-split>This page does not <em>reconcile.</em></h1>
    <p class="lede" data-reveal>The address may have changed, or the page may never have existed. These will get you back on the books.</p>
    <div class="cta__actions" data-reveal>
      ${btn('Go to the home page', '/', 'primary')}
      ${btn('Browse services', '/services/', 'ghost', '')}
      ${btn('Read insights', '/insights/', 'ghost', '')}
    </div>
    <!--md:skip--><p class="nf__num" aria-hidden="true">${smear('404')}</p><!--/md:skip-->
  </div>
</section>`;
  return { id: '404', path: '/404.html', file: '404.html', title: 'Page Not Found', description: 'This page could not be found. Use the links here to reach services, insights, the compliance calendar or the contact page.', crumbs: [], body, noindex: true, is404: true, og: 'default' };
}

export { RESOURCES };
