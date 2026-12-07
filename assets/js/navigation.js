const menuButton = document.querySelector('.header__menu');
const menu = document.querySelector('#main-navigation');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Atidaryti navigaciją' : 'Uždaryti navigaciją');
  menu.classList.toggle('is-open', !isOpen);
});
menu.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Atidaryti navigaciją');
});
