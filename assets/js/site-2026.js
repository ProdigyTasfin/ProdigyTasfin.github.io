/* Shared interaction: site finder, app screens, section links and FAQ filter. Nothing is stored or sent. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text || '' });
  const words = (s) => s.toLowerCase().normalize('NFC').split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  const filler = new Set('a an and at do does for how i in is it my of on or the to what when while with can android phone app'.split(' '));
  const terms = (q) => { const all = words(q), main = all.filter((w) => !filler.has(w)); return main.length ? main : all; };

  const trigger = $('[data-find]');
  if (trigger && window.HTMLDialogElement) {
    let index, box, input, list, status;
    const show = () => {
      const q = terms(input.value);
      const ranked = index.map((x) => { const title = x.t.toLowerCase(), all = (x.t + ' ' + x.d + ' ' + (x.k || '')).toLowerCase(); return { x, n: q.reduce((s, w) => s + (title.includes(w) ? 3 : all.includes(w) ? 2 : 0), 0), hits: q.filter((w) => all.includes(w)).length }; });
      const most = Math.max(0, ...ranked.map((r) => r.hits));
      const found = q.length ? ranked.filter((r) => most && r.hits === most).sort((a, b) => b.n - a.n).slice(0, 12).map((r) => r.x) : index.filter((x) => x.s);
      list.replaceChildren(...found.map((x) => { const li = make('li'), a = make('a'); a.href = x.u; a.append(make('strong', x.t), make('span', x.d)); li.append(a); return li; }));
      status.textContent = !q.length ? 'Common problems' : found.length ? found.length + (found.length === 1 ? ' answer' : ' answers') : 'Nothing matches that. Try fewer words, or write to us from the support page.';
    };
    const build = () => {
      box = make('dialog'); box.className = 'nf-find'; box.setAttribute('aria-labelledby', 'nf-find-title');
      const head = make('div'), title = make('h2', 'What do you need?'), close = make('button', 'Close');
      head.className = 'nf-find-head'; title.id = 'nf-find-title'; close.type = 'button'; close.addEventListener('click', () => box.close()); head.append(title, close);
      input = make('input'); input.type = 'search'; input.placeholder = 'music stops when I lock my phone'; input.autocomplete = 'off'; input.setAttribute('aria-label', 'Search answers, guides and apps');
      status = make('p'); status.className = 'nf-find-status'; status.setAttribute('role', 'status'); list = make('ul');
      input.addEventListener('input', show);
      input.addEventListener('keydown', (e) => { const first = $('a', list); if (first && e.key === 'ArrowDown') { e.preventDefault(); first.focus(); } if (first && e.key === 'Enter' && input.value.trim()) first.click(); });
      list.addEventListener('keydown', (e) => { if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const links = $$('a', list), i = links.indexOf(document.activeElement); e.preventDefault(); if (e.key === 'ArrowUp' && i === 0) input.focus(); else links[Math.max(0, Math.min(links.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus(); });
      list.addEventListener('click', (e) => { if (e.target.closest('a')) box.close(); });
      box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
      box.append(head, input, status, list); document.body.append(box);
    };
    const open = async () => {
      try { if (!index) { const r = await fetch('/assets/data/site-index.json'); if (!r.ok) throw new Error(); index = await r.json(); } } catch (_) { location.href = trigger.href; return; }
      if (!box) build();
      input.value = ''; show(); if (!box.open) box.showModal(); input.focus();
    };
    trigger.setAttribute('role', 'button'); trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(); });
    trigger.addEventListener('keydown', (e) => { if (e.key === ' ') { e.preventDefault(); open(); } });
    document.addEventListener('keydown', (e) => { if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,textarea,select,dialog,[contenteditable]')) { e.preventDefault(); open(); } });
  }

  const screens = $('[data-screens]');
  if (screens) {
    const main = $('.nf-screens-stage>img', screens), caption = $('.nf-screens-caption', screens), tabs = $$('.nf-screens-tabs button', screens);
    const pick = (b) => { main.src = b.dataset.src; main.alt = b.dataset.alt; caption.textContent = b.dataset.title; tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === b))); };
    tabs.forEach((b, i) => { b.addEventListener('click', () => pick(b)); b.addEventListener('keydown', (e) => { const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); const n = tabs[(i + step + tabs.length) % tabs.length]; pick(n); n.focus(); }); });
  }

  const jump = $('.nf-jump');
  if (jump) {
    const bar = $('.container', jump), links = $$('a', jump), marks = links.map((a) => ({ a, el: document.getElementById(a.hash.slice(1)) })).filter((m) => m.el);
    let queued = false, now;
    const update = () => { queued = false; let hit; marks.forEach((m) => { if (m.el.getBoundingClientRect().top < 180) hit = m.a; }); if (hit === now) return; now = hit; links.forEach((a) => { if (a === hit) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); if (hit) bar.scrollTo({ left: hit.offsetLeft - bar.offsetLeft - 60 }); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true }); update();
  }

  const faq = $('.page-product .faq'), questions = faq ? $$('details', faq) : [];
  if (questions.length > 7) {
    const wrap = make('div'), label = make('label', 'Search these questions'), input = make('input'), note = make('p');
    wrap.className = 'faq-filter'; input.type = 'search'; input.id = 'faq-filter-input'; label.htmlFor = input.id; note.setAttribute('role', 'status');
    wrap.append(label, input, note); questions[0].parentElement.before(wrap);
    input.addEventListener('input', () => { const q = terms(input.value); let n = 0; questions.forEach((d) => { const t = d.textContent.toLowerCase(); d.hidden = !q.every((w) => t.includes(w)); if (!d.hidden) n += 1; }); note.textContent = q.length ? n ? n + (n === 1 ? ' question' : ' questions') : 'No question matches. Try one word, such as “free”.' : ''; });
  }
  const reveal = () => { const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d && d.matches('details')) { d.hidden = false; d.open = true; d.scrollIntoView(); } };
  addEventListener('hashchange', reveal); reveal();

  // Show dated notes only while they are true.
  $$('[data-show-from]').forEach((el) => { const now = Date.now(); el.hidden = now < Date.parse(el.dataset.showFrom) || now >= Date.parse(el.dataset.showUntil); });
})();
