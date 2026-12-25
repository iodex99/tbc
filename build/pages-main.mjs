// Page renderers: home, about, services, who we serve, industries, approach.
import { esc, icon, eyebrow, btn, linkArrow, sectionHead, pageHero, serviceCard, serviceBento, ribbon, postCard, postRow, smear, faqList, ctaBand, faqSchema, scene } from './lib/templates.mjs';
import { services, countWord } from '../content/services.mjs';
import * as F from '../content/firm.mjs';
import * as CAL from '../content/calendar.mjs';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ASSET_ROOT = fileURLToPath(new URL('../src', import.meta.url));

/* Partner photo. `photo` in site.config.json points at a JPEG under /assets/. If sibling files named
   <name>-440.jpg / <name>-880.jpg and the matching .webp exist, they are offered as a responsive set. */
function partnerPhoto(p) {
  const src = p.photo, alt = `Portrait of ${p.name}`;
  const m = /^(.*)-(\d+)\.jpe?g$/i.exec(src);
  const sizes = '(max-width: 560px) 160px, 240px';
  const set = (ext) => m ? [440, 880].filter((w) => existsSync(ASSET_ROOT + `${m[1]}-${w}.${ext}`)).map((w) => `${m[1]}-${w}.${ext} ${w}w`).join(', ') : '';
  const jpg = set('jpg'), webp = set('webp');
  const img = `<img src="${esc(src)}"${jpg ? ` srcset="${jpg}" sizes="${sizes}"` : ''} alt="${esc(alt)}" width="440" height="550" loading="lazy" decoding="async">`;
  return webp ? `<picture><source type="image/webp" srcset="${webp}" sizes="${sizes}">${img}</picture>` : img;
}

/* ---------- shared blocks ---------- */
export const calData = () => `<script type="application/json" id="cal-data">${JSON.stringify({ monthly: CAL.monthly, months: CAL.months, categories: CAL.categories }).replace(/</g, '\\u003c')}</script>`;

export function principlesGrid() {
  return `<div class="grid mosaic" data-stagger>
    ${F.principles.map((p) => `<article class="card spot" data-reveal>
      <span class="card__top"><span class="card__num">${p.num}</span>${icon(p.icon, 'card__icon')}</span>
      <h3 class="card__title">${p.title}</h3>
      <p class="card__text">${p.text}</p>
    </article>`).join('')}
  </div>`;
}

export function commitmentsGrid() {
  return `<div class="grid mosaic" data-stagger>
    ${F.commitments.map((p) => `<article class="card spot" data-reveal>
      <span class="card__top"><span class="card__num">${p.num}</span>${icon(p.icon, 'card__icon')}</span>
      <h3 class="card__title">${p.title}</h3>
      <p class="card__text">${p.text}</p>
    </article>`).join('')}
  </div>`;
}

export function mottoSection() {
  const m = F.motto;
  return `<section class="motto sheet sheet--dark" data-theme="dark" aria-labelledby="motto-title">
    <div class="motto__sky" data-sky aria-hidden="true"></div>
    <canvas class="motto__planet" data-gl="planet" aria-hidden="true"></canvas>
    <div class="wrap motto__inner">
      <p class="eyebrow eyebrow--center eyebrow--spaced" id="motto-title">The profession’s watchword</p>
      <p class="motto__deva" lang="sa" data-reveal="scale">${m.devanagari}</p>
      <p class="motto__translit" lang="sa-Latn" data-reveal>${m.transliteration}</p>
      <blockquote class="motto__quote" data-split>“${m.translation}”</blockquote>
      <p class="motto__note" data-reveal>${m.note}</p>
      
    </div>
  </section>`;
}

export function timelineBlock({ links = true } = {}) {
  return `<div class="timeline" data-timeline>
    <div class="timeline__line" aria-hidden="true"><span data-timeline-fill></span></div>
    <ol class="timeline__list">
      ${F.timeline.map((t) => `<li class="timeline__item${t.upcoming ? ' is-upcoming' : ''}" data-reveal>
        ${t.upcoming ? '<span class="timeline__flag">Upcoming</span>' : ''}
        <p class="timeline__date"><time datetime="${t.iso}">${t.date}</time></p>
        <span class="timeline__dot" aria-hidden="true"></span>
        <h3 class="timeline__title">${t.title}</h3>
        <p class="timeline__text">${t.text}</p>
        ${links && t.post ? `<a class="timeline__more" href="/insights/${t.post}/">Read the guide ${icon('arrow-right')}</a>` : ''}
      </li>`).join('')}
    </ol>
  </div>`;
}

export function statsBlock() {
  return `<div class="grid cols-4 stats" data-stagger>
    ${F.stats.map((s) => `<article class="stat" data-reveal>
      <p class="stat__label">${s.label}</p>
      <p class="stat__value"><span class="stat__prefix">${s.prefix}</span><span data-count="${s.value}" data-decimals="${s.decimals}">${s.value}</span>${s.suffix ? `<sup>${s.suffix}</sup>` : ''}</p>
      <p class="stat__unit">${s.unit}</p>
      <p class="stat__source">${s.source}</p>
      <span class="tri" aria-hidden="true"></span>
    </article>`).join('')}
  </div>`;
}

