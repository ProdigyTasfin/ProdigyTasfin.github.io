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

  const lookup = $('[data-country-finder]');
  if (lookup) {
    const seen = {"United States": 35041, "India": 10780, "United Kingdom": 6456, "Canada": 3937, "Philippines": 3474, "Australia": 3329, "Indonesia": 2368};
    const downloads = {"India": 27.6, "United States": 25.4, "Bangladesh": 10.0, "Pakistan": 4.1, "Brazil": 3.6, "Indonesia": 1.9, "Iraq": 1.9, "Saudi Arabia": 1.9, "Mexico": 1.7, "Malaysia": 1.4, "Romania": 1.4, "Germany": 0.9, "Vietnam": 0.9, "Nepal": 0.8, "Italy": 0.7, "Mongolia": 0.7, "Philippines": 0.7, "Thailand": 0.7};
    const once = ["Cook Islands", "French Polynesia", "New Caledonia", "Réunion", "Liechtenstein", "Monaco", "Benin", "Falkland Islands", "Congo - Brazzaville", "Andorra", "Burundi", "Christmas Island", "Nauru", "Burkina Faso", "Kiribati", "Western Sahara"];
    const places = ["United States", "India", "United Kingdom", "Canada", "Australia", "Philippines", "Indonesia", "Malaysia", "South Africa", "Germany", "Netherlands", "Kenya", "Singapore", "Pakistan", "Brazil", "Nigeria", "Ireland", "United Arab Emirates", "New Zealand", "Mexico", "Sweden", "Bangladesh", "France", "Italy", "Spain", "Romania", "Finland", "Vietnam", "Belgium", "Norway", "Uganda", "Egypt", "Russia", "Poland", "Nepal", "Colombia", "Denmark", "Hong Kong", "Saudi Arabia", "Argentina", "Japan", "Hungary", "Austria", "Thailand", "Switzerland", "Ghana", "Israel", "Serbia", "Sri Lanka", "Portugal", "Morocco", "Greece", "Iran", "Jamaica", "Czechia", "Peru", "Bulgaria", "Zimbabwe", "Croatia", "Turkey", "Slovakia", "Lithuania", "Cambodia", "Venezuela", "China", "Chile", "Algeria", "South Korea", "Tanzania", "Qatar", "Taiwan", "Ukraine", "Myanmar (Burma)", "Kuwait", "Zambia", "Guatemala", "Ecuador", "Ethiopia", "Slovenia", "Iraq", "Trinidad & Tobago", "Oman", "Tunisia", "Dominican Republic", "Lebanon", "Cyprus", "Kazakhstan", "Jordan", "Azerbaijan", "Papua New Guinea", "Mauritius", "El Salvador", "Bolivia", "Malta", "Malawi", "Uruguay", "Guam", "Georgia", "Albania", "Bosnia & Herzegovina", "Puerto Rico", "Latvia", "Belarus", "Bhutan", "Maldives", "Macedonia", "Bahrain", "Syria", "Guyana", "Estonia", "Barbados", "Sudan", "Uzbekistan", "Costa Rica", "Fiji", "Brunei", "Luxembourg", "Namibia", "Sierra Leone", "Panama", "Paraguay", "Honduras", "Cameroon", "Aruba", "Belize", "Moldova", "Bahamas", "Iceland", "Libya", "St. Lucia", "Palestine", "Isle of Man", "Mozambique", "Sint Maarten", "Bermuda", "Nicaragua", "Kyrgyzstan", "Armenia", "Turks & Caicos Islands", "Tonga", "Rwanda", "Madagascar", "Cayman Islands", "Mongolia", "Cuba", "Haiti", "Jersey", "Suriname", "Yemen", "Somalia", "Montenegro", "Mauritania", "Liberia", "Botswana", "St. Vincent & Grenadines", "Lesotho", "Afghanistan", "St. Martin", "U.S. Virgin Islands", "Angola", "Swaziland", "Gabon", "Gambia", "Côte d'Ivoire", "Congo - Kinshasa", "American Samoa", "Cape Verde", "Faroe Islands", "Guinea", "Laos", "Solomon Islands", "South Sudan", "Tajikistan", "Liechtenstein", "Senegal", "Grenada", "British Virgin Islands", "Micronesia", "Macau", "Chad", "Dominica", "Samoa", "Curaçao", "Gibraltar", "Nauru", "Antigua & Barbuda", "Kosovo"];
    const alias = { usa: 'United States', us: 'United States', america: 'United States', uk: 'United Kingdom', britain: 'United Kingdom', england: 'United Kingdom', uae: 'United Arab Emirates', burma: 'Myanmar (Burma)', myanmar: 'Myanmar (Burma)', 'ivory coast': "Côte d'Ivoire", eswatini: 'Swaziland', 'north macedonia': 'Macedonia', 'czech republic': 'Czechia', turkiye: 'Turkey', 'dr congo': 'Congo - Kinshasa', korea: 'South Korea', bangla: 'Bangladesh', 'বাংলাদেশ': 'Bangladesh', 'ভারত': 'India' };
    const every = [...new Set([...places, ...once])].sort((a, b) => a.localeCompare(b));
    const input = $('input', lookup), title = $('[data-country-title]', lookup), text = $('[data-country-text]', lookup);
    $('datalist', lookup).append(...every.map((n) => Object.assign(document.createElement('option'), { value: n })));
    const line = (parts) => { text.replaceChildren(...parts.map((p) => Array.isArray(p) ? Object.assign(document.createElement('b'), { textContent: p[0] }) : p)); };
    const show = (name) => {
      title.textContent = once.includes(name) ? 'Hello, ' + name + '!' : 'Yes, ' + name + ' is here.';
      const parts = [];
      if (seen[name]) parts.push('We appeared ', [seen[name].toLocaleString('en-US') + ' times'], ' on Google Search there in 2026. ');
      else if (once.includes(name)) parts.push('We appeared on Google Search there ', ['exactly once'], ' in 2026. ');
      else parts.push('It is one of the places where NextFlow appeared on Google Search in 2026. ');
      if (downloads[name]) parts.push([downloads[name].toFixed(1) + '%'], ' of our app downloads came from there.');
      line(parts);
    };
    const first = title.textContent, firstText = text.textContent;
    input.addEventListener('input', () => {
      const q = plain(input.value.trim());
      if (!q) { title.textContent = first; text.textContent = firstText; return; }
      const exact = alias[q] || every.find((n) => plain(n) === q);
      const starts = every.filter((n) => plain(n).startsWith(q));
      if (exact) show(exact);
      else if (starts.length === 1) show(starts[0]);
      else if (starts.length) { title.textContent = 'Keep typing…'; line([starts.slice(0, 5).join(', ') + (starts.length > 5 ? ' and more' : '')]); }
      else { title.textContent = 'Not on our list yet.'; line(['Check the spelling, or be the first to put your country on it.']); }
    });
    lookup.hidden = false;
  }
})();
