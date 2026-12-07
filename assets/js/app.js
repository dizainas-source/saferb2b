const story = document.querySelector('.story');
const visual = document.querySelector('.story__visual');
const hero = document.querySelector('.story__hero');
const services = document.querySelector('.services');
const contact = document.querySelector('.contact');
const footer = document.querySelector('.footer');
const motion = matchMedia('(min-width: 769px) and (prefers-reduced-motion: no-preference)');
const mobileMotion = matchMedia('(max-width: 768px) and (prefers-reduced-motion: no-preference)');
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
  document.documentElement.classList.toggle('has-mobile-story', mobileMotion.matches);
  if (mobileMotion.matches) {
    [visual, hero, services, contact].forEach((element) => element.style.removeProperty('transform'));
    services.style.removeProperty('opacity');
    const distance = Math.max(1, innerHeight * .6);
    const raw = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / distance));
    const progress = raw;
    story.style.setProperty('--mobile-x', `${-16.026 * progress}vw`);
    story.style.setProperty('--mobile-y', `${-54.103 * progress}vw`);
    story.style.setProperty('--mobile-scale', 1 - (204 / 936) * progress);
    story.style.setProperty('--mobile-hero-y', `${-347 / 390 * innerWidth * progress}px`);
    story.style.setProperty('--mobile-services-top', `${Math.max(0, Math.min(innerHeight * .4305, innerHeight - services.offsetHeight - 16))}px`);
    story.style.setProperty('--mobile-services-y', `${(1 - progress) * innerHeight * 420 / 748}px`);
    story.style.setProperty('--mobile-services-opacity', progress);
    story.style.setProperty('--mobile-cover-y', `${-69.49 * progress}vw`);
    const scroll = -story.getBoundingClientRect().top;
    const contactDistance = Math.max(1, story.offsetHeight - innerHeight * .25 - distance);
    const second = Math.max(0, Math.min(1, (scroll - distance) / contactDistance));
    const glow = Math.max(Math.sin(Math.PI * progress), Math.sin(Math.PI * second));
    const contactOffset = 96 * (1 - second);
    story.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
    contact.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
    footer.style.marginTop = `${contactOffset}px`;
    visual.style.setProperty('--edge-glow', (glow * .7).toFixed(3));
    return;
  }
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
  // Keep the service composition together on tall, narrow desktop viewports.
  const extraSpace = Math.max(0, innerHeight - innerWidth * 1080 / 1920);
  const verticalOffset = Math.min(extraSpace * .5, Math.max(0, innerHeight - innerWidth * 617 / 1920 - services.offsetHeight - 96)) * progress;
  const heroOffset = extraSpace * .5 * (1 - progress);
  visual.style.transform = `translate(${-29.79 * progress}vw, calc(${-11.51 * progress}vw + ${verticalOffset + heroOffset}px)) scale(${scale})`;
  hero.style.transform = `translateY(${-718 / 1080 * innerHeight * progress}px)`;
  services.style.transform = `translate(-50%, ${(1 - progress) * innerWidth * 1072 / 1920 + verticalOffset}px)`;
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
  if (mobileMotion.matches) {
    const servicesStop = start + innerHeight * .6;
    return [start, servicesStop, start + story.offsetHeight - innerHeight * .25];
  }
  const servicesStop = start + Math.max(1, story.offsetHeight - innerHeight);
  return [start, servicesStop, servicesStop + 647 / 1080 * innerHeight];
}

function animateToStoryStop(target) {
  cancelAnimationFrame(animationFrame);
  const start = scrollY;
  const began = performance.now();
  animationDirection = Math.sign(target - start);
  function frame(now) {
    if (!motion.matches && !mobileMotion.matches) { animationFrame = 0; return; }
    const time = Math.min(1, (now - began) / transitionDuration);
    const eased = time * time * (3 - 2 * time);
    scrollTo(0, start + (target - start) * eased);
    animationFrame = time < 1 ? requestAnimationFrame(frame) : 0;
  }
  animationFrame = requestAnimationFrame(frame);
}

addEventListener('wheel', (event) => {
  if ((!motion.matches && !mobileMotion.matches) || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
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

// One vertical swipe starts one transition; later swipes navigate from the reached state.
let touchGesture = null;
addEventListener('touchstart', (event) => {
  if (!mobileMotion.matches || event.touches.length !== 1 || event.target.closest('input, textarea, select, .header__menu, .header nav')) return;
  const stops = storyStops();
  if (scrollY < stops[0] - 2 || scrollY > stops[2] + 2) return;
  touchGesture = { x: event.touches[0].clientX, y: event.touches[0].clientY, handled: false };
}, { passive: true });
addEventListener('touchmove', (event) => {
  if (!touchGesture || !mobileMotion.matches || event.touches.length !== 1) return;
  const dx = event.touches[0].clientX - touchGesture.x;
  const dy = event.touches[0].clientY - touchGesture.y;
  if (Math.abs(dx) > Math.abs(dy)) { touchGesture = null; return; }
  const direction = dy < 0 ? 1 : -1;
  const stops = storyStops();
  const target = direction > 0
    ? stops.find((stop) => stop > scrollY + 2)
    : [...stops].reverse().find((stop) => stop < scrollY - 2);
  if (!touchGesture.handled && !animationFrame && target === undefined) { touchGesture = null; return; }
  if (event.cancelable) event.preventDefault();
  if (touchGesture.handled || Math.abs(dy) < 10) return;
  touchGesture.handled = true;
  if (animationFrame && direction === animationDirection) return;
  if (target !== undefined) animateToStoryStop(target);
}, { passive: false });
addEventListener('touchend', () => { touchGesture = null; }, { passive: true });
addEventListener('touchcancel', () => { touchGesture = null; }, { passive: true });

function requestRender() { if (!scheduled) { scheduled = true; requestAnimationFrame(renderStory); } }
addEventListener('scroll', requestRender, { passive: true });
addEventListener('resize', requestRender);
motion.addEventListener('change', requestRender);
mobileMotion.addEventListener('change', requestRender);
requestRender();
