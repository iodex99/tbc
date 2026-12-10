/* Contact form: validation and delivery.
   Delivery order: data-endpoint (a form backend such as Formspree or Web3Forms) -> data-email (opens the visitor's
   mail app) -> neither configured (says so). Set these in site.config.json: formEndpoint / firm.email. */
(() => {
  'use strict';
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const say = (msg, kind) => { status.textContent = msg; status.className = `form__status${kind ? ' is-' + kind : ''}`; };

  const rules = {
    name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your name.'),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Please enter a valid email address.'),
    message: (v) => (v.trim().length >= 10 ? '' : 'Please tell us a little more (at least 10 characters).')
  };

  function check(input) {
    const rule = rules[input.name];
    if (!rule) return true;
    const field = input.closest('.field'), msg = rule(input.value);
    let err = field.querySelector('.field__error');
    field.classList.toggle('is-invalid', Boolean(msg));
    input.setAttribute('aria-invalid', String(Boolean(msg)));
    if (msg) {
      if (!err) { err = document.createElement('p'); err.className = 'field__error'; err.id = `${input.id}-error`; field.appendChild(err); input.setAttribute('aria-describedby', err.id); }
      err.textContent = msg;
    } else if (err) { err.remove(); input.removeAttribute('aria-describedby'); }
    return !msg;
  }
  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => check(input));
    input.addEventListener('input', () => { if (input.closest('.field').classList.contains('is-invalid')) check(input); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const inputs = Object.keys(rules).map((n) => form.elements[n]);
    const bad = inputs.filter((i) => !check(i));
    if (bad.length) { bad[0].focus(); say('Please correct the highlighted fields.', 'error'); return; }
    if (!form.elements.consent.checked) { form.elements.consent.focus(); say('Please tick the consent box so we can reply to you.', 'error'); return; }
    if (form.elements._gotcha.value) { say('Thank you. Your enquiry has been sent.', 'ok'); form.reset(); return; } // bot trap

    const endpoint = form.dataset.endpoint, email = form.dataset.email;
    const data = new FormData(form);
    data.delete('_gotcha');

    if (endpoint) {
      const button = form.querySelector('[type="submit"]');
      button.disabled = true; say('Sending…');
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
        if (!res.ok) throw new Error(String(res.status));
        form.reset(); say('Thank you. Your enquiry has been sent, and we will acknowledge it within one working day.', 'ok');
      } catch (_) {
        say('Sorry, the message could not be sent. Please try again, or contact the firm directly.', 'error');
      } finally { button.disabled = false; }
      return;
    }

    if (email) {
      const lines = [`Name: ${data.get('name')}`, `Organisation: ${data.get('organisation') || '-'}`, `Email: ${data.get('email')}`, `Phone: ${data.get('phone') || '-'}`, `I am: ${data.get('profile') || '-'}`, `Interested in: ${data.get('service') || '-'}`, '', String(data.get('message'))];
      location.href = `mailto:${email}?subject=${encodeURIComponent(`Website enquiry from ${data.get('name')}`)}&body=${encodeURIComponent(lines.join('\n'))}`;
      say('Your email app should open with the message ready to send.', 'ok');
      return;
    }

    say('This form is not connected to the firm’s inbox yet. Please check back shortly.', 'error');
  });
})();
