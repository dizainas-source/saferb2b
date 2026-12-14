const story = document.querySelector('.story');
const visual = document.querySelector('.story__visual');
const hero = document.querySelector('.story__hero');
const services = document.querySelector('.services');
const contact = document.querySelector('.contact');
const footer = document.querySelector('.footer');
const motion = matchMedia('(width > 48rem) and (prefers-reduced-motion: no-preference)');
const mobileMotion = matchMedia('(max-width: 48rem) and (prefers-reduced-motion: no-preference)');

let scheduled = false;

// Render the existing layers from the current page position.
function renderStory() {
  scheduled = false;
  story.classList.toggle('story--animated', motion.matches || mobileMotion.matches);
  document.documentElement.classList.toggle('has-mobile-story', mobileMotion.matches);
  if (mobileMotion.matches) {
    story.style.removeProperty('--story-extra-height');
    [visual, hero, services, contact].forEach((element) => element.style.removeProperty('transform'));
    services.style.removeProperty('opacity');
    const distance = Math.max(1, innerHeight * .6);
    const raw = Math.max(0, Math.min(1, -story.getBoundingClientRect().top / distance));
    const progress = raw;
    services.inert = progress < .85;
    const bottomSpace = parseFloat(getComputedStyle(services).rowGap) || 32;
    const stageHeight = Math.max(innerHeight, services.offsetHeight + bottomSpace + Math.max(240, innerWidth * .85));
    story.style.setProperty('--mobile-stage-height', `${stageHeight}px`);
    const servicesTop = Math.max(0, Math.min(stageHeight * .4305, stageHeight - services.offsetHeight - bottomSpace));
    const visualWidth = visual.offsetWidth;
    // Reserve room for the towers; shorter screens scroll through the larger scene.
    const finalScale = Math.min((732 / 936) * 1.12, Math.max(.25, (servicesTop - 24) / (.34 * visualWidth)));
    const finalWidth = visualWidth * finalScale;
    const artX = (innerWidth - finalWidth) / 2 - visual.offsetLeft;
    const artY = Math.min(-.54103 * innerWidth, servicesTop - finalWidth * .48 - visual.offsetTop);
    story.style.setProperty('--mobile-x', `${artX * progress}px`);
    story.style.setProperty('--mobile-y', `${artY * progress}px`);
    story.style.setProperty('--mobile-scale', 1 + (finalScale - 1) * progress);
    story.style.setProperty('--mobile-hero-y', `${-(hero.offsetHeight + 16) * progress}px`);
    story.style.setProperty('--mobile-services-top', `${servicesTop}px`);
    story.style.setProperty('--mobile-services-y', `${(1 - progress) * innerHeight * 420 / 748}px`);
    story.style.setProperty('--mobile-services-opacity', progress);
    story.style.setProperty('--mobile-cover-y', `${-69.49 * progress}vw`);
    story.style.setProperty('--mobile-cover-fade', `${78.72 - (78.72 - 84 / 390 * 100) * progress}vw`);
    const scroll = -story.getBoundingClientRect().top;
    const serviceStop = distance + Math.max(0, stageHeight - innerHeight);
    const contactDistance = Math.max(1, story.offsetHeight - innerHeight * .25 - serviceStop);
    const second = Math.max(0, Math.min(1, (scroll - serviceStop) / contactDistance));
    const glow = Math.max(Math.sin(Math.PI * progress), Math.sin(Math.PI * second));
    let contactOffset = 96 * (1 - second);
    story.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
    contact.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
    if (progress >= .99) {
      const lastButton = services.querySelector('article:last-child .button');
      const desiredGap = parseFloat(getComputedStyle(contact).paddingTop) || 0;
      const currentGap = contact.getBoundingClientRect().top - lastButton.getBoundingClientRect().bottom;
      contactOffset += Math.max(0, desiredGap - currentGap);
      story.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
      contact.style.setProperty('--mobile-contact-offset', `${contactOffset}px`);
    }
    footer.style.marginTop = `${contactOffset}px`;
    visual.style.setProperty('--edge-glow', (glow * .7).toFixed(3));
    return;
  }
  if (!motion.matches) {
    story.style.removeProperty('--story-extra-height');
    [visual, hero, services, contact, footer].forEach((element) => element.style.removeProperty('transform'));
    services.style.removeProperty('opacity');
    services.inert = false;
    visual.style.removeProperty('--edge-glow');
    footer.style.removeProperty('margin-top');
    story.style.removeProperty('--story-progress');
    return;
  }
  const serviceStyles = getComputedStyle(services);
  const stacked = serviceStyles.getPropertyValue('--services-stacked').trim() === '1';
  const bottomSpace = stacked ? parseFloat(serviceStyles.rowGap) || 32 : 16;
  const extraSpace = Math.max(0, innerHeight - innerWidth * 1080 / 1920);
  const freeSpace = innerHeight - services.offsetTop - services.offsetHeight - bottomSpace;
  const artOffset = Math.min(freeSpace, extraSpace * .5, Math.max(0, freeSpace - 80));
  const visualWidth = visual.offsetWidth;
  const visualLeft = visual.offsetLeft;
  const stackedArtWidth = Math.min(visualWidth * 1920 / 1800, innerHeight * 1.05, 732 + Math.max(0, innerWidth - 768) * .69);
  const artWidth = stacked ? stackedArtWidth : parseFloat(serviceStyles.width) * 1920 / 1020;
  const artTop = stacked
    ? Math.max(services.offsetTop - artWidth * .48, -artWidth * .08 - artOffset)
    : -artWidth * 248 / 1920;
  // Keep the first heading at the same relative point on the artwork at every width.
  const serviceOffset = stacked ? artTop + artOffset + artWidth * .5 - services.offsetTop : artOffset;
  const extraHeight = stacked ? Math.max(0, services.offsetTop + serviceOffset + services.offsetHeight + bottomSpace - innerHeight) : 0;
  story.style.setProperty('--story-extra-height', `${extraHeight}px`);
  const stage = story.querySelector('.story__stage');
  const distance = Math.max(1, story.offsetHeight - stage.offsetHeight);
  const scroll = -story.getBoundingClientRect().top;
  const progress = Math.max(0, Math.min(1, scroll / distance));
  story.style.setProperty('--story-progress', progress);
  // Move the art and copy together when the viewport has less room below them.
  const verticalOffset = serviceOffset * progress;
  const heroOffset = innerWidth <= 1440 ? 0 : extraSpace * .5 * (1 - progress);
  const scale = 1 + (artWidth / visualWidth - 1) * progress;
  const artX = (innerWidth - artWidth) / 2 - visualLeft - .0005 * innerWidth;
  // In the stacked layout, fade the base of the towers behind the first service.
  const artY = artTop - visual.offsetTop;
  visual.style.transform = `translate(${artX * progress}px, ${artY * progress + artOffset * progress + heroOffset}px) scale(${scale})`;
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
  let contactPosition = `calc(${contactOffset}px + var(--home-contact-spacing, 0rem))`;
  contact.style.transform = `translateY(${contactPosition})`;
  if (stacked && progress >= .99) {
    const lastButton = services.querySelector('article:last-child .button');
    const desiredGap = parseFloat(getComputedStyle(contact).paddingTop) || 0;
    const currentGap = contact.getBoundingClientRect().top - lastButton.getBoundingClientRect().bottom;
    contactPosition = `calc(${contactOffset + Math.max(0, desiredGap - currentGap)}px + var(--home-contact-spacing, 0rem))`;
    contact.style.transform = `translateY(${contactPosition})`;
  }
  footer.style.marginTop = contactPosition;
}

