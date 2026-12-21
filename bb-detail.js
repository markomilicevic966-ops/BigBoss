(() => {
  'use strict';
  const gallery = document.querySelector('.gallery-panel');
  if (!gallery) return;
  const pictures = JSON.parse(gallery.dataset.screens);
  const image = document.getElementById('gallery-image');
  const count = document.getElementById('gallery-count');
  const lightbox = document.getElementById('lightbox');
  const enlarged = document.getElementById('lightbox-image');
  const lightCount = document.getElementById('lightbox-count');
  const toggle = document.getElementById('gallery-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, paused = reducedMotion.matches, timer;
  function select(i) {
    index = (i + pictures.length) % pictures.length;
    image.src = pictures[index];
    image.alt = image.alt.replace(/\d+$/, String(index + 1));
    count.textContent = (index + 1) + ' / ' + pictures.length;
    enlarged.src = pictures[index];
    enlarged.alt = image.alt;
    lightCount.textContent = count.textContent;
    gallery.querySelectorAll('.thumb').forEach((b, n) => b.setAttribute('aria-current', String(n === index)));
  }
  function schedule() {
    clearInterval(timer);
    if (!paused && !document.hidden && !lightbox.open) timer = setInterval(() => select(index + 1), 6500);
  }
  function updateToggle() {
    toggle.textContent = paused ? '▶ Resume slideshow' : 'Ⅱ Pause slideshow';
    toggle.setAttribute('aria-pressed', String(paused));
    schedule();
  }
  function manuallySelect(i) {
    paused = true;
    select(i);
    updateToggle();
  }
  gallery.querySelectorAll('[data-index]').forEach(b => b.addEventListener('click', () => manuallySelect(Number(b.dataset.index))));
  document.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => manuallySelect(index + Number(b.dataset.step))));
  toggle.addEventListener('click', () => { paused = !paused; updateToggle(); });
  document.getElementById('gallery-open').addEventListener('click', () => { lightbox.showModal(); schedule(); });
  document.getElementById('lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('close', schedule);
  lightbox.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); manuallySelect(index + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) {
      const r = lightbox.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) lightbox.close();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener?.('change', event => { if (event.matches) { paused = true; updateToggle(); } });
  const requirements = document.getElementById('requirementsDialog');
  const openRequirements = document.getElementById('requirementsButton');
  if (requirements && openRequirements) {
    openRequirements.addEventListener('click', () => requirements.showModal());
  }
  updateToggle();
})();
