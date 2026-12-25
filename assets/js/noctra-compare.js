/* Shows one plan, or one other blocker, at a time. The full tables are in the HTML. */
(() => {
  document.querySelectorAll('[data-nc]').forEach((section) => {
    const status = section.querySelector('[data-nc-status]');
    section.dataset.ready = '';
    const show = (radio, announce) => {
      section.dataset.selected = radio.value;
      if (!announce) return;
      const name = radio.closest('label').querySelector('strong').textContent;
      status.textContent = section.dataset.nc === 'plan'
        ? `The table now shows Free and ${name}.`
        : `The table now shows Noctra and ${name}.`;
    };
    section.addEventListener('change', (event) => {
      if (event.target.matches('input[type=radio]')) show(event.target, true);
    });
    const restore = () => { const radio = section.querySelector('input:checked'); if (radio) show(radio, false); };
    restore();
    window.addEventListener('pageshow', restore);
  });
})();
