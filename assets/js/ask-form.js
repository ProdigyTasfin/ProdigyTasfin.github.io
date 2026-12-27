/* Sends the question form (about.html) and the problem form (support.html). If sending fails, the visitor keeps the text and gets an email link. */
(() => {
  const ENDPOINT = 'https://nextflow-ask.nextflowapps.workers.dev/';
  const MAIL = 'support@nextflow-apps.com';
  document.querySelectorAll('form[data-ask]').forEach((form) => {
    const opened = Date.now(), id = crypto.randomUUID ? crypto.randomUUID() : String(opened) + Math.random().toString(16).slice(2);
    const status = form.querySelector('.ask-status'), button = form.querySelector('button[type=submit]');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      const f = form.elements, kind = form.dataset.ask, message = f.message.value.trim();
      if (message.length < 10) { status.textContent = 'Please write a little more, so we can understand it.'; f.message.focus(); return; }
      const data = { kind, message, name: f.name.value.trim(), email: f.email.value.trim(), website: f.website.value, ms: Date.now() - opened, id };
      button.disabled = true; status.textContent = 'Sending…';
      try {
        const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 15000);
        const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: stop.signal });
        clearTimeout(timer);
        if (!r.ok) throw new Error(String(r.status));
        form.querySelectorAll('label, .pt-fields, .ask-note, button').forEach((el) => { el.hidden = true; el.style.display = 'none'; });
        status.textContent = kind === 'problem'
          ? 'Thank you. Your problem reached us, and we will think it through.' + (data.email ? ' We will write to you if we have a question or an answer.' : '')
          : 'Thank you. Your question reached us. We will answer at ' + data.email + '.';
      } catch (_) {
        const link = document.createElement('a');
        link.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(kind === 'problem' ? 'A problem I have' : 'A question for NextFlow Apps') + '&body=' + encodeURIComponent(message.slice(0, 1500));
        link.textContent = 'send it by email';
        status.replaceChildren('It did not send. Your text is still here. Please try again, or ', link, '.');
        button.disabled = false;
      }
    });
  });
})();
