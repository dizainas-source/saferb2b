const story = document.querySelector('.story');
const visual = document.querySelector('.story__visual');
const hero = document.querySelector('.story__hero');
const services = document.querySelector('.services');
const contact = document.querySelector('.contact');
const footer = document.querySelector('.footer');
const motion = matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)');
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
let scheduled = false;

// Position is a pure function of scroll, so stopping and reversing never starts a timed animation.
function renderStory() {
  scheduled = false;
  if (!motion.matches) return;
  const distance = Math.max(1, story.offsetHeight - innerHeight);
  const raw = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / distance));
  const progress = raw * raw * (3 - 2 * raw);
  const scale = 1 + (1920 / 1800 - 1) * progress;
  visual.style.transform = `translate(${-29.79 * progress}vw, ${-11.51 * progress}vw) scale(${scale})`;
  hero.style.transform = `translateY(${-718 / 1080 * innerHeight * progress}px)`;
  services.style.transform = `translate(-50%, ${(1 - progress) * innerHeight * .7}px)`;
  const second = Math.max(0, Math.min(1, (-story.getBoundingClientRect().top - distance) / (647 / 1080 * innerHeight)));
  const easedSecond = second * second * (3 - 2 * second);
  const contactOffset = (234 - 301 * easedSecond) / 1080 * innerHeight;
  contact.style.transform = `translateY(${contactOffset}px)`;
  footer.style.transform = `translateY(${contactOffset}px)`;
}
function requestRender() { if (!scheduled) { scheduled = true; requestAnimationFrame(renderStory); } }
addEventListener('scroll', requestRender, { passive: true });
addEventListener('resize', requestRender);
motion.addEventListener('change', requestRender);
requestRender();
