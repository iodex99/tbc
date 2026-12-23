/* The Bassein Consultancy — site interactions. No dependencies.
   Everything here is progressive enhancement: the pages read fine with JavaScript off. */
(() => {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = doc.dataset.root || './';
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  doc.classList.add('js-ok');

  /* ---------- split headlines into masked words ---------- */
  function split(el) {
    let wi = 0, last = null; // last: the word just made, until a space or a line break follows it
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); last = null; return; }
            if (last) { last.textContent += part; return; } // "<em>changed</em>, and": the comma stays with its word
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'w__i'; i.style.setProperty('--wi', wi++); i.textContent = part;
            w.appendChild(i); frag.appendChild(w); last = i;
          });
          n.replaceWith(frag);
        } else if (n.nodeName === 'BR') last = null;
        else if (n.nodeType === 1) walk(n);
      });
    };
    el.setAttribute('aria-label', el.textContent.trim());
    walk(el);
    el.classList.add('is-split');
  }
  const splits = $$('[data-split]');
  splits.forEach(split);

  /* The heading gradient runs in one sweep across the heading, so each word needs to know which part of it to show:
     --a and --b are the word's left and right edge, as a percentage of the sweep (flat for the first third). */
  function tint() {
    const jobs = splits.map((el) => {
      const box = el.getBoundingClientRect(), words = $$('.w', el).map((w) => [w.firstChild, w.getBoundingClientRect()]);
      const left = Math.min(...words.map(([, r]) => r.left)), width = Math.max(box.width * 0.72, ...words.map(([, r]) => r.right - left));
      return words.map(([i, r]) => [i, (r.left - left) / width, (r.right - left) / width]);
    });
    const at = (p) => (clamp((p - 0.34) / 0.66) * 100).toFixed(1);
    jobs.forEach((words) => words.forEach(([i, a, b]) => { i.style.setProperty('--a', at(a)); i.style.setProperty('--b', at(b)); }));
  }
  tint();

  /* ---------- reveal on scroll ---------- */
  $$('[data-stagger]').forEach((group) => {
    $$('[data-reveal]', group).forEach((el, i) => el.style.setProperty('--i', i % 8));
  });
  const settle = (el) => {
    el.classList.add('is-in');
    if (el.hasAttribute('data-reveal')) {
      const delay = (parseFloat(getComputedStyle(el).getPropertyValue('--i')) || 0) * 75;
      setTimeout(() => { el.removeAttribute('data-reveal'); el.style.removeProperty('--i'); }, 1100 + delay);
    }
  };
  const revealables = $$('[data-reveal], [data-split], [data-wipe]');
  if (reduced || !('IntersectionObserver' in window)) revealables.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { settle(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach((el) => {
      const mode = el.getAttribute('data-reveal') || el.getAttribute('data-split');
      if (mode === 'load') requestAnimationFrame(() => setTimeout(() => settle(el), 120));
      else io.observe(el);
    });
  }

  /* ---------- count-up numbers ---------- */
  const counters = $$('[data-count]');
  if (counters.length && !reduced && 'IntersectionObserver' in window) {
    const fmt = (v, d) => v.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
    const co = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        const el = e.target, end = parseFloat(el.dataset.count), d = parseInt(el.dataset.decimals || '0', 10), t0 = performance.now(), dur = 1700;
        const tick = (t) => {
          const p = clamp((t - t0) / dur), eased = 1 - Math.pow(2, -10 * p);
          el.textContent = fmt(p >= 1 ? end : end * eased, d);
          if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = fmt(0, d);
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- scrub text: words light up with scroll ---------- */
  const scrubs = $$('[data-scrub]').map((el) => {
    if (reduced) return null;
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w) => `<span class="sw" aria-hidden="true">${esc(w)}</span>`).join(' ');
    return { el, words: $$('.sw', el), on: -1 };
  }).filter(Boolean);

  /* ---------- pinned horizontal process ---------- */
  let pin = null;
  function setupPin() {
    const sec = $('[data-pin]');
    if (!sec) return;
    const track = $('[data-pin-track]', sec);
    const enable = !reduced && matchMedia('(min-width: 1001px) and (min-height: 640px)').matches;
    sec.classList.toggle('is-pinned', enable);
    if (!enable) { track.style.transform = ''; sec.style.removeProperty('--pin-dist'); pin = null; $$('[data-step]', sec).forEach((s) => s.classList.remove('is-active')); return; }
    const dist = Math.max(0, Math.round(track.offsetWidth - sec.clientWidth));
    sec.style.setProperty('--pin-dist', dist + 'px');
    pin = { sec, track, dist, steps: $$('[data-step]', sec), bar: $('[data-pin-bar]', sec), active: -1 };
  }

  /* ---------- scroll loop ---------- */
  const header = $('[data-header]');
  const progress = $('[data-progress]');
  const toTop = $('[data-to-top]');
  const timelines = $$('[data-timeline]');
  const vsteps = $$('[data-vsteps]');
  let darkEls = [];
  const collectDark = () => { darkEls = $$('[data-theme="dark"]').filter((el) => !el.closest('[data-header]') && !el.closest('dialog')); };
  let lastY = scrollY, ticking = false, menuOpen = false;

  // the arch-shaped window that opens to the full screen; --g runs 0 -> 1 while the stage is pinned
  const gate = $('[data-gate]');
  if (gate && !reduced) gate.classList.add('is-live');
  const ribbons = reduced ? [] : $$('[data-ribbon]').map((el) => ({ el, track: el.firstElementChild }));

  // photographs: inner parallax, and two rows of sector photos that drift in opposite directions
  const parallax = reduced ? [] : $$('[data-parallax]');
  const reels = reduced ? [] : $$('[data-reel]').map((el) => { el.classList.add('is-driven'); return { el, rows: $$('[data-reel-track]', el) }; });

  function frame() {
    ticking = false;
    const y = scrollY, vh = innerHeight, max = Math.max(1, doc.scrollHeight - vh);
    if (progress) progress.style.transform = `scaleX(${clamp(y / max)})`;

    if (header) {
      header.classList.toggle('is-top', y < 24);
      const probe = (header.offsetHeight || 72) / 2;
      let over = 'light';
      if (menuOpen) over = 'dark';
      else for (const el of darkEls) {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom >= probe && r.width > innerWidth * 0.8) { over = 'dark'; break; }
      }
      if (header.dataset.over !== over) header.dataset.over = over;
      const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
      if (!menuOpen && !header.contains(document.activeElement)) {
        if (goingDown && y > 500) header.classList.add('is-hidden');
        else if (goingUp || y <= 500) header.classList.remove('is-hidden');
      }
    }
    if (toTop) toTop.hidden = y < vh * 1.2 || y > max - 90;

    timelines.forEach((t) => {
      const r = t.getBoundingClientRect();
      const fill = $('[data-timeline-fill]', t);
      if (fill) fill.parentElement.style.setProperty('--p', clamp((vh * 0.8 - r.top) / (r.height + vh * 0.3)).toFixed(4));
    });
    vsteps.forEach((t) => {
      const fill = $('[data-vsteps-fill]', t);
      if (!fill) return;
      const r = t.getBoundingClientRect();
      fill.parentElement.style.setProperty('--p', clamp((vh * 0.6 - r.top) / r.height).toFixed(4));
    });
    scrubs.forEach((s) => {
      const r = s.el.getBoundingClientRect();
      const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.42));
      const on = Math.round(p * s.words.length);
      if (on !== s.on) { s.words.forEach((w, i) => w.classList.toggle('on', i < on)); s.on = on; }
    });
    if (pin) {
      const r = pin.sec.getBoundingClientRect();
      // hold still for the first and last 6% of the pinned scroll so the section settles before it moves
      const p = pin.dist ? clamp((-r.top / pin.dist - 0.06) / 0.88) : 0;
      pin.track.style.transform = `translate3d(${(-p * pin.dist).toFixed(1)}px,0,0)`;
      if (pin.bar) pin.bar.parentElement.style.setProperty('--p', p.toFixed(4));
      const active = Math.min(pin.steps.length - 1, Math.floor(p * (pin.steps.length - 1) + 0.72));
      if (active !== pin.active) { pin.steps.forEach((s, i) => s.classList.toggle('is-active', i === active)); pin.active = active; }
    }
    parallax.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      el.style.setProperty('--py', `${(p * r.height * -0.07).toFixed(1)}px`);
    });
    reels.forEach(({ el, rows }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const p = clamp((vh - r.top) / (vh + r.height));
      rows.forEach((row, i) => {
        const range = Math.max(0, row.offsetWidth - el.clientWidth);
        const x = i % 2 ? -range * (1 - p) : -range * p;
        row.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      });
    });
    if (gate && !reduced) {
      const r = gate.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) gate.style.setProperty('--g', clamp(-r.top / Math.max(1, r.height - vh)).toFixed(4));
    }
    ribbons.forEach(({ el, track }) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      track.style.transform = `translate3d(${(-track.offsetWidth / 3 * clamp((vh - r.top) / (vh + r.height), 0, 1) - 40).toFixed(1)}px,0,0)`;
    });
    lastY = y;
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { setupPin(); tint(); onScroll(); }, 150); });
  collectDark(); setupPin(); frame();
  addEventListener('load', () => { setupPin(); frame(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { setupPin(); tint(); frame(); });

  if (toTop) toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  /* ---------- pointer effects ---------- */
  if (finePointer) {
    document.addEventListener('pointermove', (e) => {
      const t = e.target.closest && e.target.closest('.spot');
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`);
      t.style.setProperty('--my', `${e.clientY - r.top}px`);
      if (!reduced) {
        t.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 7).toFixed(2)}deg`);
        t.style.setProperty('--rx', `${(((e.clientY - r.top) / r.height - 0.5) * -7).toFixed(2)}deg`);
      }
    }, { passive: true });
    document.addEventListener('pointerout', (e) => {
      const t = e.target.closest && e.target.closest('.spot');
      if (t && !t.contains(e.relatedTarget)) { t.style.removeProperty('--rx'); t.style.removeProperty('--ry'); }
    }, { passive: true });

    if (!reduced) {
      // a photograph follows the pointer over the list of services
      const rows = $$('[data-peek]');
      if (rows.length) {
        const peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true');
        const imgs = rows.map((a) => { const i = new Image(); i.alt = ''; i.src = a.dataset.peek.replace(/^\//, root); peek.appendChild(i); return i; });
        document.body.appendChild(peek);
        let x = 0, y = 0, tx = 0, ty = 0, on = false;
        // it rides in the free space right of the scope column, leaning a little towards the pointer
        const aim = (e) => { const r = rows[0].getBoundingClientRect(); tx = r.right - 202 + (e.clientX - innerWidth / 2) * 0.012; ty = e.clientY; };
        const step = () => {
          x += (tx - x) * 0.14; y += (ty - y) * 0.14;
          peek.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${clamp((tx - x) * 0.05, -9, 9).toFixed(2)}deg)`;
          if (on || Math.abs(tx - x) + Math.abs(ty - y) > 0.5) requestAnimationFrame(step); else x = tx;
        };
        rows.forEach((a, k) => {
          a.addEventListener('pointerenter', (e) => {
            if (!on) { aim(e); x = tx; y = ty; on = true; requestAnimationFrame(step); }
            peek.classList.add('is-on'); imgs.forEach((i, n) => i.classList.toggle('is-on', n === k));
          });
          a.addEventListener('pointermove', aim, { passive: true });
          a.addEventListener('pointerleave', () => { on = false; peek.classList.remove('is-on'); });
        });
      }

      $$('[data-magnetic]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
          const r = el.getBoundingClientRect();
          el.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 12}px, ${((e.clientY - r.top) / r.height - 0.5) * 10}px)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
      });
      // the blurred end of the hero word leans away from the pointer
      const word = $('[data-drift="word"]');
      if (word) {
        const hero = word.closest('section'), tail = $('.smear', word);
        const lean = (x, y) => { tail.style.setProperty('--px', `${x}em`); tail.style.setProperty('--py', `${y}em`); };
        hero.addEventListener('pointermove', (e) => {
          const r = hero.getBoundingClientRect();
          lean((((e.clientX - r.left) / r.width - 0.5) * -0.07).toFixed(3), (((e.clientY - r.top) / r.height - 0.5) * -0.05).toFixed(3));
        }, { passive: true });
        hero.addEventListener('pointerleave', () => lean(0, 0));
      }
    }
  }

  /* ---------- night sky behind the motto ---------- */
  $$('[data-sky]').forEach((sky) => {
    if (reduced) return;
    // deterministic pseudo-random so the pattern is stable between visits
    let seed = 42; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const n = innerWidth < 700 ? 34 : 70;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i');
      s.style.cssText = `left:${(rnd() * 100).toFixed(2)}%;top:${(rnd() * 100).toFixed(2)}%;--s:${(1 + rnd() * 2.2).toFixed(1)}px;--d:${(3 + rnd() * 5).toFixed(1)}s;--dl:${(-rnd() * 6).toFixed(1)}s`;
      frag.appendChild(s);
    }
    sky.appendChild(frag);
  });

  /* ---------- navigation ---------- */
  const here = location.pathname.replace(/index\.html$/, '');
  $$('.nav__link').forEach((a) => {
    const item = a.closest('.nav__item');
    const paths = [a, ...$$('.mega a', item)].map((l) => l.pathname.replace(/index\.html$/, ''));
    const rootPath = new URL(root, location.href).pathname;
    if (paths.some((p) => p !== rootPath && (here === p || here.startsWith(p)))) a.setAttribute('aria-current', 'page');
  });
  $$('[data-menu]').forEach((li) => {
    const link = $('.nav__link', li);
    const set = (open) => { li.classList.toggle('is-open', open); link.setAttribute('aria-expanded', String(open)); };
    li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') link.setAttribute('aria-expanded', 'true'); });
    li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') set(false); });
    li.addEventListener('focusin', () => link.setAttribute('aria-expanded', 'true'));
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) set(false); });
    link.addEventListener('click', (e) => {
      if (matchMedia('(hover: none)').matches && !li.classList.contains('is-open')) { e.preventDefault(); $$('[data-menu].is-open').forEach((o) => o.classList.remove('is-open')); set(true); }
    });
    li.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); link.focus(); link.blur(); } });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-menu]')) $$('[data-menu].is-open').forEach((o) => { o.classList.remove('is-open'); $('.nav__link', o).setAttribute('aria-expanded', 'false'); }); });

  const mm = $('[data-mobile-menu]');
  const mt = $('[data-menu-toggle]');
  function setMenu(open) {
    if (!mm || !mt) return;
    menuOpen = open;
    mt.setAttribute('aria-expanded', String(open));
    doc.style.overflow = open ? 'hidden' : '';
    if (open) { mm.hidden = false; requestAnimationFrame(() => mm.classList.add('is-open')); header.classList.remove('is-hidden'); }
    else { mm.classList.remove('is-open'); setTimeout(() => { if (!menuOpen) mm.hidden = true; }, 360); }
    frame();
  }
  if (mt) {
    mt.addEventListener('click', () => setMenu(!menuOpen));
    mm.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) { setMenu(false); mt.focus(); } });
    matchMedia('(min-width: 1100px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });
  }

  /* ---------- search palette ---------- */
  const dlg = $('[data-search]');
  if (dlg && typeof dlg.showModal === 'function') {
    const input = $('[data-search-input]', dlg), list = $('[data-search-results]', dlg);
    let index = null, active = 0, items = [];
    const href = (u) => root + u.replace(/^\//, '');
    const load = () => index ? Promise.resolve(index) : fetch(root + 'search-index.json').then((r) => r.json()).then((j) => (index = j)).catch(() => (index = []));
    const mark = (text, terms) => {
      let out = esc(text);
      terms.forEach((t) => { if (t.length > 1) out = out.replace(new RegExp(`(${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>'); });
      return out;
    };
    function render() {
      const q = input.value.trim().toLowerCase();
      const terms = q.split(/\s+/).filter(Boolean);
      let results;
      if (!terms.length) results = (index || []).filter((e) => e.k === 'Service' || ['/compliance-calendar/', '/contact/', '/insights/'].includes(e.u)).slice(0, 11);
      else {
        results = (index || []).map((e) => {
          const t = e.t.toLowerCase(), d = e.d.toLowerCase(), k = e.k.toLowerCase();
          let score = 0;
          for (const term of terms) {
            let s = 0;
            if (t.includes(term)) s += t.startsWith(term) || new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t) ? 14 : 9;
            if (d.includes(term)) s += 3;
            if (k.includes(term)) s += 2;
            if (!s) return null;
            score += s;
          }
          if (e.k === 'Service') score += 3; else if (e.k === 'Insight' || e.k === 'Tool') score += 1;
          return { e, score };
        }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 12).map((r) => r.e);
      }
      active = 0;
      if (!results.length) { list.innerHTML = `<p class="search__empty">Nothing found for “${esc(input.value.trim())}”. Try “GST”, “payroll”, “NRI” or “advance tax”.</p>`; items = []; return; }
      list.innerHTML = (terms.length ? '' : '<p class="search__group">Suggestions</p>') + results.map((e, i) => `<a class="search__item${i === 0 ? ' is-active' : ''}" role="option" aria-selected="${i === 0}" href="${href(e.u)}"><span class="search__title">${mark(e.t, terms)}</span><span class="search__desc">${mark(e.d.slice(0, 140), terms)}</span><span class="search__kind">${esc(e.k)}</span></a>`).join('');
      items = $$('.search__item', list);
    }
    const move = (d) => {
      if (!items.length) return;
      items[active].classList.remove('is-active'); items[active].setAttribute('aria-selected', 'false');
      active = (active + d + items.length) % items.length;
      items[active].classList.add('is-active'); items[active].setAttribute('aria-selected', 'true');
      items[active].scrollIntoView({ block: 'nearest' });
    };
    const open = () => { if (dlg.open) return; if (menuOpen) setMenu(false); dlg.showModal(); input.value = ''; list.innerHTML = '<p class="search__empty">Loading…</p>'; load().then(render); input.focus(); };
    $$('[data-search-open]').forEach((b) => b.addEventListener('click', open));
    addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) { e.preventDefault(); dlg.open ? dlg.close() : open(); }
      else if (e.key === '/' && !typing && !dlg.open) { e.preventDefault(); open(); }
    });
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (items[active]) location.href = items[active].href; }
    });
    list.addEventListener('pointermove', (e) => { const it = e.target.closest('.search__item'); if (it && items.indexOf(it) !== active) move(items.indexOf(it) - active); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    // nudge Mac users to the right shortcut label
    if (/Mac|iPhone|iPad/.test(navigator.platform)) $$('[data-search-open] kbd').forEach((k) => (k.textContent = '⌘ K'));
  }

  /* ---------- upcoming statutory dates (home + calendar) ---------- */
  const calEl = $('#cal-data');
  if (calEl) {
    let data = null;
    try { data = JSON.parse(calEl.textContent); } catch (_) { /* ignore */ }
    if (data) {
      const cats = Object.fromEntries(data.categories.map((c) => [c.id, c.label]));
      const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
      const upcoming = (n, filter = 'all', from = today()) => {
        const out = [];
        for (let k = 0; k < 14; k++) {
          const d = new Date(from.getFullYear(), from.getMonth() + k, 1), y = d.getFullYear(), m = d.getMonth() + 1;
          data.monthly.forEach((it) => out.push({ date: new Date(y, m - 1, it.day), label: it.label, cat: it.cat }));
          const mo = data.months.find((x) => x.month === m);
          if (mo) mo.items.forEach((it) => out.push({ date: new Date(y, m - 1, it.day), label: it.label.replace(/\*/g, ''), cat: it.cat, isNew: it.isNew }));
        }
        return out.filter((e) => e.date >= from && (filter === 'all' || e.cat === filter)).sort((a, b) => a.date - b.date).slice(0, n);
      };
      const inDays = (d, from = today()) => { const n = Math.round((d - from) / 864e5); return { n, text: n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days` }; };
      const renderList = (ol, filter = 'all') => {
        const n = parseInt(ol.dataset.nextList, 10) || 5;
        ol.innerHTML = upcoming(n, filter).map((e) => {
          const w = inDays(e.date);
          return `<li><span class="next-list__date"><b>${e.date.getDate()}</b>${MON[e.date.getMonth()]} ${e.date.getFullYear()}</span><span class="next-list__label">${esc(e.label)}<small>${esc(cats[e.cat] || '')}</small></span><span class="next-list__in${w.n <= 7 ? ' is-soon' : ''}">${w.text}</span></li>`;
        }).join('');
      };
      $$('[data-next-list]').forEach((ol) => renderList(ol));
      const one = $('[data-next-one-value]');
      if (one) { const e = upcoming(1)[0]; if (e) one.textContent = `${e.date.getDate()} ${MON[e.date.getMonth()]} · ${e.label} · ${inDays(e.date).text.toLowerCase()}`; }
      window.TBC = { data, upcoming, renderList, today };
    }
  }
})();