// Keep each wheel gesture within one transition; never queue trackpad inertia.
let lastWheelTime = -Infinity;
let lastWheelDirection = 0;
let animationFrame = 0;
let animationDirection = 0;
const gesturePause = 220;
const transitionDuration = 900;

function storyStops() {
  const start = story.getBoundingClientRect().top + scrollY;
  if (mobileMotion.matches) {
    const stage = story.querySelector('.story__stage');
    const entranceStop = start + innerHeight * .6;
    const servicesStop = entranceStop + Math.max(0, stage.offsetHeight - innerHeight);
    const needsReadingStop = servicesStop > entranceStop + 24;
    return [start, ...(needsReadingStop ? [entranceStop] : []), servicesStop, start + story.offsetHeight - innerHeight * .25];
  }
  const stage = story.querySelector('.story__stage');
  const entranceStop = start + Math.max(1, story.offsetHeight - stage.offsetHeight);
  const stacked = getComputedStyle(services).getPropertyValue('--services-stacked').trim() === '1';
  const servicesStop = entranceStop + (stacked ? Math.max(0, stage.offsetHeight - innerHeight) : 0);
  const needsReadingStop = stacked && services.offsetHeight + 48 > innerHeight && servicesStop > entranceStop + 2;
  return [start, ...(needsReadingStop ? [entranceStop] : []), servicesStop, servicesStop + 647 / 1080 * innerHeight];
}

function canScrollMobileServices(direction) {
  if (!mobileMotion.matches) return false;
  const stage = story.querySelector('.story__stage');
  const start = story.getBoundingClientRect().top + scrollY;
  const entrance = start + innerHeight * .6;
  const end = entrance + Math.max(0, stage.offsetHeight - innerHeight);
  if (end <= entrance + 24) return false;
  return direction > 0 ? scrollY >= entrance - 2 && scrollY < end - 2 : scrollY > entrance + 2 && scrollY <= end + 2;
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
  if ((!motion.matches && !mobileMotion.matches) || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) || document.body.classList.contains('menu-open') || (event.target instanceof Element && event.target.closest('input, textarea, select'))) return;
  const now = performance.now();
  const direction = Math.sign(event.deltaY);
  const sameGesture = direction === lastWheelDirection && now - lastWheelTime < gesturePause;
  lastWheelTime = now;
  lastWheelDirection = direction;
  const stops = storyStops();
  const position = scrollY;
  if ((position < stops[0] - 2 || position > stops[stops.length - 1] + 2) && !animationFrame) return;
  if (!animationFrame && canScrollMobileServices(direction)) return;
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
  if (scrollY < stops[0] - 2 || scrollY > stops[stops.length - 1] + 2) return;
  touchGesture = { x: event.touches[0].clientX, y: event.touches[0].clientY, handled: false };
}, { passive: true });
addEventListener('touchmove', (event) => {
  if (!touchGesture || !mobileMotion.matches || event.touches.length !== 1) return;
  const dx = event.touches[0].clientX - touchGesture.x;
  const dy = event.touches[0].clientY - touchGesture.y;
  if (Math.abs(dx) > Math.abs(dy)) { touchGesture = null; return; }
  const direction = dy < 0 ? 1 : -1;
  if (!touchGesture.handled && !animationFrame && canScrollMobileServices(direction)) { touchGesture = null; return; }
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
