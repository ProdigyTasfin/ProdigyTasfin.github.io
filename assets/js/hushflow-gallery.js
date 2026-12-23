(() => {
  const gallery = document.querySelector('[data-hf-gallery]');
  if (!gallery) return;
  const rail = gallery.querySelector('[data-gallery-rail]');
  const controls = gallery.querySelector('[data-gallery-controls]');
  const prev = gallery.querySelector('[data-gallery-prev]');
  const next = gallery.querySelector('[data-gallery-next]');
  const counter = gallery.querySelector('[data-gallery-count]');
  const cards = Array.from(rail.children);
  if (!cards.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scheduled = false;
  function update() {
    scheduled = false;
    const viewport = rail.getBoundingClientRect();
    const visible = cards.map((card, index) => {
      const box = card.getBoundingClientRect();
      const overlap = Math.min(box.right, viewport.right) - Math.max(box.left, viewport.left);
      return overlap > box.width / 2 ? index : -1;
    }).filter(index => index !== -1);
    if (visible.length) {
      const a = visible[0] + 1, b = visible[visible.length - 1] + 1;
      const label = a === b ? `Screenshot ${a} of ${cards.length}` : `Screenshots ${a}–${b} of ${cards.length}`;
      if (counter.textContent !== label) counter.textContent = label;
    }
    prev.disabled = rail.scrollLeft <= 2;
    next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }
  function move(direction) {
    const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : cards[0].offsetWidth;
    rail.scrollBy({left: direction * step, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  }
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', schedule, {passive:true});
  rail.addEventListener('keydown', e => {
    if (e.target !== rail) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault(); move(e.key === 'ArrowRight' ? 1 : -1);
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      rail.scrollTo({left: e.key === 'Home' ? 0 : rail.scrollWidth, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    }
  });
  window.addEventListener('resize', schedule);
  controls.hidden = false;
  update();
})();
