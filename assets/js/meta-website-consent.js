/* Optional Meta website measurement; homepage only. No Meta request before consent. */
(() => {
  'use strict';
  const pixelId = '937772939357635';
  const key = 'nextflow-meta-consent-v1';
  const panel = document.getElementById('meta-privacy-panel');
  const settings = document.getElementById('meta-privacy-settings');
  const allow = document.getElementById('meta-privacy-allow');
  const decline = document.getElementById('meta-privacy-decline');
  if (!panel || !settings || !allow || !decline) return;
  const optedOut = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const permittedPage = () => location.protocol === 'https:' &&
    ['nextflow-apps.com', 'www.nextflow-apps.com'].includes(location.hostname) &&
    ['/', '/index.html'].includes(location.pathname) &&
    [...new URLSearchParams(location.search).keys()].every(k => ['fbclid','utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'].includes(k));
  let choice = '';
  let loaded = false;
  let sent = false;
  try { choice = localStorage.getItem(key) || ''; } catch (_) {}
  const save = value => { choice = value; try { localStorage.setItem(key, value); } catch (_) {} };
  const initialize = () => {
    if (choice !== 'allow' || optedOut() || !permittedPage() || sent) return;
    if (!loaded) {
      if (window.fbq) return; // Never modify or duplicate an independently installed pixel.
      const fbq = function() { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
      window.fbq = window._fbq = fbq;
      fbq.push = fbq; fbq.loaded = true; fbq.version = '2.0'; fbq.queue = [];
      fbq('consent', 'grant');
      fbq('set', 'autoConfig', false, pixelId);
      fbq('init', pixelId);
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://connect.facebook.net/en_US/fbevents.js';
      script.referrerPolicy = 'no-referrer';
      document.head.appendChild(script);
      loaded = true;
    } else { window.fbq('consent', 'grant'); }
    window.fbq('track', 'PageView');
    sent = true;
  };
  const clearCookies = () => {
    for (const name of ['_fbp', '_fbc']) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=nextflow-apps.com; SameSite=Lax; Secure';
    }
  };
  const refreshControls = () => { allow.disabled = optedOut() || !permittedPage(); };
  const close = () => { panel.hidden = true; };
  settings.hidden = false;
  settings.addEventListener('click', () => { refreshControls(); panel.hidden = false; });
  allow.addEventListener('click', () => {
    if (optedOut() || !permittedPage()) return;
    save('allow'); close(); initialize();
  });
  decline.addEventListener('click', () => {
    save('decline');
    if (loaded && window.fbq) window.fbq('consent', 'revoke');
    clearCookies(); close();
  });
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    choice = event.newValue || '';
    if (choice !== 'allow' && loaded && window.fbq) { window.fbq('consent', 'revoke'); clearCookies(); }
  });
  refreshControls();
  if (!optedOut() && permittedPage() && !['allow','decline'].includes(choice)) panel.hidden = false;
  else initialize();
})();
