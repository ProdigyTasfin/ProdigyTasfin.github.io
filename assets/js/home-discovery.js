/* Progressive enhancement: all guides and reach values are visible without JS. Searches run locally and collect no input. */
(() => {
  'use strict';
  const normalize = (value) => String(value).toLocaleLowerCase().normalize('NFKC').trim();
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
