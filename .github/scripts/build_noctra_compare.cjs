/* Writes the plan, blocker and What's new sections of /noctra/ from content/noctra-compare.json.
   Development tooling only, never served to visitors.
   Usage: node .github/scripts/build_noctra_compare.cjs          update noctra/index.html
          node .github/scripts/build_noctra_compare.cjs --check  fail if the page is out of date */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const page = path.join(root, 'noctra/index.html');
const data = JSON.parse(fs.readFileSync(path.join(root, 'content/noctra-compare.json'), 'utf8'));
const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = '<svg class="nc-check" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const store = 'https://play.google.com/store/apps/details?id=com.tasfin.noctra';

const cross = '<svg class="nc-cross" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';

function value(cell) {
  if (cell && typeof cell === 'object') {
    return `<span class="nc-mark">${cell.has ? icon : cross}<span><span class="nc-sr">${cell.has ? 'Yes' : 'No'}${cell.text ? ', ' : ''}</span>${esc(cell.text)}</span></span>`;
  }
  if (cell === true) return `${icon}<span class="nc-sr">Yes</span>`;
  if (cell === false) return '<span class="nc-dash" aria-hidden="true">–</span><span class="nc-sr">No</span>';
  if (cell === undefined) throw new Error('Missing cell in content/noctra-compare.json');
  return cell === 'Not stated' ? `<span class="nc-unstated">${cell}</span>` : esc(cell);
}
function selector(name, legend, options, selected, detail) {
  return `<fieldset class="nc-picker">
          <legend>${legend}</legend>
          <div class="nc-options">
${options.map((o) => `            <label><input type="radio" name="${name}" value="${o.id}"${o.id === selected ? ' checked' : ''} /><span class="nc-option"><strong>${esc(o.name)}</strong>${detail ? `<span>${esc(o[detail])}</span>` : ''}</span></label>`).join('\n')}
          </div>
        </fieldset>`;
}

/* Explicit roles keep the tables announced as tables when phone styles change their display. */
const { plans, blockers } = data;
/* Shown while the app update is not on Google Play yet. Set appUpdate to "" to remove it. */
const updateNote = data.appUpdate ? `\n          <p>${esc(data.appUpdate)}</p>` : '';
const tiers = [plans.free, ...plans.paid];
const plansHtml = `<section id="plans" class="section nc-plans" aria-labelledby="pricing-heading" data-nc="plan" data-selected="${plans.selected}">
      <div class="container">
        <div class="section-head">
          <h2 id="pricing-heading">Compare Noctra plans</h2>
          <p>Start with Free. Choose a paid plan to see what it adds.</p>${updateNote}
        </div>
        <div class="nc-choose">
        ${selector('noctra-plan', 'Choose a plan', plans.paid, plans.selected, 'billing')}
        <div class="nc-benefits">
${plans.paid.map((p) => `          <div data-for="${p.id}"><h3>${esc(p.name)}</h3><ul>${p.benefits.map((b) => `<li>${icon}${esc(b)}</li>`).join('')}</ul></div>`).join('\n')}
        </div>
        </div>
        <p class="nc-sr" role="status" data-nc-status></p>
        <table class="nc-table nc-plan-table" role="table">
          <caption>What each Noctra plan includes</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Feature</th>${tiers.map((t) => `<th scope="col" role="columnheader"${t === plans.free ? '' : ` data-for="${t.id}"`}>${esc(t.name)}</th>`).join('')}</tr></thead>
          <tbody role="rowgroup">
${plans.rows.map((r) => `            <tr role="row"><th scope="row" role="rowheader">${esc(r.feature)}</th>${tiers.map((t) => `<td role="cell"${t === plans.free ? '' : ` data-for="${t.id}"`}>${value(r[t.id])}</td>`).join('')}</tr>`).join('\n')}
          </tbody>
        </table>
        <div class="nc-notes">
          <p>${esc(plans.billingNote)}</p>
${plans.needs.map((n) => `          <p>${esc(n)}</p>`).join('\n')}
        </div>
        <div class="actions"><a class="btn primary" href="${store}" target="_blank" rel="noopener noreferrer" data-event="product_google_play_click" data-cta-location="plans" data-app="noctra">Get Noctra on Google Play</a></div>
      </div>
    </section>`;

