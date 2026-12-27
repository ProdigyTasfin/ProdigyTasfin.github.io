/* Sends the question form (about.html) and the idea form (app-ideas/). A free Cloudflare Turnstile check keeps bots out; it loads only when someone uses a form. If sending fails, the visitor keeps the text and gets an email link. */
(() => {
  const ENDPOINT = 'https://nextflow-ask.nextflowapps.workers.dev/';
  const MAIL = 'support@nextflow-apps.com';
  const SITE_KEY = '0x4AAAAAAHEZmt7mGT2EnKPy';
  let api;
  const load = () => api || (api = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.onload = () => (window.turnstile ? ok(window.turnstile) : no(new Error('check'))); s.onerror = () => { api = null; no(new Error('check')); };
    document.head.append(s);
  }));
  document.querySelectorAll('form[data-ask]').forEach((form) => {
    const opened = Date.now(), id = crypto.randomUUID ? crypto.randomUUID() : String(opened) + Math.random().toString(16).slice(2);
    const status = form.querySelector('.ask-status'), button = form.querySelector('button[type=submit]');
    const box = document.createElement('div'); box.className = 'ask-check'; button.before(box);
    let widget, token = '', waiting = null;
    const settle = (value) => { token = value; if (waiting && value) { waiting(value); waiting = null; } };
    const start = () => load().then((t) => {
      if (widget !== undefined) return;
      widget = t.render(box, { sitekey: SITE_KEY, action: 'ask', appearance: 'interaction-only', callback: settle, 'expired-callback': () => { token = ''; t.reset(widget); }, 'error-callback': () => { token = ''; return true; } });
    });
    const passed = async () => {
      await start();
      if (token) return token;
      return new Promise((ok, no) => { waiting = ok; setTimeout(() => { waiting = null; no(new Error('check')); }, 45000); });
    };
    form.addEventListener('focusin', () => { start().catch(() => {}); }, { once: true });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      const f = form.elements, kind = form.dataset.ask, message = f.message.value.trim();
      if (message.length < 10) { status.textContent = 'Please write a little more, so we can understand it.'; f.message.focus(); return; }
      const data = { kind, message, name: f.name.value.trim(), email: f.email.value.trim(), website: f.website.value, ms: Date.now() - opened, id };
      button.disabled = true; status.textContent = 'Sending…';
      try {
        data.token = await passed();
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: stop.signal });
        clearTimeout(timer);
        if (!r.ok) throw new Error(String(r.status));
        form.querySelectorAll('label, .pt-fields, .ask-note, .ask-check, button').forEach((el) => { el.hidden = true; el.style.display = 'none'; });
        status.textContent = kind === 'problem'
          ? 'Thank you. Your problem reached us, and we will think it through.' + (data.email ? ' We will write to you if we have a question or an answer.' : '')
          : 'Thank you. Your question reached us. We will answer at ' + data.email + '.';
      } catch (error) {
        const link = document.createElement('a');
        link.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(kind === 'problem' ? 'A problem I have' : 'A question for NextFlow Apps') + '&body=' + encodeURIComponent(message.slice(0, 1500));
        link.textContent = 'send it by email';
        if (error.message === '429') status.textContent = 'Several messages already came from your connection. Please try again later, or email ' + MAIL + '.';
        else status.replaceChildren('It did not send. Your text is still here. Please try again, or ', link, '.');
        token = ''; if (widget !== undefined) window.turnstile.reset(widget);
        button.disabled = false;
      }
    });
  });
})();
