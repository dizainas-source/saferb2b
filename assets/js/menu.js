(() => {
  const button = document.querySelector('.header__menu');
  const menu = document.querySelector('#main-navigation');
  const brand = document.querySelector('.header .brand');
  const languages = document.querySelector('.language-switch');
  if (!button || !menu) return;

  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Uždaryti navigaciją' : 'Atidaryti navigaciją');
  }
  button.addEventListener('click', () => {
    if (languages) languages.open = false;
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', event => { if (event.target.closest('a')) setOpen(false); });
  brand?.addEventListener('click', () => setOpen(false));
  if (languages) {
    languages.addEventListener('toggle', () => {
      if (languages.open) setOpen(false);
    });
    document.addEventListener('click', event => {
      if (languages.open && !languages.contains(event.target)) languages.open = false;
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && languages?.open) {
      languages.open = false;
      languages.querySelector('summary').focus();
      return;
    }
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
  matchMedia('(min-width: 75.0625rem)').addEventListener('change', event => { if (event.matches) setOpen(false); });
})();

const backToTop = document.querySelector('.footer__back-to-top');
if (backToTop) {
  document.documentElement.classList.add('back-to-top-ready');
  const updateBackToTop = () => {
    const scrollable = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    backToTop.classList.toggle('is-visible', scrollable > 0 && scrollY >= scrollable * .45);
  };
  addEventListener('scroll', updateBackToTop, { passive: true });
  addEventListener('resize', updateBackToTop);
  backToTop.addEventListener('click', event => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  updateBackToTop();
}
