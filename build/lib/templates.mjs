// Shared layout + components. All internal links are written root-absolute ("/services/")
// and rewritten to relative paths by build.mjs, so the site works at any base path.
import { readFileSync } from 'node:fs';
import { icon, mark } from './icons.mjs';
import { esc } from './markdown.mjs';
import { services, countWord } from '../../content/services.mjs';
import { art } from './art.mjs';

export { esc, icon, mark };

export const NAV = [
  { label: 'Services', href: '/services/', menu: 'services' },
  { label: 'Who we serve', href: '/who-we-serve/' },
  { label: 'Approach', href: '/approach/' },
  { label: 'Insights', href: '/insights/' },
  { label: 'Resources', href: '/compliance-calendar/', menu: 'resources' },
  { label: 'About', href: '/about/' }
];

export const RESOURCES = [
  { label: 'Compliance calendar', href: '/compliance-calendar/', text: 'Every statutory date, month by month', icon: 'calendar' },
  { label: 'Regulatory tracker', href: '/regulatory-tracker/', text: 'What changed in 2025–27', icon: 'flag' },
  { label: 'GST calculator', href: '/tools/gst-calculator/', text: 'Add or extract GST at 5%, 18%, 40%', icon: 'calculator' },
  { label: 'Advance-tax calculator', href: '/tools/advance-tax-calculator/', text: 'Four instalments, worked out', icon: 'chart' },
  { label: 'Glossary', href: '/glossary/', text: 'AIS to Virtual CFO, in plain words', icon: 'book' },
  { label: 'FAQs', href: '/faq/', text: 'How we work, answered', icon: 'chat' }
];

/* ---------- photographs ----------
   Stock photographs (CC0 or public domain) live in src/assets/img/photos/<key>-{480,960}.{webp,jpg}; content/photos.json holds
   alt text and credits. photo() returns a <span> so it is valid inside a card link. */
export const PHOTOS = JSON.parse(readFileSync(new URL('../../content/photos.json', import.meta.url), 'utf8'));
export function photo(key, { sizes = '(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw', cls = '', alt, eager = false, wipe = false, parallax = false } = {}) {
  const p = PHOTOS[key];
  if (!p) return '';
  const b = `/assets/img/photos/${key}`;
  const set = (ext) => `${b}-480.${ext} 480w, ${b}-960.${ext} 960w${p.large ? `, ${b}-${p.large}.${ext} ${p.large}w` : ''}`;
  return `<span class="ph${cls ? ' ' + cls : ''}"${wipe ? ' data-wipe' : ''}${parallax ? ' data-parallax' : ''}${alt === '' ? ' aria-hidden="true"' : ''}><picture><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${b}-960.jpg" srcset="${set('jpg')}" sizes="${sizes}" alt="${esc(alt === undefined ? p.alt : alt)}" width="${p.width}" height="${p.height}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}${p.focus ? ` style="object-position:${p.focus}"` : ''} decoding="async"></picture></span>`;
}

const fmtDate = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export { fmtDate };

/* ---------- small components ---------- */
export const eyebrow = (text, cls = '') => `<p class="eyebrow${cls ? ' ' + cls : ''}"><span class="tri" aria-hidden="true"></span>${text}</p>`;

export const btn = (label, href, variant = 'primary', ic = 'arrow-right') =>
  `<a class="btn btn--${variant}" href="${href}" data-magnetic><span>${label}</span>${ic ? icon(ic) : ''}</a>`;

/* A display word whose end dissolves in a diagonal motion blur. Decorative: wrap it in aria-hidden. */
export const smear = (word, cls = '') => `<span class="smear${cls ? ' ' + cls : ''}" data-text="${word}">${word}</span>`;

export const linkArrow = (label, href) => `<a class="link-arrow" href="${href}"><span>${label}</span>${icon('arrow-right')}</a>`;

export function sectionHead({ eyebrow: eb, title, text = '', tag = 'h2', cls = '' }) {
  return `<div class="section-head${cls ? ' ' + cls : ''}">
    ${eb ? eyebrow(eb) : ''}
    <${tag} class="h2" data-split>${title}</${tag}>
    ${text ? `<p class="section-head__text" data-reveal>${text}</p>` : ''}
  </div>`;
}

