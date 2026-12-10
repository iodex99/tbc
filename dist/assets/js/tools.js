/* GST and advance-tax calculators. Everything runs in the browser; nothing is sent anywhere. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const num = (v) => { const n = parseFloat(String(v).replace(/[^\d.]/g, '')); return Number.isFinite(n) ? n : 0; };
  const inr = (n, d = 2) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
  const group = (n) => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const pct = (n) => `${Number(n.toFixed(2))}%`;
  const tidy = (input) => input.addEventListener('blur', () => { const n = num(input.value); input.value = n ? group(n) : ''; });

  /* ----- GST ----- */
  const gst = $('[data-gst]');
  if (gst) {
    const out = $('[data-gst-out]');
    const o = (k) => $(`[data-o="${k}"]`, out);
    const calc = () => {
      const f = new FormData(gst);
      const amount = num(f.get('amount'));
      const custom = f.get('rate') === 'custom';
      $('[data-custom-rate]', gst).hidden = !custom;
      const rate = Math.min(100, custom ? num(f.get('custom')) : num(f.get('rate')));
      const net = f.get('mode') === 'add' ? amount : (amount * 100) / (100 + rate);
      const tax = (net * rate) / 100;
      const inter = f.get('supply') === 'inter';
      o('net').textContent = inr(net);
      o('half').textContent = o('half2').textContent = pct(rate / 2);
      o('full').textContent = pct(rate);
      o('cgst').textContent = o('sgst').textContent = inr(tax / 2);
      o('igst').textContent = inr(tax);
      o('gross').textContent = inr(net + tax);
      $('[data-row="cgst"]', out).hidden = $('[data-row="sgst"]', out).hidden = inter;
      $('[data-row="igst"]', out).hidden = !inter;
    };
    gst.addEventListener('input', calc);
    gst.addEventListener('change', calc);
    gst.addEventListener('submit', (e) => e.preventDefault());
    $$('input[type="text"]', gst).forEach(tidy);
    calc();
    const copy = $('[data-copy-result]');
    if (copy) copy.addEventListener('click', async () => {
      const text = $$('div:not([hidden])', out).map((d) => `${$('dt', d).textContent.trim().replace(/\s+/g, ' ')}: ${$('dd', d).textContent.trim()}`).join('\n');
      const label = $('span', copy), old = label.textContent;
      try { await navigator.clipboard.writeText(text); label.textContent = 'Copied'; } catch (_) { label.textContent = 'Copy failed'; }
      setTimeout(() => (label.textContent = old), 1800);
    });
  }

  /* ----- advance tax ----- */
  const at = $('[data-advtax]');
  if (at) {
    const headline = $('[data-at-headline]'), body = $('[data-at-table] tbody'), note = $('[data-at-note]');
    const schedule = [['15 June', 0.15], ['15 September', 0.45], ['15 December', 0.75], ['15 March', 1]];
    const calc = () => {
      const f = new FormData(at);
      const tax = num(f.get('tax')), tds = num(f.get('tds'));
      const net = Math.max(0, Math.round(tax - tds));
      const presumptive = f.get('presumptive') === 'on';
      const due = net >= 10000;
      headline.innerHTML = `Advance tax payable: <strong>${inr(due ? net : 0, 0)}</strong>`;
      let prev = 0;
      const rows = (presumptive ? [['15 March', 1]] : schedule).map(([date, p]) => {
        const cum = due ? Math.round(net * p) : 0, pay = cum - prev; prev = cum;
        return `<tr><td>${date}</td><td>${inr(cum, 0)} <small>${Math.round(p * 100)}%</small></td><td>${inr(pay, 0)}</td></tr>`;
      });
      body.innerHTML = rows.join('');
      note.textContent = !tax ? 'Enter your estimated tax for the year to see the schedule.'
        : !due ? `Tax after TDS is ${inr(net, 0)}, which is below ₹10,000, so advance tax is not required. Any balance is paid as self-assessment tax with the return.`
        : presumptive ? 'Presumptive scheme: the whole amount is due in one instalment by 15 March.'
        : 'Percentages are cumulative. Re-estimate before each due date and adjust the next instalment.';
    };
    at.addEventListener('input', calc);
    at.addEventListener('change', calc);
    at.addEventListener('submit', (e) => e.preventDefault());
    $$('input[type="text"]', at).forEach(tidy);
    calc();
  }
})();
