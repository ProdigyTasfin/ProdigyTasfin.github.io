/* The dates communicate a scheduled offer; checkout determines actual eligibility and price. */
(() => {
  const panel = document.querySelector('#holiday-lifetime');
  if (!panel) return;
  const status = panel.querySelector('[data-holiday-status]');
  const details = Array.from(panel.querySelectorAll('[data-holiday-dated]'));
  const start = Date.parse('2026-12-26T00:00:00Z');
  const end = Date.parse('2027-01-02T00:00:00Z');
  let timer;
  const player = panel.querySelector('[data-holiday-player]');
  const playLink = panel.querySelector('[data-holiday-play]');
  if (player && playLink) {
    playLink.addEventListener('click', event => {
      if (Date.now() >= end || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const frame = document.createElement('iframe');
      frame.title = 'HushFlow Holiday Short on YouTube';
      frame.src = 'https://www.youtube-nocookie.com/embed/JL3z_eL2nPA?playsinline=1&rel=0';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      player.replaceChildren(frame);
      frame.focus();
    });
  }
  function sync() {
    clearTimeout(timer);
    const now = Date.now(), ended = now >= end;
    panel.dataset.holidayPhase = ended ? 'ended' : now < start ? 'upcoming' : 'window';
    details.forEach(el => { el.hidden = ended; });
    if (ended) {
      panel.querySelectorAll('video').forEach(video => video.pause());
      panel.querySelectorAll('[data-holiday-player] iframe').forEach(frame => frame.remove());
      status.textContent = 'The December 2026–January 2027 holiday offer has ended. Explore current Free, Monthly, Yearly and Lifetime options below.';
    } else if (now < start) {
      status.textContent = 'Coming December 26, 2026–January 1, 2027 (UTC). Discounted prices start December 26 at 00:00 UTC.';
    } else {
      status.textContent = 'December 26, 2026–January 1, 2027 (UTC). Check the Lifetime offer and local checkout price in HushFlow before paying.';
    }
    if (!ended) timer = setTimeout(sync,Math.min((now < start ? start : end) - now,86400000));
  }
  sync();
  window.addEventListener('pageshow',sync);
  document.addEventListener('visibilitychange',() => { if (!document.hidden) sync(); });
})();