export function breadcrumbs(crumbs) {
  if (!crumbs || !crumbs.length) return '';
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>
    <li><a href="/">Home</a></li>
    ${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.label)}</li>` : `<li><a href="${c.href}">${esc(c.label)}</a></li>`)).join('')}
  </ol></nav>`;
}

export function pageHero({ eyebrow: eb, title, lede = '', crumbs = [], extra = '', num = '', image = '' }) {
  const numEl = num ? `<!--md:skip--><p class="page-hero__num" aria-hidden="true">${num}</p><!--/md:skip-->` : '';
  const main = `<div class="page-hero__grid">
        <div>
          ${eb ? eyebrow(eb) : ''}
          <h1 class="h1" data-split>${title}</h1>
        </div>
        ${image ? '' : numEl}
      </div>
      ${lede ? `<p class="lede page-hero__lede" data-reveal>${lede}</p>` : ''}
      ${extra}`;
  return `<section class="page-hero sheet sheet--dark${image ? ' page-hero--img' : ''}" data-theme="dark">
    <div class="aurora" aria-hidden="true"><canvas data-gl="silk"></canvas></div>
    <div class="wrap">
      ${breadcrumbs(crumbs)}
      ${image ? `<div class="page-hero__cols">
        <div class="page-hero__main">${main}</div>
        <!--md:skip--><div class="page-hero__media"><span class="arcs" aria-hidden="true"><i></i><i></i><i></i></span>${photo(image, { sizes: '(max-width: 900px) 100vw, 42vw', alt: '', eager: true, wipe: true, parallax: true })}${num ? `<p class="page-hero__num" aria-hidden="true">${num}</p>` : ''}</div><!--/md:skip-->
      </div>` : main}
    </div>
  </section>`;
}

export function serviceCard(s) {
  return `<a class="card card--link card--photo spot" href="/services/${s.slug}/" data-reveal>
    ${photo(s.slug, { cls: 'card__ph', alt: '', sizes: '(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw' })}
    <span class="card__top"><span class="tri" aria-hidden="true"></span><span class="card__num">${s.num}</span></span>
    <span class="card__title">${esc(s.title)}</span>
    <span class="card__text">${esc(s.short)}</span>
    <span class="card__go" aria-hidden="true">${icon('arrow-right')}</span>
  </a>`;
}

/* All practice areas on a dark section: the first is a large gradient card, the rest are small ones, each
   with its own moving illustration (art.mjs). The grid is drawn for one large and six small cards. */
export function serviceBento() {
  const [first, ...rest] = services;
  return `<div class="bento" data-stagger>
    <a class="bento__card bento__card--lead spot" href="/services/${first.slug}/" data-reveal>
      <span class="bento__num">${first.num}</span>
      ${art(first.slug)}
      <span class="bento__title">${esc(first.title)}</span>
      <span class="bento__text">${esc(first.lede)}</span>
      <span class="bento__foot"><span class="caps-link">Explore more</span><span class="round" aria-hidden="true">${icon('arrow-right')}</span></span>
    </a>
    ${rest.map((s) => `<a class="bento__card spot" href="/services/${s.slug}/" data-reveal>
      <span class="bento__num">${s.num}</span>
      ${art(s.slug)}
      <span class="bento__title">${esc(s.title)}</span>
      <span class="bento__text">${esc(s.short)}</span>
      <span class="round" aria-hidden="true">${icon('arrow-right')}</span>
    </a>`).join('')}
  </div>`;
}

/* A ribbon of service names that slides with the scroll. */
export function ribbon() {
  const row = services.map((s) => `<span>${esc(s.title)}</span><i class="tri"></i>`).join('');
  return `<!--md:skip--><div class="ribbon" aria-hidden="true" data-ribbon><div class="ribbon__track">${row}${row}${row}</div></div><!--/md:skip-->`;
}

