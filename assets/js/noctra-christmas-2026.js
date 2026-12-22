/* Keep the dated HTML useful even when JavaScript is disabled. */
(() => {
  const panel = document.querySelector('#christmas-lifetime');
  if (!panel) return;
  const status = panel.querySelector('[data-winter-status]');
  const details = panel.querySelector('[data-winter-details]');
  const start = Date.parse('2026-12-24T00:00:00Z');
  const end = Date.parse('2026-12-28T00:00:00Z');
  let timer;
  function sync() {
    clearTimeout(timer);
    const now = Date.now();
    const expired = now >= end;
    details.hidden = expired;
    status.textContent = expired
      ? 'This Christmas 2026 offer has ended. See the Free and Premium comparison below for current options.'
      : now < start
        ? 'Coming December 24–27, 2026 (UTC). The promotional price does not start until December 24 at 00:00 UTC.'
        : 'December 24–27, 2026 (UTC): check the Lifetime price in the app before you buy.';
    if (!expired) timer = setTimeout(sync, Math.min((now < start ? start : end) - now, 86400000));
  }
  sync();
  window.addEventListener('pageshow', sync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sync(); });
})();
