/* Compliance calendar: category filters, current-month highlight. Requires main.js (window.TBC). */
(() => {
  'use strict';
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const months = $$('[data-month]');
  if (!months.length) return;

  const now = new Date();
  months.forEach((m) => {
    const isCurrent = Number(m.dataset.month) === now.getMonth() + 1;
    m.classList.toggle('is-current', isCurrent);
    const badge = m.querySelector('.month__now');
    if (badge) badge.hidden = !isCurrent;
    if (isCurrent) $$('.month__items li', m).forEach((li) => li.classList.toggle('is-past', Number(li.dataset.day) < now.getDate()));
  });

  const buttons = $$('[data-cal-filter]');
  function apply(filter) {
    buttons.forEach((b) => { const on = b.dataset.calFilter === filter; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
    months.forEach((m) => {
      let visible = 0;
      $$('.month__items li', m).forEach((li) => { const off = filter !== 'all' && li.dataset.cat !== filter; li.classList.toggle('is-off', off); if (!off) visible++; });
      m.classList.toggle('is-empty', visible === 0);
    });
    $$('.monthly--stack li').forEach((li) => { li.hidden = filter !== 'all' && li.dataset.cat !== filter; });
    if (window.TBC) $$('[data-next-list]').forEach((ol) => window.TBC.renderList(ol, filter));
  }
  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.calFilter)));
})();