export function postCard(p) {
  return `<article class="post-card spot" data-reveal data-category="${esc(p.category)}">
    <a class="post-card__link" href="${p.path}">
      ${photo(p.slug, { cls: 'post-card__ph', alt: '' })}
      <p class="post-card__meta"><span>${esc(p.category)}</span><span>${p.readingTime} min read</span></p>
      <h3 class="post-card__title">${esc(p.title)}</h3>
      <p class="post-card__text">${esc(p.description)}</p>
      <span class="post-card__foot"><time datetime="${p.date}">${fmtDate(p.date)}</time><span class="round" aria-hidden="true">${icon('arrow-right')}</span></span>
    </a>
  </article>`;
}

/* The same article as a wide row: topic, picture, title. Used on the home page and the insights index. */
export function postRow(p) {
  return `<article class="post-card post-card--row" data-reveal data-category="${esc(p.category)}">
    <a class="post-card__link" href="${p.path}">
      <p class="post-card__meta"><span>${esc(p.category)}</span><time datetime="${p.date}">${fmtDate(p.date)}</time></p>
      ${photo(p.slug, { cls: 'post-card__ph', alt: '', sizes: '(max-width: 760px) 100vw, 300px' })}
      <div class="post-card__body">
        <h3 class="post-card__title">${esc(p.title)}</h3>
        <p class="post-card__text">${esc(p.description)}</p>
        <p class="post-card__time">${p.readingTime} min read</p>
        <span class="post-card__more" aria-hidden="true"><span>Read the guide</span>${icon('arrow-right')}</span>
      </div>
      <span class="tri" aria-hidden="true"></span>
    </a>
  </article>`;
}

export function faqList(faqs) {
  return `<div class="faq" data-stagger>
    ${faqs.map((f) => `<details class="faq__item" data-reveal>
      <summary><span>${esc(f.q)}</span><span class="faq__plus" aria-hidden="true">${icon('plus')}</span></summary>
      <div class="faq__body"><p>${f.a}</p></div>
    </details>`).join('')}
  </div>`;
}

export function ctaBand({ title = 'Let us understand your business, and how we can <em>help.</em>', text = 'Tell us about your entities, your current filings and what is on your mind. A partner will respond.', label = 'Start a conversation', href = '/contact/' } = {}) {
  return `<!--md:skip--><section class="cta sheet sheet--dark" data-theme="dark">
    <div class="cta__orb" aria-hidden="true"></div>
    <div class="cta__arches" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((n) => `<i style="--n:${n}"></i>`).join('')}</div>
    <div class="wrap cta__inner">
      ${eyebrow('Talk to us')}
      <h2 class="h1 cta__title" data-split>${title}</h2>
      <p class="lede cta__text" data-reveal>${text}</p>
      <div class="cta__actions" data-reveal>
        ${btn(label, href, 'primary')}
        ${btn('See how we work', '/approach/', 'ghost', '')}
      </div>
    </div>
  </section><!--/md:skip-->`;
}

