/* Interactive tools for product, guide and support pages. Nothing is stored or sent. */
(() => {
  'use strict';
  const $ = (s, el) => el.querySelector(s), $$ = (s, el) => Array.from(el.querySelectorAll(s));
  const make = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const link = (text, href) => Object.assign(make('a', text), { href });
  const tool = (name, setup) => document.querySelectorAll('[data-tool="' + name + '"]').forEach((el) => { setup(el); (el.closest('[data-tool-section]') || el).hidden = false; el.hidden = false; });

  /* Music stops: same steps as the screen-off guide. */
  const guide = '/articles/how-to-play-audio-with-screen-off-android/';
  const brands = {
    samsung: ['Samsung Galaxy', ['Open Settings, then Apps, and select your audio app.', 'Tap Battery and select Unrestricted.', 'Search Settings for “Sleeping apps”. Remove the player from Sleeping apps and Deep sleeping apps.']],
    xiaomi: ['Xiaomi or Redmi', ['Open Settings, then Apps, then Manage apps, and choose your audio app.', 'Open Battery saver and select No restrictions.', 'Turn on Autostart if your phone shows it.']],
    pixel: ['Google Pixel', ['Open Settings, then Apps, and select your audio app.', 'Open App battery usage and allow background usage.']],
    oneplus: ['OnePlus', ['Open Settings, then Apps, and select your audio app.', 'Tap Battery and choose Allow background activity.']],
    oppo: ['Oppo or Realme', ['Find your audio app in Settings and allow background activity.', 'Turn off battery optimization for that app.', 'Allow it to launch automatically.']],
    motorola: ['Motorola', ['Open Settings, then Apps, and select your audio app.', 'Tap Battery and choose Unrestricted or Allow background activity.', 'If Battery Saver is on, make sure it is not restricting the app.']],
    other: ['another phone', ['Open Settings, then Apps, and select your audio app.', 'Open Battery or Background restriction.', 'Choose Unrestricted, Allow background activity or No restrictions.', 'Look for an Auto-start permission and turn it on.']]
  };
  tool('music-fix', (el) => {
    const brand = $('[name=brand]', el), issue = $('[name=issue]', el), out = $('.pt-answer', el);
    const run = () => {
      const [name, battery] = brands[brand.value];
      let title, steps, href = guide + '#device-specific-fixes';
      if (issue.value === 'lock') { title = 'Let the app keep running on ' + name; steps = [...battery, 'Start your music, lock the phone and test again.']; }
      else if (issue.value === 'later') { title = 'Check battery limits first, then data'; steps = [...battery, 'Allow background data for the app, including while Data Saver is on.', 'Using Bluetooth? Test once with the phone speaker to rule out a dropped connection.']; }
      else if (issue.value === 'controls') { title = 'Bring back the lock-screen controls'; steps = ['Allow notifications for your audio app.', 'Allow notifications on the lock screen.', 'Start playback before you lock the phone.', 'Still missing? Restart the app, then the phone.']; href = guide + '#lock-screen-controls-missing'; }
      else { title = 'Move the audio out of the browser'; steps = ['Browsers often stop audio when the screen turns off.', 'Open the same audio in an app made for background listening, if the source allows it.', 'Start playback, lock the phone and test again.']; href = guide + '#why-music-stops'; }
      const list = document.createElement('ol'), more = document.createElement('p');
      list.append(...steps.map((s) => make('li', s)));
      more.append('Menu names vary by phone and Android version. ');
      if (!location.pathname.startsWith(guide)) more.append(link('See the full guide', href));
      out.replaceChildren(make('h4', title), list, more);
    };
    el.addEventListener('change', run); run();
  });

  /* Focus timer. */
  tool('timer', (el) => {
    const modes = $$('[data-minutes]', el), go = $('[data-go]', el), reset = $('[data-reset]', el), face = $('.pt-dial strong', el), ring = $$('circle', el)[1], status = $('.pt-status', el), task = $('input', el);
    const pageTitle = document.title;
    let total = 25 * 60, left = total, end = 0, tick = 0, rest = false, audio;
    const text = () => String(Math.floor(left / 60)).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    const draw = () => { face.textContent = text(); ring.style.strokeDashoffset = 100 - left / total * 100; document.title = tick ? text() + ' · ' + (rest ? 'Break' : 'Focus') : pageTitle; go.textContent = tick ? 'Pause' : left < total ? 'Resume' : rest ? 'Start break' : 'Start'; };
    const stop = () => { clearInterval(tick); tick = 0; };
    const set = (min, isRest) => { stop(); rest = isRest; total = left = min * 60; modes.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.minutes) === min))); draw(); };
    const chime = () => { try { [0, 0.3, 0.6].forEach((at) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at; o.frequency.value = 660; g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.26); }); } catch (_) { /* The message still appears. */ } };
    const step = () => {
      left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      if (left) return draw();
      const wasRest = rest, name = task.value.trim();
      chime();
      if (wasRest) { set(25, false); status.textContent = 'Break over. Ready for another round?'; }
      else { set(5, true); status.textContent = (name ? 'Time’s up on “' + name + '”.' : 'Time’s up.') + ' Take a 5-minute break.'; }
    };
    modes.forEach((b) => b.addEventListener('click', () => { set(Number(b.dataset.minutes), b.dataset.rest === '1'); status.textContent = ''; }));
    go.addEventListener('click', () => {
      if (tick) { step(); if (tick) { stop(); draw(); status.textContent = 'Paused.'; } return; }
      try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (_) { /* Sound is optional. */ }
      end = Date.now() + left * 1000; tick = setInterval(step, 250);
      const name = task.value.trim();
      status.textContent = rest ? 'Rest your eyes and move around.' : name ? 'Working on “' + name + '”.' : 'Pick one task and stay with it.';
      draw();
    });
    reset.addEventListener('click', () => { stop(); left = total; draw(); status.textContent = ''; });
    draw();
  });

  /* A short version of an app-opening pause. */
  tool('pause', (el) => {
    const box = $('.pt-pause', el); let timer = 0;
    const button = (text, act, main) => { const b = make('button', text); b.type = 'button'; if (main) b.className = 'pt-go'; b.addEventListener('click', act); return b; };
    const row = (...b) => { const d = make('div', ''); d.className = 'pt-choices'; d.append(...b); return d; };
    const home = (focus) => { clearInterval(timer); const names = ['Social feed', 'Short videos', 'News']; const r = row(...names.map((n) => button(n, () => open(n)))); box.replaceChildren(make('strong', 'Tap an app you open without thinking'), r); if (focus) r.firstChild.focus(); };
    const end = (title, body) => { clearInterval(timer); const again = button('Try again', () => home(true)); box.replaceChildren(make('strong', title), make('p', body), row(again)); again.focus(); };
    const open = (name) => {
      let n = 10; const count = make('b', n), line = make('p', name + ' opens when the count ends.'), close = button('Never mind', () => end('You closed it.', 'That small gap is the whole idea: enough time to notice what you were doing.'), true);
      const options = row(close); count.setAttribute('aria-hidden', 'true');
      box.replaceChildren(make('strong', 'Did you mean to open this?'), count, line, options); close.focus();
      timer = setInterval(() => { n -= 1; count.textContent = n; if (n > 0) return; clearInterval(timer); line.textContent = 'You waited. Do you still want it?'; options.append(button('Open it', () => end('Opened on purpose.', 'That’s fine too. You chose it, instead of your thumb.'))); }, 1000);
    };
    home(false);
  });

  /* Time spent. */
  tool('screen-time', (el) => {
    const now = $('[name=now]', el), cut = $('[name=cut]', el), out = (k, v) => { $('[data-out="' + k + '"]', el).textContent = v; };
    const span = (m) => { const h = Math.floor(m / 60), r = m % 60; return [h ? h + ' h' : '', r || !h ? r + ' min' : ''].filter(Boolean).join(' '); };
    const num = (n) => n.toLocaleString('en-US', { maximumFractionDigits: n < 10 ? 1 : 0 });
    const run = () => {
      const m = Number(now.value); cut.max = m; const c = Math.min(Number(cut.value), m);
      out('now', span(m) + ' a day'); out('cut', span(c) + ' less'); now.setAttribute('aria-valuetext', span(m) + ' a day'); cut.setAttribute('aria-valuetext', span(c) + ' less');
      out('week', num(m * 7 / 60) + ' hours'); out('year', num(m * 365 / 1440) + ' days'); out('back', num(c * 365 / 60) + ' hours');
    };
    el.addEventListener('input', run); run();
  });

  /* Porai example calculator: planned 15% for two successful months, then 5%, and 0% when cancelled. */
  tool('porai-money', (el) => {
    const words = {
      bn: { title: 'আপনার টিউশনের হিসাব করুন', sub: 'বেতন আর ক্লাসের সংখ্যা বদলে দেখুন। কমিশন পরিকল্পিত, চূড়ান্ত নয়।', pay: 'মাসিক বেতন (৳)', total: 'মাসে মোট ক্লাস', done: 'সম্পন্ন ক্লাস', month: 'টিউশনের কোন মাস?', early: 'প্রথম বা দ্বিতীয় মাস', later: 'তৃতীয় মাস বা পরে', tutor: 'টিউটর পাবেন', back: 'অভিভাবক ফেরত পাবেন', fee: 'পড়াইয়ের কমিশন', full: (p) => 'সব ক্লাস সম্পন্ন হয়েছে, তাই ' + p + '% কমিশন ধরা হয়েছে।', part: 'মাস অসম্পূর্ণ থাকায় বাতিল হলে কমিশন ০%।' },
      en: { title: 'Work out your own tuition', sub: 'Change the salary and number of classes. Commission is planned, not final.', pay: 'Monthly salary (৳)', total: 'Classes in the month', done: 'Classes completed', month: 'Which month of the tuition?', early: 'First or second month', later: 'Third month or later', tutor: 'The tutor receives', back: 'The guardian gets back', fee: 'Porai’s commission', full: (p) => 'Every class was completed, so a ' + p + '% commission applies.', part: 'The month was cancelled before completion, so commission is 0%.' }
    };
    const f = (n) => $('[name=' + n + ']', el);
    const run = () => {
      const lang = document.documentElement.lang === 'en' ? 'en' : 'bn', w = words[lang], loc = lang === 'en' ? 'en-IN' : 'bn-BD';
      $$('[data-w]', el).forEach((x) => { x.textContent = w[x.dataset.w]; });
      const pay = Math.min(1000000, Math.max(0, Math.round(Number(f('pay').value) || 0))), total = Number(f('total').value);
      f('done').max = total; const done = Math.min(Number(f('done').value), total), complete = done === total;
      const rate = complete ? (f('month').value === 'early' ? 15 : 5) : 0;
      const earned = Math.round(pay * done / total), fee = Math.round(earned * rate / 100);
      const taka = (n) => '৳' + n.toLocaleString(loc), n = (v) => Number(v).toLocaleString(loc);
      $('[data-out=total]', el).textContent = n(total); $('[data-out=done]', el).textContent = n(done);
      $('[data-out=tutor]', el).textContent = taka(earned - fee); $('[data-out=back]', el).textContent = taka(pay - earned); $('[data-out=fee]', el).textContent = taka(fee);
      $('[data-out=note]', el).textContent = complete ? w.full(n(rate)) : w.part;
    };
    el.addEventListener('input', run); new MutationObserver(run).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); run();
  });

  /* Support router. */
  tool('support', (el) => {
    const app = $('[name=app]', el), need = $('[name=need]', el), out = $('.pt-answer', el), mail = 'support@nextflow-apps.com';
    const slug = { HushFlow: 'hushflow', Noctra: 'noctra', Temvica: 'temvica', Porai: 'porai' };
    const run = () => {
      const a = app.value, s = slug[a], body = [];
      const write = (subject, lines) => link('Write to us', 'mailto:' + mail + '?subject=' + encodeURIComponent(a + ': ' + subject) + '&body=' + encodeURIComponent(lines.join('\n')));
      const p = (...x) => { const e = document.createElement('p'); e.append(...x); body.push(e); };
      if (need.value === 'bug') {
        const extra = a === 'HushFlow' ? [link('fix music that stops when the screen locks', guide)] : a === 'Noctra' ? [link('check how Noctra’s permissions work', '/noctra/#adult-shield')] : a === 'Temvica' ? [link('read the Temvica questions', '/temvica/#faq')] : [link('see what is ready now', '/porai/')];
        p('First, ', ...extra, '.'); p('Still stuck? ', write('something is not working', ['App: ' + a, 'Phone model: ', 'Android version: ', 'What happened: ', 'What I expected: ']), ' with your phone model, Android version and what happened.');
      } else if (need.value === 'refund') { p('Read the ', link(a + ' refund rules', a === 'Porai' ? '/porai/refund-policy.html' : '/refund-policy.html'), a === 'Porai' ? '. Porai is not open yet, so it takes no payments.' : '. Have your Google Play order number ready, but never send card details.'); if (a !== 'Porai') p(write('refund or purchase', ['App: ' + a, 'Google Play order number: ', 'What happened: ']), ' if you still need help.'); }
      else if (need.value === 'delete') { const page = a === 'HushFlow' ? '/hushflow/privacy-policy.html' : '/' + s + '/data-deletion.html'; p('See ', link(a === 'HushFlow' ? 'the HushFlow privacy policy' : 'how to delete your ' + a + ' data', page), '.'); p(write('data deletion request', ['App: ' + a, 'Please delete the data linked to this email address.']), ' to make a request.'); }
      else if (need.value === 'privacy') p('Read ', link('the ' + a + ' privacy policy', '/' + s + '/privacy-policy.html'), ' to see what the app uses and why.');
      else p('We’d like to hear it. ', write('an idea', ['App: ' + a, 'The problem I have: ', 'What would help: ']), ' and start with the problem you want solved.');
      out.replaceChildren(...body);
    };
    el.addEventListener('change', run); run();
  });
})();