export function modelsGrid() {
  return `<div class="grid cols-4" data-stagger>
    ${F.engagementModels.map((m) => `<article class="card card--model spot" data-reveal>
      <span class="card__num">${m.num}</span>
      <h3 class="card__title">${m.title}</h3>
      <p class="card__kicker">Best for</p>
      <p class="card__text">${m.bestFor}</p>
      <p class="card__kicker">Typically includes</p>
      <ul class="ticks">${m.includes.map((i) => `<li>${i}</li>`).join('')}</ul>
    </article>`).join('')}
  </div>`;
}

const ticks = (items) => `<ul class="ticks">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;

// six nested arches, one more of them built at every step
const stepArches = (n) => `<!--md:skip--><svg class="step__arches" viewBox="0 0 220 150" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">${[1, 2, 3, 4, 5, 6].map((k) => { const x = k * 17; return `<path class="${k <= n ? 'on' : ''}" stroke-width="${k <= n ? 9 : 1}" d="M${110 - x} 148V${112}a${x} ${x} 0 0 1 ${2 * x} 0V148"/>`; }).join('')}</svg><!--/md:skip-->`;

/* ---------- home ---------- */
export function home({ cfg, posts }) {
  const body = `
<section class="hero sheet sheet--dark" data-theme="dark">
  <div class="aurora aurora--hero" aria-hidden="true"><canvas data-gl="threads"></canvas></div>
  <div class="wrap hero__inner">
    <div class="hero__lead">
      <h1 class="hero__title" data-split="load">Partner-led, from the first meeting to the final <em>sign-off.</em></h1>
      <p class="hero__lede" data-reveal="load">${esc(cfg.tagline)}</p>
      <div class="hero__cta" data-reveal="load">
        ${btn('Start a conversation', '/contact/', 'primary')}
        <a class="caps-link" href="/services/">Explore our services</a>
      </div>
    </div>
  </div>
  <div class="wrap hero__foot">
    <!--md:skip--><p class="hero__word" aria-hidden="true" data-drift="word">${smear('Bassein')}</p><!--/md:skip-->
    <div class="hero__side" data-reveal="load">
      <a class="hero__next" href="/compliance-calendar/" data-next-one>
        <span class="hero__next-label"><span class="pulse" aria-hidden="true"></span>Next statutory date</span>
        <span class="hero__next-value" data-next-one-value>See the compliance calendar</span>
      </a>
      <p class="hero__caps">Chartered Accountants<br>${F.pillars.map((p) => p.label).join(' · ')}</p>
    </div>
  </div>
</section>

<section class="section intro">
  <div class="wrap">
    <div class="section-head">
      ${eyebrow('The firm')}
      <p class="scrub" data-scrub>The Bassein Consultancy is a firm of Chartered Accountants providing direct and indirect taxation, corporate compliance, accounting and advisory services.</p>
    </div>
    <div class="intro__grid">
      <div class="intro__copy" data-reveal>
        <p>Every engagement is partner-led and governed by the ICAI Code of Ethics: independent in judgement, confidential by default and planned around statutory deadlines.</p>
        <p>We work with owner-managed businesses, start-ups, professionals, NRIs, trusts and growing companies.</p>
        <p class="intro__links">${linkArrow('About the firm', '/about/')}</p>
      </div>
      <ul class="facts" data-stagger>
        <li class="fact" data-reveal><span class="fact__n" data-count="4">4</span><span class="fact__l">Client groups with focused support</span><span class="tri" aria-hidden="true"></span></li>
        <li class="fact" data-reveal><span class="fact__n" data-count="6">6</span><span class="fact__l">Steps in every engagement</span><span class="tri" aria-hidden="true"></span></li>
        <li class="fact" data-reveal><span class="fact__n" data-count="${services.length}">${services.length}</span><span class="fact__l">Practice areas</span><span class="tri" aria-hidden="true"></span></li>
        <li class="fact" data-reveal><span class="fact__n" data-count="${F.industries.length}">${F.industries.length}</span><span class="fact__l">Sectors we know well</span><span class="tri" aria-hidden="true"></span></li>
      </ul>
    </div>
  </div>
</section>

<!--md:skip--><div class="gate" data-gate>
  <div class="gate__stage">
    <div class="gate__arcs" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="gate__window" aria-hidden="true">${scene('home-firm', { alt: '', sizes: '100vw' })}</div>
    <p class="gate__words">${F.pillars.map((p) => `<span>${p.label}</span>`).join(' ')}</p>
  </div>
  <span class="gate__probe" data-theme="dark" aria-hidden="true"></span>
</div><!--/md:skip-->

<section class="section sheet sheet--dark" data-theme="dark" id="services">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Services', title: `${countWord(services.length, true)} practice areas, one <em>accountable</em> team` })}
      <p class="split-head__aside" data-reveal>${linkArrow('All services', '/services/')}</p>
    </div>
    ${serviceBento()}
  </div>
  ${ribbon()}
</section>

<section class="section" id="context">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Context', title: 'India’s compliance rulebook has been <em>rewritten</em> since 2025', text: 'Six dates that changed what businesses file, how they pay their people and what they must protect.' })}
    ${timelineBlock()}
    <div class="strip strip--dark" data-reveal>
      <p class="strip__label">What it means for you</p>
      <p class="strip__text">${F.timelineMeaning}</p>
      <p class="strip__action">${linkArrow('Open the tracker', '/regulatory-tracker/')}</p>
    </div>
  </div>
</section>

<section class="section section--flush-top scale">
  <div class="scale__panel sheet sheet--dark" data-theme="dark">
    <div class="aurora" aria-hidden="true"><canvas data-gl="silk" data-seed="scale"></canvas></div>
    <div class="wrap">
    ${sectionHead({ eyebrow: 'Scale', title: 'Compliance now runs at <em>national</em> scale' })}
    ${statsBlock()}
    </div>
  </div>
  <div class="wrap">
    <div class="strip strip--dark strip--why" data-reveal>
      <p class="strip__title">Why it matters</p>
      <p class="strip__text">${F.statsWhy}</p>
      <p class="strip__punch"><span class="tri" aria-hidden="true"></span>${F.statsPunch}</p>
    </div>
  </div>
</section>

<section class="process sheet sheet--dark" data-theme="dark" data-pin id="approach">
  <div class="process__sticky">
    <div class="wrap process__head">
      ${sectionHead({ eyebrow: 'Approach', title: 'A six-step engagement <em>rhythm</em>' })}
      <p class="process__hint" aria-hidden="true">Scroll ${icon('arrow-right')}</p>
    </div>
    <div class="process__viewport">
      <ol class="process__track" data-pin-track>
        ${F.processSteps.map((s) => `<li class="step" data-step data-n="0${s.num}">
          <span class="step__num">${s.num}</span>
          ${stepArches(s.num)}
          <h3 class="step__title">${s.title}</h3>
          <p class="step__text">${s.text}</p>
        </li>`).join('')}
      </ol>
    </div>
    <div class="wrap process__foot">
      <div class="process__bar" aria-hidden="true"><span data-pin-bar></span></div>
      <ul class="promises">
        ${F.processPromises.map((p) => `<li><span class="tri" aria-hidden="true"></span>${p}</li>`).join('')}
      </ul>
    </div>
  </div>
</section>

<section class="section" id="who-we-serve">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Who we serve', title: 'Focused support for four <em>client groups</em>' })}
      <p class="split-head__aside" data-reveal>${linkArrow('Who we serve', '/who-we-serve/')}</p>
    </div>
    <div class="grid cols-4" data-stagger>
      ${F.clientGroups.map((g) => `<a class="card card--link card--group card--photo spot" href="/who-we-serve/#${g.slug}" data-reveal>
        ${scene(g.slug, { cls: 'card__ph', alt: '', sizes: '(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 25vw' })}
        <span class="card__top"><span class="card__num">${g.num}</span>${icon(g.icon, 'card__icon')}</span>
        <span class="card__title">${g.title}</span>
        <ul class="ticks">${g.points.map((p) => `<li>${p}</li>`).join('')}</ul>
        <span class="card__go" aria-hidden="true">${icon('arrow-right')}</span>
      </a>`).join('')}
    </div>
    <div class="sectors sectors--reel" data-reveal>
      <p class="sectors__label">Sector knowledge that shortens every conversation</p>
      <p class="sectors__aside">${linkArrow(`All ${countWord(F.industries.length)} sectors`, '/industries/')}</p>
    </div>
  </div>
  <!--md:skip--><div class="reel" data-reel>
    ${[0, 6].map((start) => `<ul class="reel__track" data-reel-track>
      ${F.industries.slice(start, start + 6).map((i, n) => `<li class="reel__item"><a href="/industries/">${scene(i.scene, { cls: 'reel__ph', alt: '', sizes: '(max-width: 680px) 72vw, 31vw' })}<span class="reel__cap"><span class="reel__n">${String(start + n + 1).padStart(2, '0')}</span>${i.title}</span></a></li>`).join('')}
    </ul>`).join('')}
  </div><!--/md:skip-->
</section>

${mottoSection()}

<section class="section" id="commitments">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Our commitments', title: 'What every client can <em>expect</em> from us' })}
    ${commitmentsGrid()}
  </div>
</section>

<section class="section section--flush-top" id="calendar">
  <div class="wrap">
    <div class="cal-teaser sheet sheet--paper">
      <div class="cal-teaser__copy">
        ${sectionHead({ eyebrow: 'Compliance calendar', title: 'Your statutory year at a <em>glance</em>' })}
        <p data-reveal>Every month: TDS by the 7th, GSTR-1 by the 11th, PF and ESI by the 15th, GSTR-3B by the 20th. And a dated list for everything else.</p>
        <ul class="monthly" data-reveal>
          ${CAL.monthly.map((m) => `<li><b>${m.day}<sup>th</sup></b><span>${m.label}</span></li>`).join('')}
        </ul>
        <p data-reveal>${btn('Open the full calendar', '/compliance-calendar/', 'primary')}</p>
      </div>
      <div class="cal-teaser__next" data-reveal>
        <p class="eyebrow"><span class="pulse" aria-hidden="true"></span>Coming up next</p>
        <ol class="next-list" data-next-list="5">
          ${CAL.monthly.map((m) => `<li><span class="next-list__date">${m.day}th of every month</span><span class="next-list__label">${m.label}</span></li>`).join('')}
        </ol>
        <p class="fine">Indicative dates for regular filers under current law. Dates can be extended by notification.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section--flush-top" id="insights">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Insights', title: 'Plain-language guides to what <em>changed</em>' })}
      <p class="split-head__aside" data-reveal>${linkArrow('All insights', '/insights/')}</p>
    </div>
    <div class="posts--rows" data-stagger>
      ${posts.slice(0, 4).map(postRow).join('')}
    </div>
  </div>
</section>

${ctaBand()}
${calData()}`;

  return {
    id: 'home', path: '/', title: 'The Bassein Consultancy | Chartered Accountants: Tax & GST',
    ogTitle: 'The Bassein Consultancy — Chartered Accountants',
    description: 'A partner-led firm of Chartered Accountants: income tax, GST, corporate compliance, accounting, Virtual CFO, FEMA and advisory.',
    body, crumbs: [], og: 'default', md: homeMd(cfg, posts)
  };
}