/* The source links in the JSON are our own record. They are not shown on the page. */
const products = [blockers.own, ...blockers.others];
const forRival = (p) => (p === blockers.own ? '' : ` data-for="${p.id}"`);
const blockersHtml = `<section id="compare" class="section nc-blockers" aria-labelledby="compare-heading" data-nc="blocker" data-selected="${blockers.selected}">
      <div class="container">
        <div class="section-head">
          <h2 id="compare-heading">Why choose Noctra</h2>
          <p>See where Noctra stands out next to Opal, AppBlock and one sec.</p>
        </div>
        <dl class="nc-fit">
${blockers.why.map((w) => `          <div><dt>${esc(w.title)}</dt><dd>${esc(w.text)}</dd></div>`).join('\n')}
        </dl>
        ${selector('noctra-blocker', 'Compare Noctra with', blockers.others, blockers.selected)}
        <p class="nc-sr" role="status" data-nc-status></p>
        <table class="nc-table nc-blocker-table" role="table">
          <caption>Noctra, Opal, AppBlock and one sec, feature by feature</caption>
          <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">Feature</th>${products.map((p) => `<th scope="col" role="columnheader"${forRival(p)}>${esc(p.name)}</th>`).join('')}</tr></thead>
          <tbody role="rowgroup">
${blockers.rows.map((r) => `            <tr role="row"><th scope="row" role="rowheader">${esc(r.feature)}</th>${products.map((p) => `<td role="cell" data-name="${esc(p.name)}"${forRival(p)}>${value(r[p.id])}</td>`).join('')}</tr>`).join('\n')}
          </tbody>
        </table>
        <div class="nc-notes">
          <p>Checked ${esc(blockers.checked)} on each product's official website. Features and prices can change. A cross means the feature is not listed there for that plan. Noctra is not affiliated with these products. Names belong to their owners.</p>
        </div>
      </div>
    </section>`;

const newHtml = `<section id="whats-new" class="section nc-new" aria-labelledby="whats-new-heading">
      <div class="container">
        <div class="section-head">
          <h2 id="whats-new-heading">What's new</h2>${updateNote}
        </div>
        <ul class="grid three nc-new-list">
${data.whatsNew.map((n) => `          <li class="feature"><h3>${esc(n.title)}</h3>${n.text ? `<p>${esc(n.text)}</p>` : ''}</li>`).join('\n')}
        </ul>
      </div>
    </section>`;

const before = fs.readFileSync(page, 'utf8');
const block = /<!-- noctra-compare:start[^>]*-->[\s\S]*?<!-- noctra-compare:end -->/;
const schema = /"featureList": \[[^\]]*\]/;
if (!block.test(before) || !schema.test(before)) throw new Error('Markers not found in noctra/index.html');
const after = before
  .replace(block, () => `<!-- noctra-compare:start (written from content/noctra-compare.json, do not edit here) -->\n    ${plansHtml}\n\n    ${blockersHtml}\n\n    ${newHtml}\n    <!-- noctra-compare:end -->`)
  .replace(schema, () => `"featureList": [\n${data.featureList.map((f) => `    ${JSON.stringify(f).replace(/</g, '\\u003c')}`).join(',\n')}\n  ]`);
if (process.argv.includes('--check')) {
  if (after !== before) { console.error('noctra/index.html is out of date. Run: node .github/scripts/build_noctra_compare.cjs'); process.exit(1); }
  console.log('PASS: /noctra/ matches content/noctra-compare.json.');
} else {
  fs.writeFileSync(page, after);
  console.log('Updated noctra/index.html.');
}
