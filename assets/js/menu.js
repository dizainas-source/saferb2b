(() => {
  const button = document.querySelector('.header__menu');
  const menu = document.querySelector('#main-navigation');
  if (!button || !menu) return;

  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Uždaryti navigaciją' : 'Atidaryti navigaciją');
  }
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
  matchMedia('(min-width: 60.0625rem)').addEventListener('change', event => { if (event.matches) setOpen(false); });
})();