function homeMd(cfg, posts) {
  return `# The Bassein Consultancy — Chartered Accountants

> ${cfg.tagline}

The Bassein Consultancy is a firm of Chartered Accountants providing direct and indirect taxation, corporate compliance, accounting and advisory services. Every engagement is partner-led and governed by the ICAI Code of Ethics: independent in judgement, confidential by default and planned around statutory deadlines. The firm works with owner-managed businesses, start-ups, professionals, NRIs, trusts and growing companies.

## ${countWord(services.length, true)} practice areas

${services.map((s) => `- [${s.title}](/services/${s.slug}/): ${s.short} ${s.forWhom}.`).join('\n')}

## India’s compliance rulebook has been rewritten since 2025

${F.timeline.map((t) => `- **${t.date} — ${t.title}:** ${t.text}`).join('\n')}

${F.timelineMeaning}

## Compliance now runs at national scale

${F.stats.map((s) => `- ${s.prefix}${s.value}${s.suffix} ${s.unit} (${s.source})`).join('\n')}

${F.statsWhy} ${F.statsPunch}

## A six-step engagement rhythm

${F.processSteps.map((s) => `${s.num}. **${s.title}:** ${s.text}`).join('\n')}

${F.processPromises.join(' · ')}

## Focused support for four client groups

${F.clientGroups.map((g) => `- **${g.title}:** ${g.points.join('; ')}.`).join('\n')}

## What every client can expect

${F.commitments.map((c) => `- **${c.title}:** ${c.text}`).join('\n')}

## The profession’s watchword

${F.motto.devanagari} (${F.motto.transliteration}) — “${F.motto.translation}” ${F.motto.note}

## Latest insights

${posts.slice(0, 6).map((p) => `- [${p.title}](${p.path}): ${p.description}`).join('\n')}

## More

- [About the firm](/about/)
- [How we work](/approach/)
- [Compliance calendar](/compliance-calendar/)
- [Contact](/contact/)
`;
}

