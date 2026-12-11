const story = document.querySelector('.story');
const visual = document.querySelector('.story__visual');
const hero = document.querySelector('.story__hero');
const services = document.querySelector('.services');
const contact = document.querySelector('.contact');
const footer = document.querySelector('.footer');
const motion = matchMedia('(width > 48rem) and (height > 38rem) and (prefers-reduced-motion: no-preference), (width >= 83.5rem) and (height > 28rem) and (prefers-reduced-motion: no-preference)');
const mobileMotion = matchMedia('(max-width: 48rem) and (height > 38rem) and (prefers-reduced-motion: no-preference)');

let scheduled = false;

// Render the existing layers from the current page position.
function renderStory() {
  scheduled = false;
  story.classList.toggle('story--animated', motion.matches || mobileMotion.matches);
  document.documentElement.classList.toggle('has-mobile-story', mobileMotion.matches);
  if (mobileMotion.matches) {
    [visual, hero, services, contact].forEach((element) => element.style.removeProperty('transform'));
    services.style.removeProperty('opacity');
    const distance = Math.max(1, innerHeight * .6);
    const raw = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / distance));
    const progress = raw;
    services.inert = progress < .85;
    const servicesTop = Math.max(0, Math.min(innerHeight * .4305, innerHeight - services.offsetHeight - 16));
    const visualWidth = visual.offsetWidth;
    // Fit the towers above the copy when there is less vertical room.
    const finalScale = Math.min(732 / 936, Math.max(.25, (servicesTop - 24) / (.34 * visualWidth)));
    const finalWidth = visualWidth * finalScale;
    const artX = (innerWidth - finalWidth) / 2 - visual.offsetLeft;
    const artY = Math.min(-.54103 * innerWidth, servicesTop - finalWidth * .48 - visual.offsetTop);
    story.style.setProperty('--mobile-x', `${artX * progress}px`);
    story.style.setProperty('--mobile-y', `${artY * progress}px`);
    story.style.setProperty('--mobile-scale', 1 + (finalScale - 1) * progress);
    story.style.setProperty('--mobile-hero-y', `${-347 / 390 * innerWidth * progress}px`);
    story.style.setProperty('--mobile-services-top', `${servicesTop}px`);
    story.style.setProperty('--mobile-services-y', `${(1 - progress) * innerHeight * 420 / 748}px`);
    story.style.setProperty('--mobile-services-opacity', progress);
    story.style.setProperty('--mobile-cover-y', `${-69.49 * progress}vw`);
    story.style.setProperty('--mobile-cover-fade', `${78.72 - (78.72 - 84 / 390 * 100) * progress}vw`);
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
    services.inert = false;
    visual.style.removeProperty('--edge-glow');
    footer.style.removeProperty('margin-top');
    story.style.removeProperty('--story-progress');
    return;
  }
  const distance = Math.max(1, story.offsetHeight - innerHeight);
  const scroll = -story.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, scroll / distance));
  story.style.setProperty('--story-progress', progress);
  const serviceStyles = getComputedStyle(services);
  const stacked = serviceStyles.getPropertyValue('--services-stacked').trim() === '1';
  const visualWidth = visual.offsetWidth;
  const visualLeft = visual.offsetLeft;
  // Move the art and copy together when the viewport has less room below them.
  const extraSpace = Math.max(0, innerHeight - innerWidth * 1080 / 1920);
  const freeSpace = innerHeight - services.offsetTop - services.offsetHeight - 16;
  const serviceOffset = Math.min(freeSpace, extraSpace * .5, Math.max(0, freeSpace - 80));
  const verticalOffset = serviceOffset * progress;
  const heroOffset = innerWidth <= 1440 ? 0 : extraSpace * .5 * (1 - progress);
  // The desktop grid is 1020px wide on the 1920px service artwork in Figma.
  // Leave room for the tower peaks above the stacked services on shorter screens.
  const stackedArtLimit = Math.max(1, (services.offsetTop + serviceOffset - 32) / .34);
  const artWidth = stacked
    ? Math.min(visualWidth * 1920 / 1800, stackedArtLimit)
    : parseFloat(serviceStyles.width) * 1920 / 1020;
  const scale = 1 + (artWidth / visualWidth - 1) * progress;
  const artX = (innerWidth - artWidth) / 2 - visualLeft - .0005 * innerWidth;
  // In the stacked layout, fade the base of the towers behind the first service.
  const artTop = stacked ? services.offsetTop - artWidth * .48 : -artWidth * 248 / 1920;
  const artY = artTop - visual.offsetTop;
  visual.style.transform = `translate(${artX * progress}px, ${artY * progress + verticalOffset + heroOffset}px) scale(${scale})`;
  hero.style.transform = `translateY(${-718 / 1080 * innerHeight * progress}px)`;
  const horizontalOffset = stacked ? 0 : (1 - progress) * (visualLeft + visualWidth / 2 - innerWidth / 2);
  services.style.transform = `translate(calc(-50% + ${horizontalOffset}px), ${(1 - progress) * innerWidth * 1072 / 1920 + verticalOffset}px)`;
  const serviceOpacity = stacked ? progress : Math.max(0, (progress - .75) / .25);
  services.style.opacity = serviceOpacity;
  services.inert = serviceOpacity < .85;
  const second = Math.max(0, Math.min(1, (scroll - distance) / (647 / 1080 * innerHeight)));
  const glow = Math.max(Math.sin(Math.PI * progress), Math.sin(Math.PI * second));
  visual.style.setProperty('--edge-glow', (glow * .7).toFixed(3));
  const contactOffset = (234 - 301 * second) / 1080 * innerHeight;
  const contactPosition = `calc(${contactOffset}px + var(--home-contact-spacing, 0rem))`;
  contact.style.transform = `translateY(${contactPosition})`;
  footer.style.marginTop = contactPosition;
}

// Keep each wheel gesture within one transition; never queue trackpad inertia.
let lastWheelTime = -Infinity;
let animationFrame = 0;
let animationDirection = 0;
const gesturePause = 220;
const transitionDuration = 900;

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

hero.querySelector('a[href="#services"]').addEventListener('click', event => {
  if ((!motion.matches && !mobileMotion.matches) || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  animateToStoryStop(storyStops()[1]);
});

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
