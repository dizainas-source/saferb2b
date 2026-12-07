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

// Render the existing layers from the current page position.
function renderStory() {
  scheduled = false;
  if (!motion.matches) {
    [visual, hero, services, contact, footer].forEach((element) => element.style.removeProperty('transform'));
    services.style.removeProperty('opacity');
    visual.style.removeProperty('--edge-glow');
    footer.style.removeProperty('margin-top');
    return;
  }
  const distance = Math.max(1, story.offsetHeight - innerHeight);
  const scroll = -story.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, scroll / distance));
  const scale = 1 + (1920 / 1800 - 1) * progress;
  visual.style.transform = `translate(${-29.79 * progress}vw, ${-11.51 * progress}vw) scale(${scale})`;
  hero.style.transform = `translateY(${-718 / 1080 * innerHeight * progress}px)`;
  services.style.transform = `translate(-50%, ${(1 - progress) * innerWidth * 1072 / 1920}px)`;
  services.style.opacity = progress;
  const second = Math.max(0, Math.min(1, (scroll - distance) / (647 / 1080 * innerHeight)));
  const glow = Math.max(Math.sin(Math.PI * progress), Math.sin(Math.PI * second));
  visual.style.setProperty('--edge-glow', (glow * .7).toFixed(3));
  const contactOffset = (234 - 301 * second) / 1080 * innerHeight;
  contact.style.transform = `translateY(${contactOffset}px)`;
  footer.style.marginTop = `${contactOffset}px`;
}

// Keep each wheel gesture within one transition; never queue trackpad inertia.
let lastWheelTime = -Infinity;
let animationFrame = 0;
let animationDirection = 0;
const gesturePause = 220;
const transitionDuration = 800;

function storyStops() {
  const start = story.getBoundingClientRect().top + scrollY;
  const servicesStop = start + Math.max(1, story.offsetHeight - innerHeight);
  return [start, servicesStop, servicesStop + 647 / 1080 * innerHeight];
}

function animateToStoryStop(target) {
  cancelAnimationFrame(animationFrame);
  const start = scrollY;
  const began = performance.now();
  animationDirection = Math.sign(target - start);
  function frame(now) {
    if (!motion.matches) { animationFrame = 0; return; }
    const time = Math.min(1, (now - began) / transitionDuration);
    const eased = time * time * (3 - 2 * time);
    scrollTo(0, start + (target - start) * eased);
    animationFrame = time < 1 ? requestAnimationFrame(frame) : 0;
  }
  animationFrame = requestAnimationFrame(frame);
}

addEventListener('wheel', (event) => {
  if (!motion.matches || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const now = performance.now();
  const sameGesture = now - lastWheelTime < gesturePause;
  lastWheelTime = now;
  const stops = storyStops();
  const position = scrollY;
  if ((position < stops[0] - 2 || position > stops[2] + 2) && !animationFrame) return;
  const direction = Math.sign(event.deltaY);
  if (sameGesture || (animationFrame && direction === animationDirection)) {
    event.preventDefault();
    return;
  }
  const target = direction > 0
    ? stops.find((stop) => stop > position + 2)
    : [...stops].reverse().find((stop) => stop < position - 2);
  if (target === undefined) return;
  event.preventDefault();
  animateToStoryStop(target);
}, { passive: false });

function requestRender() { if (!scheduled) { scheduled = true; requestAnimationFrame(renderStory); } }
addEventListener('scroll', requestRender, { passive: true });
addEventListener('resize', requestRender);
motion.addEventListener('change', requestRender);
requestRender();
