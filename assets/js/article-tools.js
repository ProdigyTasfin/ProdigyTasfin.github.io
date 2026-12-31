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
  const storage = document.querySelector('[data-storage-tool]');
  start(storage, () => {
    const f = storage.elements, perHour = Number(f.rate.value) * 0.45; // kbps * 3600 s / 8 bits / 1000 = MB an hour
    const mb = perHour * Number(f.hours.value);
    storage.querySelector('[data-out="need"]').textContent = mb < 1000 ? Math.round(mb) + ' MB' : (mb / 1000).toFixed(1) + ' GB';
    storage.querySelector('[data-out="fits"]').textContent = Math.floor(Number(f.free.value) * 1000 / perHour) + ' hours';
  });
  // Spread topics over the study days, test each one 1, 3 and 7 days later, and keep the last fifth for practice papers.
  const examPlan = (days, topics, off) => {
    const free = (i) => days >= 7 && i < days - 2 && ((off > 0 && i % 7 === 6) || (off > 1 && i % 7 === 3));
    const rows = Array.from({ length: days }, (_, i) => ({ day: i, off: free(i), learn: [], test: [], paper: false }));
    const work = rows.filter((r) => !r.off);
    const papers = work.length < 3 ? 0 : Math.min(5, Math.max(1, Math.round(work.length * 0.2)));
    const learnDays = work.length - papers;
    work.slice(learnDays).forEach((r) => { r.paper = true; });
    for (let t = 0; t < topics; t += 1) {
      const first = work[Math.floor(t * learnDays / topics)];
      first.learn.push(t + 1);
      [1, 3, 7].forEach((gap) => {
        const next = work.find((r) => r.day >= first.day + gap);
        if (next && !next.test.includes(t + 1)) next.test.push(t + 1);
      });
    }
    return rows;
  };
  const range = (list) => {
    const out = []; let a = list[0], b = a;
    list.slice(1).concat(NaN).forEach((n) => { if (n === b + 1) { b = n; return; } out.push(a === b ? String(a) : b === a + 1 ? a + ', ' + b : a + '\u2013' + b); a = b = n; });
    return (list.length > 1 ? 'topics ' : 'topic ') + out.join(', ');
  };
  const exam = document.querySelector('[data-exam-tool]');
  if (exam) {
    const f = exam.elements, note = exam.querySelector('[data-exam-note]'), list = exam.querySelector('[data-exam-plan]'), copy = exam.querySelector('[data-exam-copy]');
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const plus = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };
    const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const label = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    f.date.min = iso(plus(1)); f.date.max = iso(plus(120)); f.date.value = iso(plus(14));
    let text = '';
    start(exam, () => {
      const [y, m, d] = f.date.value.split('-').map(Number), topics = Math.floor(Number(f.topics.value));
      const days = y ? Math.round((new Date(y, m - 1, d) - today) / 864e5) : 0;
      const ok = days >= 1 && days <= 120 && topics >= 1 && topics <= 60;
      list.hidden = copy.hidden = !ok;
      if (!ok) { note.textContent = 'Choose an exam date in the next 120 days and between 1 and 60 topics.'; return; }
      const rows = examPlan(days, topics, Number(f.off.value));
      const most = Math.max(...rows.map((r) => r.learn.length));
      note.textContent = days + (days === 1 ? ' day' : ' days') + ' until your exam. ' + (most > 4 ? 'That means up to ' + most + ' new topics a day, so put the ones with the most marks first.' : most === 1 ? 'You learn one new topic a day at most.' : 'You learn up to ' + most + ' new topics a day.');
      const lines = rows.map((r) => {
        const parts = [];
        if (r.learn.length) parts.push('Learn ' + range(r.learn) + '.');
        if (r.paper) parts.push('Practice paper, then fix what you missed.');
        if (r.test.length) parts.push('Test ' + range(r.test) + ' from memory.');
        if (!parts.length && !r.off) parts.push('Practice questions on your weakest topic.');
        return [label(plus(r.day)), r.off ? 'Day off.' : parts.join(' '), r.paper];
      });
      lines.push([label(plus(days)), 'Exam day. Good luck!', true]);
      text = lines.map((l) => l[0] + ': ' + l[1]).join('\n');
      list.replaceChildren(...lines.map(([when, what, mark]) => {
        const li = document.createElement('li'), time = document.createElement('time'), span = document.createElement('span');
        time.textContent = when; span.textContent = what; li.append(time, span); if (mark) li.className = 'is-phone'; return li;
      }));
    });
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch (_) { copy.textContent = 'Select the schedule and copy it'; }
      setTimeout(() => { copy.textContent = 'Copy my schedule'; }, 2500);
    });
  }
})();
