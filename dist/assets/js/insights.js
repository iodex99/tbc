/* Insights index filters, article table-of-contents scroll-spy, copy link, glossary filter. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ----- article list: topic chips + text filter ----- */
  const grid = $('[data-posts]');
  if (grid) {
    const cards = $$('.post-card', grid), chips = $$('[data-post-filter]'), search = $('[data-post-search]'), empty = $('[data-posts-empty]');
    let cat = 'all';
    const apply = () => {
      const q = (search.value || '').trim().toLowerCase();
      let shown = 0;
      cards.forEach((c) => {
        const ok = (cat === 'all' || c.dataset.category === cat) && (!q || c.textContent.toLowerCase().includes(q));
        c.classList.toggle('is-off', !ok);
        if (ok) { shown++; c.classList.add('is-in'); c.removeAttribute('data-reveal'); }
      });
      empty.hidden = shown > 0;
    };
    const setCat = (c) => { cat = c; chips.forEach((b) => { const on = b.dataset.postFilter === c; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); }); apply(); };
    chips.forEach((b) => b.addEventListener('click', () => setCat(b.dataset.postFilter)));
    search.addEventListener('input', apply);
    const reset = $('[data-posts-reset]');
    if (reset) reset.addEventListener('click', () => { search.value = ''; setCat('all'); });
  }

  /* ----- article: scroll-spy for the table of contents ----- */
  const toc = $('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    const links = new Map($$('a', toc).map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
    const heads = [...links.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const setActive = (id) => links.forEach((a, k) => a.classList.toggle('is-active', k === id));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-15% 0px -70% 0px' });
    heads.forEach((h) => io.observe(h));
  }

  /* ----- copy link ----- */
  $$('[data-copy-link]').forEach((btn) => btn.addEventListener('click', async () => {
    const label = $('span', btn), old = label.textContent;
    try { await navigator.clipboard.writeText(location.href.split('#')[0]); label.textContent = 'Link copied'; }
    catch (_) { label.textContent = 'Copy failed'; }
    setTimeout(() => (label.textContent = old), 1800);
  }));

  /* ----- glossary filter ----- */
  const gs = $('[data-gloss-search]');
  if (gs) {
    const groups = $$('.gloss__group'), empty = $('[data-gloss-empty]');
    gs.addEventListener('input', () => {
      const q = gs.value.trim().toLowerCase();
      let total = 0;
      groups.forEach((g) => {
        let n = 0;
        $$('.gloss__item', g).forEach((it) => { const ok = !q || it.textContent.toLowerCase().includes(q); it.classList.toggle('is-off', !ok); if (ok) n++; });
        g.classList.toggle('is-off', n === 0);
        total += n;
      });
      empty.hidden = total > 0;
    });
  }
})();
