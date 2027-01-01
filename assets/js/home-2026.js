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
    // Google Search Console appearances by country, last 12 months, reported 1 January 2027.
    const seen = {"United States": 37662, "India": 11870, "United Kingdom": 6985, "Canada": 4213, "Philippines": 3692, "Australia": 3557, "Indonesia": 2646, "South Africa": 1455, "Malaysia": 1446, "Germany": 1209, "Netherlands": 1059, "Singapore": 1046, "Kenya": 944, "Pakistan": 857, "New Zealand": 765, "Brazil": 710, "United Arab Emirates": 686, "Nigeria": 682, "Mexico": 631, "Bangladesh": 618, "Spain": 592, "Ireland": 581, "Sweden": 545, "Italy": 526, "Poland": 496, "Japan": 480, "Russia": 477, "France": 469, "Vietnam": 463, "Uganda": 428, "Nepal": 414, "Romania": 408, "Egypt": 376, "Saudi Arabia": 368, "Hong Kong": 367, "Thailand": 360, "Finland": 351, "Belgium": 331, "Sri Lanka": 317, "Denmark": 307, "Norway": 299, "Colombia": 294, "Czechia": 286, "Greece": 283, "Israel": 276, "Argentina": 275, "Taiwan": 275, "Turkey": 268, "Ghana": 251, "Serbia": 232, "Portugal": 224, "Switzerland": 218, "Bulgaria": 214, "Hungary": 214, "Austria": 213, "South Korea": 204, "Peru": 196, "Ukraine": 187, "Myanmar": 169, "Croatia": 168, "Jamaica": 162, "Slovakia": 157, "Algeria": 154, "Chile": 154, "Iran": 153, "Morocco": 147, "Cambodia": 143, "Qatar": 134, "Lithuania": 127, "Zimbabwe": 126, "Venezuela": 121, "China": 114, "Ethiopia": 111, "Ecuador": 109, "Tanzania": 106, "Slovenia": 104, "Iraq": 102, "Kuwait": 100, "Lebanon": 91, "Guatemala": 85, "Trinidad & Tobago": 82, "Zambia": 82, "Uzbekistan": 81, "Georgia": 79, "Kazakhstan": 79, "Syria": 76, "Belarus": 75, "Tunisia": 72, "Dominican Republic": 71, "Costa Rica": 70, "Oman": 68, "Puerto Rico": 66, "Malawi": 65, "Cyprus": 64, "Estonia": 64, "Papua New Guinea": 63, "Jordan": 62, "Bolivia": 60, "Latvia": 60, "Mauritius": 60, "El Salvador": 58, "Rwanda": 58, "North Macedonia": 56, "Bosnia & Herzegovina": 54, "Honduras": 53, "Malta": 52, "Albania": 50, "Uruguay": 50, "Azerbaijan": 48, "Mongolia": 47, "Bahrain": 46, "Guyana": 45, "Panama": 44, "Namibia": 42, "Belize": 39, "Botswana": 37, "Maldives": 37, "Paraguay": 37, "Iceland": 36, "Nicaragua": 35, "Cameroon": 31, "Bahamas": 28, "Barbados": 28, "Sudan": 27, "Bhutan": 26, "Guam": 26, "Luxembourg": 26, "Sierra Leone": 24, "Fiji": 23, "Libya": 23, "Kosovo": 22, "Moldova": 22, "Brunei": 21, "Palestine": 21, "St. Lucia": 21, "Suriname": 20, "Armenia": 19, "Eswatini": 19, "Kyrgyzstan": 19, "South Sudan": 17, "Côte d'Ivoire": 16, "U.S. Virgin Islands": 16, "Macau": 15, "Tajikistan": 14, "Afghanistan": 13, "Gambia": 13, "Liberia": 13, "Senegal": 13, "Laos": 12, "Montenegro": 12, "Yemen": 12, "Aruba": 11, "Cuba": 11, "Jersey": 11, "Mozambique": 11, "Sint Maarten": 11, "Cayman Islands": 10, "Isle of Man": 10, "Solomon Islands": 10, "Somalia": 10, "St. Vincent & Grenadines": 10, "Turks & Caicos Islands": 10, "Madagascar": 9, "Antigua & Barbuda": 8, "Grenada": 8, "Bermuda": 7, "Congo - Kinshasa": 7, "Guinea": 7, "Turkmenistan": 7, "American Samoa": 6, "Haiti": 6, "Seychelles": 6, "Tonga": 6, "British Virgin Islands": 5, "Curaçao": 5, "Gibraltar": 5, "Lesotho": 5, "Mauritania": 5, "Northern Mariana Islands": 5, "Samoa": 5, "St. Kitts & Nevis": 5, "Angola": 4, "Palau": 4, "Chad": 3, "Faroe Islands": 3, "Gabon": 3, "Guadeloupe": 3, "Guernsey": 3, "Micronesia": 3, "Niger": 3, "St. Martin": 3, "Timor-Leste": 3, "Benin": 2, "Cape Verde": 2, "Dominica": 2, "French Guiana": 2, "Vanuatu": 2, "Andorra": 1, "Burkina Faso": 1, "Burundi": 1, "Christmas Island": 1, "Congo - Brazzaville": 1, "Cook Islands": 1, "Falkland Islands": 1, "French Polynesia": 1, "Kiribati": 1, "Liechtenstein": 1, "Monaco": 1, "Nauru": 1, "New Caledonia": 1, "Réunion": 1, "Togo": 1, "Western Sahara": 1};
    const downloads = {"India": 27.6, "United States": 25.4, "Bangladesh": 10.0, "Pakistan": 4.1, "Brazil": 3.6, "Indonesia": 1.9, "Iraq": 1.9, "Saudi Arabia": 1.9, "Mexico": 1.7, "Malaysia": 1.4, "Romania": 1.4, "Germany": 0.9, "Vietnam": 0.9, "Nepal": 0.8, "Italy": 0.7, "Mongolia": 0.7, "Philippines": 0.7, "Thailand": 0.7};
    const annual = {
  "United States": 118080,
  "Netherlands": 16380,
  "Germany": 10800,
  "Bangladesh": 10440,
  "China": 9900,
  "Singapore": 9360,
  "United Kingdom": 9000,
  "India": 6120,
  "France": 5760,
  "Canada": 3600,
  "Brazil": 3420,
  "Japan": 3240,
  "South Korea": 3060,
  "Hong Kong": 2880,
  "Poland": 2880,
  "Finland": 2520,
  "Australia": 2520,
  "Belgium": 2340,
  "Indonesia": 2160,
  "Italy": 2160,
  "Russia": 1980,
  "Malaysia": 1620,
  "Taiwan": 1620,
  "Vietnam": 1440,
  "Austria": 1440,
  "Switzerland": 1260,
  "Denmark": 1260,
  "Turkey": 1080,
  "Chile": 1080,
  "Ireland": 1080,
  "Sweden": 900,
  "Nigeria": 900,
  "Czechia": 900,
  "Pakistan": 900,
  "New Zealand": 900,
  "Mexico": 900,
  "South Africa": 720,
  "Romania": 720,
  "Kenya": 720,
  "Slovenia": 540,
  "Nepal": 540,
  "Philippines": 540,
  "United Arab Emirates": 360,
  "Slovakia": 360,
  "Croatia": 360,
  "Saudi Arabia": 360,
  "Uzbekistan": 360,
  "Iraq": 360,
  "Argentina": 360,
  "Colombia": 360,
  "Uganda": 108,
  "Fiji": 108,
  "Hungary": 108,
  "Mali": 108,
  "Serbia": 108,
  "Kazakhstan": 108,
  "Belarus": 108,
  "Jamaica": 108,
  "Peru": 108,
  "Morocco": 108,
  "Costa Rica": 108,
  "Portugal": 108,
  "Palestine": 108,
  "Thailand": 108,
  "Trinidad & Tobago": 108,
  "Lithuania": 108,
  "Myanmar": 108,
  "Spain": 103,
  "Egypt": 66,
  "Sri Lanka": 55,
  "Norway": 52,
  "Greece": 49,
  "Israel": 48,
  "Ghana": 44,
  "Bulgaria": 37,
  "Ukraine": 33,
  "Algeria": 27,
  "Iran": 27,
  "Cambodia": 25,
  "Qatar": 23,
  "Zimbabwe": 22,
  "Venezuela": 21,
  "Ethiopia": 19,
  "Ecuador": 19,
  "Tanzania": 19,
  "Kuwait": 17,
  "Lebanon": 16,
  "Guatemala": 15,
  "Zambia": 14,
  "Georgia": 14,
  "Syria": 13,
  "Tunisia": 13,
  "Dominican Republic": 12,
  "Oman": 12,
  "Puerto Rico": 12,
  "Malawi": 11,
  "Cyprus": 11,
  "Estonia": 11,
  "Papua New Guinea": 11,
  "Jordan": 11,
  "Bolivia": 10,
  "Latvia": 10,
  "Mauritius": 10,
  "El Salvador": 10,
  "Rwanda": 10,
  "North Macedonia": 10,
  "Bosnia & Herzegovina": 9,
  "Honduras": 9,
  "Malta": 9,
  "Albania": 9,
  "Uruguay": 9,
  "Azerbaijan": 8,
  "Mongolia": 8,
  "Bahrain": 8,
  "Guyana": 8,
  "Panama": 8,
  "Namibia": 7,
  "Belize": 7,
  "Botswana": 6,
  "Maldives": 6,
  "Paraguay": 6,
  "Iceland": 6,
  "Nicaragua": 6,
  "Cameroon": 5,
  "Bahamas": 5,
  "Barbados": 5,
  "Sudan": 5,
  "Bhutan": 5,
  "Guam": 5,
  "Luxembourg": 5,
  "Sierra Leone": 4,
  "Libya": 4,
  "Kosovo": 4,
  "Moldova": 4,
  "Brunei": 4,
  "St. Lucia": 4,
  "Suriname": 4,
  "Armenia": 3,
  "Kyrgyzstan": 3,
  "Eswatini": 3,
  "South Sudan": 3,
  "Côte d’Ivoire": 3,
  "U.S. Virgin Islands": 3,
  "Macau": 3,
  "Tajikistan": 2,
  "Afghanistan": 2,
  "Gambia": 2,
  "Liberia": 2,
  "Senegal": 2,
  "Laos": 2,
  "Montenegro": 2,
  "Yemen": 2,
  "Aruba": 2,
  "Cuba": 2,
  "Jersey": 2,
  "Mozambique": 2,
  "Sint Maarten": 2,
  "Cayman Islands": 2,
  "Isle of Man": 2,
  "Solomon Islands": 2,
  "Somalia": 2,
  "St. Vincent & Grenadines": 2,
  "Turks & Caicos Islands": 2,
  "Madagascar": 2,
  "Antigua & Barbuda": 1,
  "Grenada": 1,
  "Bermuda": 1,
  "Congo - Kinshasa": 1,
  "Guinea": 1,
  "Turkmenistan": 1,
  "American Samoa": 1,
  "Haiti": 1,
  "Seychelles": 1,
  "Tonga": 1,
  "British Virgin Islands": 1,
  "Curaçao": 1,
  "Gibraltar": 1,
  "Lesotho": 1,
  "Mauritania": 1,
  "Northern Mariana Islands": 1,
  "Samoa": 1,
  "St. Kitts & Nevis": 1,
  "Angola": 1,
  "Palau": 1,
  "Chad": 1,
  "Faroe Islands": 1,
  "Gabon": 1,
  "Guadeloupe": 1,
  "Guernsey": 1,
  "Micronesia": 1,
  "Niger": 1,
  "St. Martin": 1,
  "Timor-Leste": 1
};
    const monthly = {
  "United States": 6560,
  "Netherlands": 910,
  "Germany": 600,
  "Bangladesh": 580,
  "China": 550,
  "Singapore": 520,
  "United Kingdom": 500,
  "India": 340,
  "France": 320,
  "Canada": 200,
  "Brazil": 190,
  "Japan": 180,
  "South Korea": 170,
  "Hong Kong": 160,
  "Poland": 160,
  "Finland": 140,
  "Australia": 140,
  "Belgium": 130,
  "Indonesia": 120,
  "Italy": 120,
  "Russia": 110,
  "Malaysia": 90,
  "Taiwan": 90,
  "Vietnam": 80,
  "Austria": 80,
  "Switzerland": 70,
  "Denmark": 70,
  "Turkey": 60,
  "Chile": 60,
  "Ireland": 60,
  "Sweden": 50,
  "Nigeria": 50,
  "Czechia": 50,
  "Pakistan": 50,
  "New Zealand": 50,
  "Mexico": 50,
  "South Africa": 40,
  "Romania": 40,
  "Kenya": 40,
  "Slovenia": 30,
  "Nepal": 30,
  "Philippines": 30,
  "United Arab Emirates": 20,
  "Slovakia": 20,
  "Croatia": 20,
  "Saudi Arabia": 20,
  "Uzbekistan": 20,
  "Iraq": 20,
  "Argentina": 20,
  "Colombia": 20,
  "Uganda": 10,
  "Fiji": 10,
  "Hungary": 10,
  "Mali": 10,
  "Serbia": 10,
  "Kazakhstan": 10,
  "Belarus": 10,
  "Jamaica": 10,
  "Peru": 10,
  "Morocco": 10,
  "Costa Rica": 10,
  "Portugal": 10,
  "Palestine": 10,
  "Thailand": 10,
  "Trinidad & Tobago": 10,
  "Lithuania": 10,
  "Myanmar": 10
};
    const once = Object.keys(seen).filter((n) => seen[n] === 1);
    const alias = { usa: 'United States', us: 'United States', america: 'United States', uk: 'United Kingdom', britain: 'United Kingdom', england: 'United Kingdom', uae: 'United Arab Emirates', burma: 'Myanmar', 'ivory coast': "Côte d'Ivoire", swaziland: 'Eswatini', macedonia: 'North Macedonia', 'czech republic': 'Czechia', turkiye: 'Turkey', 'dr congo': 'Congo - Kinshasa', korea: 'South Korea', bangla: 'Bangladesh', 'বাংলাদেশ': 'Bangladesh', 'ভারত': 'India' };
    const every = Array.from(new Set([...Object.keys(seen), ...Object.keys(annual), ...Object.keys(monthly)])).sort((a, b) => a.localeCompare(b));
    const input = $('input', lookup), title = $('[data-country-title]', lookup), text = $('[data-country-text]', lookup);
    $('datalist', lookup).append(...every.map((n) => Object.assign(document.createElement('option'), { value: n })));
    const line = (parts) => { text.replaceChildren(...parts.map((p) => Array.isArray(p) ? Object.assign(document.createElement('b'), { textContent: p[0] }) : p)); };
    const show = (name) => {
      title.textContent = once.includes(name) ? 'Hello, ' + name + '!' : 'Yes, ' + name + ' is here.';
      const parts = [];
      if (annual[name]) parts.push('Our 2026 website visitor estimate is ', [annual[name].toLocaleString('en-US')], '. ');
      if (monthly[name]) parts.push('Cloudflare counted ', [monthly[name].toLocaleString('en-US') + ' visitors'], ' in the one-month sample. ');
      else parts.push('No separate Cloudflare monthly count was supplied for this location. ');
      if (once.includes(name)) parts.push('We appeared on Google Search there ', ['exactly once'], ' in the last 12 months. ');
      else if (seen[name]) parts.push('We appeared ', [seen[name].toLocaleString('en-US') + ' times'], ' on Google Search there in the last 12 months. ');
      if (downloads[name]) parts.push([downloads[name].toFixed(1) + '%'], ' of our app downloads came from there.');
      line(parts);
    };
    const first = title.textContent, firstText = text.textContent;
    input.addEventListener('input', () => {
      const q = plain(input.value.trim());
      if (!q) { title.textContent = first; text.textContent = firstText; return; }
      const exact = (Object.hasOwn(alias, q) && alias[q]) || every.find((n) => plain(n) === q);
      const starts = every.filter((n) => plain(n).startsWith(q));
      if (exact) show(exact);
      else if (starts.length === 1) show(starts[0]);
      else if (starts.length) { title.textContent = 'Keep typing…'; line([starts.slice(0, 5).join(', ') + (starts.length > 5 ? ' and more' : '')]); }
      else { title.textContent = 'Not on our list yet.'; line(['Check the spelling, or be the first to put your country on it.']); }
    });
    lookup.hidden = false;
  }
})();
