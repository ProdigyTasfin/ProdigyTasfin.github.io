/* Progressive enhancement: all guides and reach values are visible without JS. Searches run locally and collect no input. */
(() => {
  'use strict';
  const normalize = (value) => String(value).toLocaleLowerCase().normalize('NFKC').trim();
  const stop = new Set(['how','to','i','can','do','my','the','a','an','on','for','with','is','want','need']);
  const words = (value) => normalize(value).split(/[^\p{L}\p{N}\p{M}]+/u).filter((word) => word && !stop.has(word));
  const tools = document.querySelector('[data-solution-tools]');
  if (tools) {
    const input = document.getElementById('solution-search');
    const cards = [...document.querySelectorAll('[data-solution]')];
    const filters = [...tools.querySelectorAll('[data-solution-filter]')];
    const count = tools.querySelector('[data-solution-count]');
    const empty = document.querySelector('[data-solution-empty]');
    let category = 'all';
    function update() {
      const terms = words(input.value);
      let visible = 0;
      cards.forEach((card) => {
        const haystack = normalize(card.textContent + ' ' + card.dataset.keywords);
        const match = (category === 'all' || card.dataset.solution === category) && terms.every((word) => haystack.includes(word));
        card.hidden = !match;
        if (match) visible++;
      });
      filters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.solutionFilter === category)));
      count.textContent = visible + (visible === 1 ? ' solution found' : ' solutions found');
      empty.hidden = visible !== 0;
    }
    filters.forEach((button) => button.addEventListener('click', () => { category = button.dataset.solutionFilter; update(); }));
    input.addEventListener('input', update);
    tools.querySelector('[data-solution-reset]').addEventListener('click', () => { input.value = ''; category = 'all'; update(); input.focus(); });
    tools.hidden = false;
    update();
  }
  const reach = document.querySelector('[data-reach-tools]');
  if (reach) {
    const sort = document.getElementById('reach-sort');
    const search = document.getElementById('reach-filter');
    const body = document.querySelector('.nf-reach-table tbody');
    const rows = [...body.querySelectorAll('tr[data-country]')];
    const count = document.querySelector('[data-reach-count]');
    const empty = document.querySelector('[data-reach-empty]');
    const headers = [...document.querySelectorAll('[data-reach-header]')];
    function update() {
      const query = normalize(search.value);
      const key = sort.value;
      const sorted = rows.slice().sort((a,b) => key === 'name' ? a.dataset.country.localeCompare(b.dataset.country) : Number(b.dataset[key]) - Number(a.dataset[key]));
      let visible = 0;
      sorted.forEach((row) => {
        row.hidden = !normalize(row.dataset.country).includes(query);
        if (!row.hidden) visible++;
        body.appendChild(row);
      });
      headers.forEach((header) => { if (header.dataset.reachHeader === key) header.setAttribute('aria-sort','descending'); else header.removeAttribute('aria-sort'); });
      count.textContent = visible + (visible === 1 ? ' reported row' : ' reported rows') + ' of ' + rows.length;
      empty.hidden = visible !== 0;
    }
    sort.addEventListener('change', update);
    search.addEventListener('input', update);
    reach.querySelector('[data-reach-reset]').addEventListener('click', () => { search.value = ''; sort.value = 'visits'; update(); search.focus(); });
    reach.hidden = false;
    update();
  }
})();
