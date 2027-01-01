/* Homepage problem finder and 2026 proof explorer. Everything here enhances content that is already in the HTML. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const finder = $('[data-finder]');
  if (finder) {
    const input = $('input', finder), items = $$('.finder-item', finder), topics = $$('[data-topic]', finder);
    const count = $('[data-finder-count]', finder), empty = $('[data-finder-empty]', finder);
    const filler = new Set('a an and at do does for how i in is it my of on or the to when while with android phone app'.split(' '));
    const texts = items.map((d) => plain(d.textContent + ' ' + d.dataset.words));
    let topic = 'all';
    const update = () => {
      const all = plain(input.value).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
      const words = all.filter((w) => !filler.has(w));
      const scores = texts.map((t) => words.filter((w) => t.includes(w)).length);
      const best = Math.max(0, ...scores);
      let shown = 0;
      items.forEach((d, i) => {
        // Keep the closest matches, so a full sentence still finds an answer.
        const match = !words.length || (best > 0 && scores[i] === best);
        d.hidden = !(match && (topic === 'all' || d.dataset.group === topic));
        if (!d.hidden) shown += 1;
      });
      count.textContent = shown + (shown === 1 ? ' answer' : ' answers');
      empty.hidden = shown > 0;
    };
    input.addEventListener('input', update);
    topics.forEach((b) => b.addEventListener('click', () => {
      topic = b.dataset.topic;
      topics.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      update();
    }));
    $('[data-finder-tools]', finder).hidden = false;
    update();
  }

  const people = $('[data-people]');
  if (people) {
    const buttons = $$('[data-group-key]');
    buttons.forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(on && x === b)));
      if (on) people.dataset.active = b.dataset.groupKey; else delete people.dataset.active;
      $$('i', people).forEach((dot) => dot.classList.toggle('is-on', on && dot.dataset.group === b.dataset.groupKey));
    }));
    $('.people-key').hidden = false;
  }
})();