/* ---------- about ---------- */
export function about({ cfg }) {
  const f = cfg.firm;
  const t = cfg.team || {};
  const facts = [
    f.established && ['Established', f.established],
    f.partners && ['Partners', f.partners],
    f.teamStrength && ['Team strength', f.teamStrength],
    f.city && ['Head office', f.city],
    f.icaiFrn && ['ICAI Firm Reg. No.', f.icaiFrn],
    ['Practice areas', services.length]
  ].filter(Boolean);
  const teamRows = [
    t.charteredAccountants && [t.charteredAccountants, 'Chartered Accountants'],
    t.semiQualified && [t.semiQualified, 'Semi-qualified professionals and article assistants'],
    t.supportStaff && [t.supportStaff, 'Accounts, payroll and support staff']
  ].filter(Boolean);
  const initials = (n) => n.replace(/^CA\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('');

  const body = `
${pageHero({ eyebrow: 'About the firm', title: 'A partner-led chartered accountancy <em>practice</em>', lede: 'The Bassein Consultancy is a firm of Chartered Accountants providing direct and indirect taxation, corporate compliance, accounting and advisory services.', crumbs: [{ label: 'About' }], image: 'page-about' })}

<section class="section section--flush-top">
  <div class="wrap about-intro">
    <div class="prose-lg" data-reveal>
      <p>Every engagement is partner-led and governed by the ICAI Code of Ethics: independent in judgement, confidential by default and planned around statutory deadlines.</p>
      <p>We work with owner-managed businesses, start-ups, professionals, NRIs, trusts and growing companies.</p>
      <ul class="pillars">${F.pillars.map((p) => `<li class="chip chip--lg">${icon(p.icon)}${p.label}</li>`).join('')}</ul>
    </div>
    <dl class="fact-tiles" data-stagger>
      ${facts.map(([k, v]) => `<div class="fact-tile" data-reveal><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
      <div class="fact-tile" data-reveal><dt>Client groups</dt><dd>4</dd></div>
      <div class="fact-tile" data-reveal><dt>Sectors</dt><dd>${F.industries.length}</dd></div>
      <div class="fact-tile" data-reveal><dt>Engagement models</dt><dd>4</dd></div>
    </dl>
  </div>
</section>

<section class="section sheet sheet--dark" data-theme="dark" id="why-we-exist">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Purpose', title: 'Why we <em>exist</em>' })}
    <div class="grid cols-2 vm" data-stagger>
      <article class="vm__card" data-reveal>
        <p class="vm__label">${icon('target')}Vision</p>
        <p class="vm__text">${F.vision}</p>
      </article>
      <article class="vm__card" data-reveal>
        <p class="vm__label">${icon('flag')}Mission</p>
        <p class="vm__text">${F.mission}</p>
      </article>
    </div>
    <p class="vm__foot" data-reveal>${F.groundedIn}</p>
  </div>
</section>

<section class="section" id="principles">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Values', title: 'Six principles we <em>practise</em> by' })}
    ${principlesGrid()}
  </div>
</section>

${mottoSection()}

${cfg.showPeople ? `<section class="section" id="people">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'People', title: 'Partner-led, from first meeting to final <em>sign-off</em>' })}
    <div class="people">
      <div class="people__partners" data-stagger>
        ${cfg.people.map((p) => `<article class="partner card" data-reveal>
          <div class="partner__photo${p.photo ? ' has-photo' : ''}">${p.photo ? partnerPhoto(p) : `<span class="partner__initials" aria-hidden="true">${initials(p.name)}</span>`}</div>
          <div class="partner__body">
            <h3 class="partner__name">${esc(p.name)}</h3>
            ${p.role ? `<p class="partner__role">${esc(p.role)}</p>` : '<p class="partner__role">Chartered Accountant</p>'}
            ${p.qualifications ? `<p class="partner__quals">${esc(p.qualifications)}</p>` : ''}
            ${p.bio ? `<p class="partner__bio">${esc(p.bio)}</p>` : '<p class="partner__bio">Leads the firm’s engagements. A partner is involved from the first meeting to the final sign-off, and reviews every deliverable before it leaves the firm.</p>'}
            ${p.membershipNo ? `<p class="partner__mem">ICAI Membership No. ${esc(p.membershipNo)}</p>` : ''}
          </div>
        </article>`).join('')}
      </div>
      <aside class="people__team" data-reveal>
        <p class="eyebrow">The team</p>
        ${teamRows.length ? `<dl class="team-rows">${teamRows.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${l}</dd></div>`).join('')}</dl>` : `<ul class="team-list">
          <li>${icon('seal')}<span>Chartered Accountants</span></li>
          <li>${icon('book')}<span>Semi-qualified professionals and article assistants</span></li>
          <li>${icon('users')}<span>Accounts, payroll and support staff</span></li>
        </ul>`}
        <p class="team-note"><strong>Associate network.</strong> ${F.associateNetwork}</p>
      </aside>
    </div>
  </div>
</section>` : ''}

<section class="section section--flush-top">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Our commitments', title: 'What every client can <em>expect</em> from us' })}
    ${commitmentsGrid()}
  </div>
</section>

${ctaBand()}`;

  return {
    id: 'about', path: '/about/', title: 'About the Firm',
    description: 'The Bassein Consultancy is a partner-led firm of Chartered Accountants governed by the ICAI Code of Ethics. Our vision, mission, principles and commitments.',
    crumbs: [{ label: 'About' }], body, schemaType: 'AboutPage', og: 'about',
    schema: !cfg.showPeople ? [] : cfg.people.map((p) => ({ '@type': 'Person', name: p.name, ...(p.role ? { jobTitle: p.role } : {}), ...(p.photo ? { image: cfg.siteUrl + p.photo } : {}), worksFor: { '@id': `${cfg.siteUrl}/#organization` }, hasOccupation: { '@type': 'Occupation', name: 'Chartered Accountant' } }))
  };
}

/* ---------- services index ---------- */
export function servicesIndex({ cfg }) {
  const body = `
${pageHero({ eyebrow: 'Services', title: `${countWord(services.length, true)} practice areas, one <em>accountable</em> team`, lede: `From the tax return to the board pack, the work is organised into ${countWord(services.length)} practice areas and delivered by one team, with a partner accountable for each engagement.`, crumbs: [{ label: 'Services' }], image: 'page-services' })}

<section class="section">
  <div class="wrap">
    <ol class="svc-list">
      ${services.map((s) => `<li class="svc-row" data-reveal>
        <a class="svc-row__link" href="/services/${s.slug}/" data-peek="/assets/img/scenes/${s.slug}-480.webp">
          <span class="svc-row__num">${s.num}</span>
          <span class="svc-row__main">
            <span class="svc-row__title"><span>${esc(s.title)}</span></span>
            <span class="svc-row__for">${esc(s.forWhom)}</span>
          </span>
          <span class="svc-row__scope">${s.scope.slice(0, 4).map((x) => `<span>${esc(x)}</span>`).join('')}<span class="svc-row__more">+ ${s.scope.length - 4} more</span></span>
          <span class="svc-row__go" aria-hidden="true">${icon('arrow-down-right')}</span>
        </a>
      </li>`).join('')}
    </ol>
  </div>
</section>

<section class="section sheet sheet--paper" id="engagement-models">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Engagement models', title: 'Four engagement models, scoped to how you <em>operate</em>' })}
    ${modelsGrid()}
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Who it is for', title: 'Focused support for four <em>client groups</em>' })}
    <div class="grid cols-4" data-stagger>
      ${F.clientGroups.map((g) => `<a class="card card--link spot" href="/who-we-serve/#${g.slug}" data-reveal>
        <span class="card__top"><span class="card__num">${g.num}</span>${icon(g.icon, 'card__icon')}</span>
        <span class="card__title">${g.title}</span>
        <span class="card__text">${g.lede}</span>
        <span class="card__go" aria-hidden="true">${icon('arrow-right')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>

${ctaBand()}`;
  return {
    id: 'services', path: '/services/', title: 'Tax, GST, ROC & Advisory Services',
    description: `${countWord(services.length, true)} practice areas: direct tax, GST, corporate and ROC compliance, accounting and Virtual CFO, advisory, FEMA and NRI services, and risk and governance.`,
    crumbs: [{ label: 'Services' }], body, schemaType: 'CollectionPage', og: 'services',
    schema: [{ '@type': 'ItemList', name: 'Practice areas', itemListElement: services.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: `${cfg.siteUrl}/services/${s.slug}/` })) }]
  };
}

/* ---------- service detail ---------- */
export function servicePage(s, { cfg, posts }) {
  const related = s.related.map((slug) => services.find((x) => x.slug === slug));
  const relPosts = posts.filter((p) => p.service === s.slug || p.tags.some((t) => s.tags.includes(t))).slice(0, 3);
  const idx = services.indexOf(s);
  const next = services[(idx + 1) % services.length];
  const body = `
${pageHero({ eyebrow: `Practice area ${s.num} of ${String(services.length).padStart(2, '0')}`, title: esc(s.title), lede: esc(s.lede), crumbs: [{ label: 'Services', href: '/services/' }, { label: s.title }], num: s.num, image: s.slug, extra: `<p class="page-hero__for" data-reveal>${icon('users')}<span>${esc(s.forWhom)}</span></p>` })}

<section class="section">
  <div class="wrap svc">
    <div class="svc__intro prose-lg" data-reveal>
      ${s.intro.map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
    <aside class="svc__scope card" data-reveal>
      <h2 class="svc__scope-title">What we cover</h2>
      <ul class="ticks ticks--lg">${s.scope.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p>${btn('Discuss this service', '/contact/', 'primary')}</p>
    </aside>
  </div>
</section>

<section class="section sheet sheet--dark" data-theme="dark">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'How we work on it', title: 'The way the work is <em>done</em>' })}
    <div class="grid cols-4" data-stagger>
      ${s.approach.map((a, i) => `<article class="card spot" data-reveal>
        <span class="card__num">0${i + 1}</span>
        <h3 class="card__title">${esc(a.title)}</h3>
        <p class="card__text">${esc(a.text)}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap grid cols-2 gap-lg">
    <div data-reveal>
      ${eyebrow('What you receive')}
      <h2 class="h3">Deliverables</h2>
      ${ticks(s.deliverables)}
    </div>
    <div data-reveal>
      ${eyebrow('When to call us')}
      <h2 class="h3">Typical triggers</h2>
      <ul class="dots">${s.triggers.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </div>
  </div>
</section>

<section class="section section--flush-top" id="faq">
  <div class="wrap narrow">
    ${sectionHead({ eyebrow: 'Questions', title: `${esc(s.title)}: common <em>questions</em>` })}
    ${faqList(s.faqs.map((f) => ({ q: f.q, a: esc(f.a) })))}
  </div>
</section>

${relPosts.length ? `<section class="section section--flush-top">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Related insights', title: 'Further <em>reading</em>' })}
    <div class="grid cols-3" data-stagger>${relPosts.map(postCard).join('')}</div>
  </div>
</section>` : ''}

<section class="section sheet sheet--paper">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Related services', title: 'Often engaged <em>together</em>' })}
      <p class="split-head__aside" data-reveal>${linkArrow(`Next: ${esc(next.title)}`, `/services/${next.slug}/`)}</p>
    </div>
    <div class="grid cols-3" data-stagger>${related.map((r) => serviceCard(r)).join('')}</div>
  </div>
</section>

${ctaBand({ title: `Talk to a partner about <em>${esc(s.title)}.</em>` })}`;

  return {
    id: 'service', path: `/services/${s.slug}/`, title: `${s.title} Services`,
    description: s.metaDescription, crumbs: [{ label: 'Services', href: '/services/' }, { label: s.title }], body, og: `service-${s.slug}`,
    schema: [
      { '@type': 'Service', '@id': `${cfg.siteUrl}/services/${s.slug}/#service`, name: s.title, serviceType: s.title, description: s.metaDescription, url: `${cfg.siteUrl}/services/${s.slug}/`, provider: { '@id': `${cfg.siteUrl}/#organization` }, areaServed: { '@type': 'Country', name: 'India' }, audience: { '@type': 'Audience', audienceType: s.forWhom.replace(/^For /, '') }, hasOfferCatalog: { '@type': 'OfferCatalog', name: `${s.title} scope`, itemListElement: s.scope.map((x) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: x } })) } },
      faqSchema(cfg, { path: `/services/${s.slug}/` }, s.faqs)
    ]
  };
}

/* ---------- who we serve ---------- */
export function whoWeServe({ cfg, posts }) {
  const body = `
${pageHero({ eyebrow: 'Who we serve', title: 'Focused support for four <em>client groups</em>', lede: 'We work with owner-managed businesses, start-ups, professionals, NRIs, trusts and growing companies. Four groups have needs distinct enough to deserve their own playbook.', crumbs: [{ label: 'Who we serve' }], image: 'page-who', extra: `<ul class="jump" data-reveal>${F.clientGroups.map((g) => `<li><a class="chip chip--lg" href="#${g.slug}">${icon(g.icon)}${g.title}</a></li>`).join('')}</ul>` })}

<section class="section section--flush-top">
  <div class="wrap groups">
    ${F.clientGroups.map((g) => {
      const post = g.post && posts.find((p) => p.slug === g.post);
      return `<article class="group sheet ${Number(g.num) % 2 ? 'sheet--paper' : 'sheet--dark'}" id="${g.slug}"${Number(g.num) % 2 ? '' : ' data-theme="dark"'}>
        <div class="group__head" data-reveal>
          <span class="group__top"><span class="group__num">${g.num}</span>${icon(g.icon, 'group__icon')}</span>
          ${scene(g.slug, { cls: 'group__ph', alt: '', sizes: '(max-width: 900px) 100vw, 30vw', wipe: true, parallax: true })}
        </div>
        <div class="group__body">
          <h2 class="h2" data-split>${g.title}</h2>
          <p class="lede" data-reveal>${g.lede}</p>
          <p data-reveal>${g.detail}</p>
          <ul class="ticks ticks--lg" data-reveal>${g.points.map((p) => `<li>${p}</li>`).join('')}</ul>
          <div class="group__links" data-reveal>
            <p class="eyebrow">Relevant services</p>
            <ul class="chips">${g.services.map((sl) => { const s = services.find((x) => x.slug === sl); return `<li><a class="chip" href="/services/${s.slug}/">${esc(s.title)}</a></li>`; }).join('')}</ul>
            ${post ? `<p class="group__post">${linkArrow(`Read: ${esc(post.title)}`, post.path)}</p>` : ''}
          </div>
        </div>
      </article>`;
    }).join('')}
  </div>
</section>

<section class="section section--flush-top">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Industries', title: 'Sector knowledge that <em>shortens</em> every conversation' })}
      <p class="split-head__aside" data-reveal>${linkArrow(`All ${countWord(F.industries.length)} sectors`, '/industries/')}</p>
    </div>
    <ul class="sector-grid" data-stagger>
      ${F.industries.map((i) => `<li class="sector" data-reveal><strong>${i.title}</strong><span>${i.text}</span></li>`).join('')}
    </ul>
  </div>
</section>

${ctaBand()}`;
  return {
    id: 'who', path: '/who-we-serve/', title: 'Who We Serve: Start-ups, NRIs & NGOs',
    description: 'Focused chartered accountancy support for start-ups and founders, NRIs and global Indians, NGOs, trusts and Section 8 companies, and families and HNIs.',
    crumbs: [{ label: 'Who we serve' }], body, og: 'who-we-serve'
  };
}

/* ---------- industries ---------- */
export function industries() {
  const body = `
${pageHero({ eyebrow: 'Industries', title: 'Sector knowledge that <em>shortens</em> every conversation', lede: `${countWord(F.industries.length, true)} sectors where we already know the accounting questions, the GST positions and the reports your lenders and regulators expect.`, crumbs: [{ label: 'Industries' }], image: 'page-industries' })}

<section class="section section--flush-top">
  <div class="wrap">
    <div class="grid cols-3" data-stagger>
      ${F.industries.map((i, n) => `<article class="card card--photo spot" data-reveal>
        ${scene(i.scene, { cls: 'card__ph', alt: '' })}
        <span class="card__num">${String(n + 1).padStart(2, '0')}</span>
        <h2 class="card__title">${i.title}</h2>
        <p class="card__kicker">${i.text}</p>
        <p class="card__text">${i.more}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

<section class="section sheet sheet--dark" data-theme="dark">
  <div class="wrap">
    <div class="split-head">
      ${sectionHead({ eyebrow: 'Services', title: `The same ${countWord(services.length)} practice areas, applied to your <em>sector</em>` })}
      <p class="split-head__aside" data-reveal>${linkArrow('All services', '/services/')}</p>
    </div>
    ${serviceBento()}
  </div>
</section>

${ctaBand()}`;
  return {
    id: 'industries', path: '/industries/', title: `Industries We Work With: ${F.industries.length} Sectors`,
    description: `Chartered accountancy for ${countWord(F.industries.length)} sectors, including manufacturing, real estate, start-ups, healthcare, retail and D2C, hospitality, logistics and non-profits.`,
    crumbs: [{ label: 'Industries' }], body, og: 'industries'
  };
}

/* ---------- approach ---------- */
export function approach() {
  const body = `
${pageHero({ eyebrow: 'Approach', title: 'A six-step engagement <em>rhythm</em>', lede: 'The same sequence on every engagement, large or small: understand, diagnose, plan, execute, report and stay ahead.', crumbs: [{ label: 'Approach' }], image: 'page-approach', extra: `<ul class="promises promises--hero" data-reveal>${F.processPromises.map((p) => `<li><span class="tri" aria-hidden="true"></span>${p}</li>`).join('')}</ul>` })}

<section class="section">
  <div class="wrap narrow-wide">
    <div class="vsteps" data-vsteps>
      <span class="vsteps__line" aria-hidden="true"><span data-vsteps-fill></span></span>
      <ol class="vsteps__list">
      ${F.processSteps.map((s) => `<li class="vstep" data-reveal>
        <span class="vstep__num">${s.num}</span>
        <div class="vstep__body">
          <h2 class="vstep__title">${s.title}</h2>
          <p class="vstep__text">${s.text}</p>
        </div>
      </li>`).join('')}
      </ol>
    </div>
  </div>
</section>

<section class="section sheet sheet--paper" id="engagement-models">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Engagement models', title: 'Four engagement models, scoped to how you <em>operate</em>' })}
    ${modelsGrid()}
  </div>
</section>

<section class="section" id="digital-first">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Digital-first', title: 'Built for India’s faceless, <em>real-time</em> tax system', text: F.digitalIntro })}
    <div class="grid cols-3" data-stagger>
      ${F.digitalPractices.map((p) => `<article class="card spot" data-reveal>
        ${icon(p.icon, 'card__icon card__icon--lg')}
        <h3 class="card__title">${p.title}</h3>
        <p class="card__text">${p.text}</p>
      </article>`).join('')}
    </div>
    <div class="platforms" data-reveal>
      <p class="eyebrow">Platforms we work on</p>
      <ul class="chips">${F.platforms.map((p) => `<li class="chip">${p}</li>`).join('')}</ul>
      <p class="fine">${F.platformsNote}</p>
    </div>
  </div>
</section>

<section class="section sheet sheet--dark" data-theme="dark" id="commitments">
  <div class="wrap">
    ${sectionHead({ eyebrow: 'Our commitments', title: 'What every client can <em>expect</em> from us' })}
    <div class="grid cols-3" data-stagger>
      ${F.commitments.map((p) => `<article class="card spot" data-reveal>
        <span class="card__top"><span class="card__num">${p.num}</span>${icon(p.icon, 'card__icon')}</span>
        <h3 class="card__title">${p.title}</h3>
        <p class="card__text">${p.text}</p>
      </article>`).join('')}
    </div>
  </div>
</section>

${ctaBand({ title: 'Step one is a conversation about your <em>business.</em>' })}`;
  return {
    id: 'approach', path: '/approach/', title: 'Our Approach & Engagement Models',
    description: 'How The Bassein Consultancy works: a six-step engagement rhythm, four engagement models, a digital-first working model and six commitments to every client.',
    crumbs: [{ label: 'Approach' }], body, og: 'approach'
  };
}