/* ---------- header / footer ---------- */
function header() {
  const svcMenu = `<div class="mega" data-menu-panel>
    <div class="mega__grid">
      ${services.map((s) => `<a class="mega__item" href="/services/${s.slug}/">${icon(s.icon)}<span><strong>${esc(s.title)}</strong><small>${esc(s.short)}</small></span></a>`).join('')}
    </div>
    <a class="mega__all" href="/services/"><span>All ${countWord(services.length)} practice areas</span>${icon('arrow-right')}</a>
  </div>`;
  const resMenu = `<div class="mega mega--narrow" data-menu-panel>
    <div class="mega__grid">
      ${RESOURCES.map((r) => `<a class="mega__item" href="${r.href}">${icon(r.icon)}<span><strong>${r.label}</strong><small>${r.text}</small></span></a>`).join('')}
    </div>
  </div>`;
  return `<a class="skip" href="#main">Skip to content</a>
<div class="progress" aria-hidden="true"><span data-progress></span></div>
<header class="site-header" data-header>
  <a class="brand" href="/" aria-label="The Bassein Consultancy, home">
    <span class="brand__mark">${mark()}</span>
    <span class="brand__name">The Bassein<br>Consultancy</span>
  </a>
  <nav class="nav" aria-label="Primary">
    <ul>
      ${NAV.map((n) => n.menu
        ? `<li class="nav__item has-menu" data-menu><a class="nav__link" href="${n.href}" aria-haspopup="true" aria-expanded="false" data-nav="${n.href}">${n.label}${icon('chevron-down')}</a>${n.menu === 'services' ? svcMenu : resMenu}</li>`
        : `<li class="nav__item"><a class="nav__link" href="${n.href}" data-nav="${n.href}">${n.label}</a></li>`).join('')}
    </ul>
  </nav>
  <div class="header-actions">
    <button class="pill-btn" type="button" data-search-open aria-label="Search the site">${icon('search')}<span class="pill-btn__label">Search</span><kbd>Ctrl K</kbd></button>
    <a class="btn btn--primary btn--sm header-cta" href="/contact/"><span>Get in touch</span></a>
    <button class="pill-btn menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" data-menu-toggle><span class="menu-toggle__bars" aria-hidden="true"><i></i><i></i></span><span class="sr-only">Menu</span></button>
  </div>
</header>
<!--md:skip-->
<div class="mobile-menu" id="mobile-menu" data-mobile-menu hidden>
  <nav class="mobile-menu__inner" aria-label="Mobile">
    <ul class="mobile-menu__main">
      ${[{ label: 'Home', href: '/' }, ...NAV.map((n) => (n.menu === 'resources' ? { label: 'Compliance calendar', href: '/compliance-calendar/' } : n)), { label: 'Contact', href: '/contact/' }].map((n, i) => `<li style="--i:${i}"><a href="${n.href}"><span>${n.label}</span>${icon('arrow-up-right')}</a></li>`).join('')}
    </ul>
    <div class="mobile-menu__cols">
      <div><p class="eyebrow">Practice areas</p><ul>${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.title)}</a></li>`).join('')}</ul></div>
      <div><p class="eyebrow">Resources</p><ul>${RESOURCES.map((r) => `<li><a href="${r.href}">${r.label}</a></li>`).join('')}<li><a href="/industries/">Industries</a></li><li><a href="/careers/">Careers</a></li></ul></div>
    </div>
  </nav>
</div>
<dialog class="search" data-search aria-label="Search the site">
  <form method="dialog" class="search__box" role="search">
    <label class="search__field">${icon('search')}<span class="sr-only">Search</span>
      <input type="search" name="q" placeholder="Search services, insights, glossary…" autocomplete="off" spellcheck="false" data-search-input>
    </label>
    <button class="search__close" type="submit" aria-label="Close search">Esc</button>
  </form>
  <div class="search__results" data-search-results role="listbox" aria-label="Search results"></div>
  <p class="search__hint"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></p>
