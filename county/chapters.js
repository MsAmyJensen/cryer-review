// Enhance the same chapter list on mobile. Without JavaScript it stays in flow.
(() => {
  const toggle = document.querySelector('.tl-toggle');
  const rail = document.getElementById(toggle.getAttribute('aria-controls'));
  const compact = matchMedia('(max-width:900px)');
  function setOpen(open) {
    rail.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  function close() { setOpen(false); }
  toggle.addEventListener('click', () => setOpen(!rail.classList.contains('is-open')));
  rail.addEventListener('click', e => {
    if (e.target.closest('a')) close();
  });
  function outside(e) {
    if (rail.classList.contains('is-open') && !rail.contains(e.target) && !toggle.contains(e.target)) close();
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && rail.classList.contains('is-open')) {
      close();
      toggle.focus({preventScroll:true});
    }
  });
  window.addEventListener('hashchange', close);
  compact.addEventListener('change', close);
  document.documentElement.classList.add('tl-has-menu');
})();
