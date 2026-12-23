/* Small calculators inside guides. The same worked example is written in the article for readers without JavaScript. */
(() => {
  'use strict';
  const DAY = 1440;
  const minutes = (v) => { const [h, m] = v.split(':').map(Number); return h * 60 + m; };
  const clock = (n) => { const t = ((n % DAY) + DAY) % DAY, h = Math.floor(t / 60); return (h % 12 || 12) + ':' + String(t % 60).padStart(2, '0') + (h < 12 ? ' AM' : ' PM'); };
  const start = (form, run) => {
    if (!form) return;
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', run);
    run(); form.hidden = false;
  };
  const sleep = document.querySelector('[data-sleep-tool]');
  start(sleep, () => {
    const f = sleep.elements;
    if (!f.wake.value) return;
    const bed = minutes(f.wake.value) - Number(f.hours.value) * 60;
    sleep.querySelector('[data-out="sleep"]').textContent = clock(bed);
    sleep.querySelector('[data-out="off"]').textContent = clock(bed - Number(f.wind.value));
  });
  const study = document.querySelector('[data-study-tool]');
  start(study, () => {
    const f = study.elements;
    if (!f.start.value) return;
    const total = Number(f.total.value), [work, rest] = f.mode.value.split(',').map(Number);
    const blocks = Math.max(1, Math.floor((total + rest) / (work + rest)));
    // One planned check roughly every hour, never after the final block.
    const checks = new Set();
    const every = Math.max(1, Math.round(60 / (work + rest)));
    for (let i = every; i < blocks; i += every) checks.add(i);
    let now = minutes(f.start.value);
    const rows = [];
    for (let i = 1; i <= blocks; i += 1) {
      rows.push([now, 'Study for ' + work + ' minutes', false]); now += work;
      if (i < blocks) { rows.push([now, checks.has(i) ? 'Break for ' + rest + ' minutes. Check your phone now.' : 'Break for ' + rest + ' minutes. Leave the phone.', checks.has(i)]); now += rest; }
    }
    rows.push([now, 'Done. The phone is yours again.', false]);
    study.querySelector('[data-plan]').replaceChildren(...rows.map(([t, text, phone]) => {
      const li = document.createElement('li'), time = document.createElement('time'), span = document.createElement('span');
      time.textContent = clock(t); span.textContent = text; li.append(time, span); if (phone) li.className = 'is-phone'; return li;
    }));
    study.querySelector('[data-plan-note]').textContent = blocks * work + ' minutes of study in ' + blocks + (blocks === 1 ? ' block.' : ' blocks.');
  });
})();