</dialog>
<!--/md:skip-->`;
}

function footer(cfg) {
  const f = cfg.firm;
  const addr = [f.address.street, f.address.locality, f.address.region, f.address.postalCode].filter(Boolean).join(', ');
  const contactBits = [
    f.phone ? `<li>${icon('phone')}<a href="tel:${esc(String(f.phone).replace(/[^+\d]/g, ''))}">${esc(f.phone)}</a></li>` : '',
    f.email ? `<li>${icon('mail')}<a href="mailto:${esc(f.email)}">${esc(f.email)}</a></li>` : '',
    addr ? `<li>${icon('pin')}<span>${esc(addr)}</span></li>` : ''
  ].filter(Boolean).join('');
  const social = Object.entries(cfg.social || {}).filter(([, v]) => v).map(([k, v]) => `<a href="${esc(v)}" rel="noopener noreferrer me" target="_blank">${k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1)}</a>`).join('');
  return `<footer class="site-footer sheet--dark" data-theme="dark">
  <div class="flare" aria-hidden="true"></div>
  <div class="wrap">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="brand brand--lg" href="/" aria-label="The Bassein Consultancy, home">
          <span class="brand__mark">${mark()}</span>
          <span class="brand__name">The Bassein<br>Consultancy</span>
        </a>
        <p class="footer__desc">Chartered Accountants. Direct and indirect tax, corporate compliance, accounting and advisory, led by partners from the first meeting to the final sign-off.</p>
        ${contactBits ? `<ul class="footer__contact">${contactBits}</ul>` : `<p class="footer__contact-link">${linkArrow('Contact the firm', '/contact/')}</p>`}
        ${social ? `<p class="footer__social">${social}</p>` : ''}
      </div>
      <nav class="footer__col" aria-label="Practice areas">
        <p class="eyebrow">Practice areas</p>
        <ul>${services.map((s) => `<li><a href="/services/${s.slug}/">${esc(s.title)}</a></li>`).join('')}</ul>
      </nav>
      <nav class="footer__col" aria-label="Firm">
        <p class="eyebrow">Firm</p>
        <ul>
          <li><a href="/about/">About</a></li>
          <li><a href="/approach/">Approach</a></li>
          <li><a href="/who-we-serve/">Who we serve</a></li>
          <li><a href="/industries/">Industries</a></li>
          <li><a href="/careers/">Careers</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </nav>
      <nav class="footer__col" aria-label="Resources">
        <p class="eyebrow">Resources</p>
        <ul>
          <li><a href="/insights/">Insights</a></li>
          <li><a href="/compliance-calendar/">Compliance calendar</a></li>
          <li><a href="/regulatory-tracker/">Regulatory tracker</a></li>
          <li><a href="/tools/">Tools</a></li>
          <li><a href="/glossary/">Glossary</a></li>
          <li><a href="/faq/">FAQs</a></li>
        </ul>
      </nav>
    </div>
    <p class="footer__word" aria-hidden="true">${smear('Bassein')}</p>
    <p class="footer__disclaimer">This website is provided for information only, in line with the ICAI Code of Ethics. It is not an offer, a solicitation or professional advice. Regulatory dates and figures are as published at the time of writing; verify against the latest notifications before relying on them.</p>
    <div class="footer__bottom">
      <p>© ${cfg.year} The Bassein Consultancy, Chartered Accountants.${f.icaiFrn ? ` ICAI Firm Registration No. ${esc(f.icaiFrn)}.` : ''}</p>
      <ul>
        <li><a href="/privacy/">Privacy</a></li>
        <li><a href="/disclaimer/">Disclaimer</a></li>
        <li><a href="/sitemap/">Sitemap</a></li>
        <li><a href="/feed.xml">RSS</a></li>
        <li><a href="/llms.txt">llms.txt</a></li>
      </ul>
    </div>
  </div>
</footer>
<button class="to-top" type="button" data-to-top aria-label="Back to top" hidden>${icon('arrow-down')}</button>`;
}

/* ---------- structured data ---------- */
export function orgSchema(cfg) {
  const f = cfg.firm;
  const url = cfg.siteUrl;
  const hasAddr = f.address.street || f.address.locality;
  const o = {
    '@type': 'AccountingService',
    '@id': `${url}/#organization`,
    name: cfg.name,
    alternateName: cfg.shortName,
    description: cfg.tagline,
    url: `${url}/`,
    logo: { '@type': 'ImageObject', url: `${url}/assets/img/icon-512.png`, width: 512, height: 512 },
    image: `${url}/assets/img/og/default.jpg`,
    slogan: 'Partner-led, from first meeting to final sign-off',
    areaServed: { '@type': 'Country', name: 'India' },
    knowsAbout: ['Income tax', 'Goods and Services Tax', 'Corporate compliance', 'Accounting', 'Virtual CFO', 'Business valuation', 'Due diligence', 'FEMA', 'NRI taxation', 'Internal controls', 'Forensic accounting'],
    memberOf: { '@type': 'Organization', name: 'The Institute of Chartered Accountants of India', url: 'https://www.icai.org/' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Practice areas',
      itemListElement: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: `${url}/services/${s.slug}/` } }))
    }
  };
  if (f.phone) o.telephone = f.phone;
  if (f.email) o.email = f.email;
  if (f.established) o.foundingDate = String(f.established);
  if (hasAddr) o.address = { '@type': 'PostalAddress', streetAddress: f.address.street || undefined, addressLocality: f.address.locality || undefined, addressRegion: f.address.region || undefined, postalCode: f.address.postalCode || undefined, addressCountry: f.address.country || 'IN' };
  if (f.hours) o.openingHours = f.hours;
  const same = Object.values(cfg.social || {}).filter(Boolean);
  if (same.length) o.sameAs = same;
  if (cfg.showPeople && cfg.people?.length) o.employee = cfg.people.map((p) => ({ '@type': 'Person', name: p.name, ...(p.role ? { jobTitle: p.role } : {}), ...(p.photo ? { image: cfg.siteUrl + p.photo } : {}) }));
  return o;
}

export function breadcrumbSchema(cfg, page) {
  const items = [{ label: 'Home', href: '/' }, ...(page.crumbs || [])];
  return {
    '@type': 'BreadcrumbList',
    '@id': `${cfg.siteUrl}${page.path}#breadcrumb`,
    itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: `${cfg.siteUrl}${c.href || page.path}` }))
  };
}

export const faqSchema = (cfg, page, faqs) => ({
  '@type': 'FAQPage',
  '@id': `${cfg.siteUrl}${page.path}#faq`,
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') } }))
});

/* ---------- page shell ---------- */
export function layout({ cfg, page, body, assets }) {
  const url = cfg.siteUrl + page.path;
  // Brand suffix only when the whole title still fits in a search result (about 65 characters).
  const base = page.seoTitle || page.title;
  const title = page.path === '/' || `${base} | ${cfg.name}`.length > 65 ? base : `${base} | ${cfg.name}`;
  const ogImage = `${cfg.siteUrl}/assets/img/og/${page.og || 'default'}.jpg`;
  const robots = page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const graph = [
    orgSchema(cfg),
    { '@type': 'WebSite', '@id': `${cfg.siteUrl}/#website`, url: `${cfg.siteUrl}/`, name: cfg.name, description: cfg.tagline, inLanguage: cfg.language, publisher: { '@id': `${cfg.siteUrl}/#organization` } },
    {
      '@type': page.schemaType || 'WebPage', '@id': `${url}#webpage`, url, name: page.title, description: page.description,
      isPartOf: { '@id': `${cfg.siteUrl}/#website` }, about: { '@id': `${cfg.siteUrl}/#organization` }, inLanguage: cfg.language,
      dateModified: page.updated, ...(page.crumbs?.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
      primaryImageOfPage: { '@type': 'ImageObject', url: ogImage }
    },
    ...(page.crumbs?.length ? [breadcrumbSchema(cfg, page)] : []),
    ...(page.schema || [])
  ];
  const jsonld = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html lang="${cfg.language}" data-page="${page.id}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${robots}">
${page.is404 ? '' : `<link rel="canonical" href="${url}">`}
<meta name="author" content="${esc(cfg.name)}">
<meta name="theme-color" content="#05060f">
<meta name="color-scheme" content="light">
<meta property="og:type" content="${page.ogType || 'website'}">
<meta property="og:site_name" content="${esc(cfg.name)}">
<meta property="og:locale" content="en_IN">
<meta property="og:title" content="${esc(page.ogTitle || page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(page.ogTitle || page.title)} — ${esc(cfg.name)}, Chartered Accountants">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.ogTitle || page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${ogImage}">
${page.ogType === 'article' ? `<meta property="article:published_time" content="${page.date}T09:00:00+05:30">\n<meta property="article:modified_time" content="${page.updated}T09:00:00+05:30">\n<meta property="article:section" content="${esc(page.category || '')}">` : ''}
${cfg.googleSiteVerification ? `<meta name="google-site-verification" content="${esc(cfg.googleSiteVerification)}">` : ''}
${cfg.bingSiteVerification ? `<meta name="msvalidate.01" content="${esc(cfg.bingSiteVerification)}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
${page.is404 ? '' : `<link rel="alternate" type="text/markdown" href="${page.path}index.md" title="Markdown version of this page">`}
<link rel="alternate" type="application/rss+xml" href="/feed.xml" title="${esc(cfg.name)} — Insights">
<link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
<link rel="preload" href="/assets/fonts/mona-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css?v=${assets.css}">
<script>document.documentElement.classList.add('js');</script>
<script type="application/ld+json">${jsonld}</script>
</head>
<body>
${header()}
<main id="main" tabindex="-1">
${body}
</main>
${footer(cfg)}
<script src="/assets/js/main.js?v=${assets.js}" defer></script>
<script src="/assets/js/gl.js?v=${assets.gl}" defer></script>
${(page.scripts || []).map((s) => `<script src="/assets/js/${s}.js?v=${assets[s] || assets.js}" defer></script>`).join('\n')}
</body>
</html>
`;
}
