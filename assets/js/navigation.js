const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);

function clearReveal(element) {
  element.style.removeProperty('transform');
  element.style.removeProperty('opacity');
  delete element.dataset.motionOffset;
}

function reveal(element, distance, minimumOpacity) {
  // Measure from the untransformed position so the animation does not feed back into itself.
  const previousOffset = Number(element.dataset.motionOffset || 0);
  const top = element.getBoundingClientRect().top - previousOffset;
  const progress = element.matches(':focus-within') ? 1 : ease(clamp((innerHeight - top) / Math.max(1, innerHeight * .7)));
  const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const offset = (1 - progress) * distance * rootSize;
  element.dataset.motionOffset = String(offset);
  element.style.transform = `translateY(${offset}px)`;
  element.style.opacity = String(minimumOpacity + (1 - minimumOpacity) * progress);
  return offset;
}

function onScrollMotion(render, focusTargets) {
  let frame = 0;
  function requestRender() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      render();
    });
  }
  addEventListener('scroll', requestRender, { passive: true });
  addEventListener('resize', requestRender);
  focusTargets.forEach(element => {
    element.addEventListener('focusin', requestRender);
    element.addEventListener('focusout', requestRender);
  });
  reducedMotion.addEventListener('change', requestRender);
  requestRender();
}

const contact = document.querySelector('#contact');
const contactForm = contact?.querySelector('.form');
const serviceHero = document.querySelector('.service-hero');
const serviceCards = document.querySelector('.service-cards');
const heroExitScroll = hero => Math.max(0, hero.getBoundingClientRect().bottom + scrollY - innerHeight);

if (serviceHero && serviceCards && contactForm) {
  const cards = [...serviceCards.querySelectorAll('.service-card')];
  const animateForm = document.body.classList.contains('service-page--safercode');
  const animatedItems = animateForm ? [...cards, contactForm] : cards;
  function renderService() {
    if (reducedMotion.matches) {
      serviceHero.style.removeProperty('--service-hero-shade');
      animatedItems.forEach(clearReveal);
      return;
    }
    const distance = Math.max(1, Math.min(serviceHero.offsetHeight, innerHeight));
    const scrollPastHero = scrollY - heroExitScroll(serviceHero);
    serviceHero.style.setProperty('--service-hero-shade', String(ease(clamp(scrollPastHero / distance))));
    cards.forEach(card => reveal(card, 4, .55));
    if (animateForm) reveal(contactForm, 4, .55);
  }
  onScrollMotion(renderService, animatedItems);
  installSectionGestures(serviceCards, contact, 0, serviceHero);
}

// Match the home page's scroll-linked movement while keeping the existing layout.
const aboutHero = document.querySelector('.about-hero');
const aboutImage = document.querySelector('.about-hero__image');
const aboutIntro = document.querySelector('.about-hero__inner');
const aboutVisualFrame = document.querySelector('.about-approach__visual');
const aboutVisual = aboutVisualFrame?.querySelector('img');
const aboutContent = document.querySelector('.about-approach__content');
const approach = document.querySelector('.about-approach');
if (aboutHero && aboutImage && aboutIntro && aboutVisual && aboutContent && approach && contactForm) {
  function renderAbout() {
    if (reducedMotion.matches) {
      aboutHero.style.removeProperty('--about-hero-shade');
      aboutVisualFrame.style.removeProperty('--edge-glow');
      aboutVisualFrame.style.removeProperty('--approach-glow-y');
      [aboutImage, aboutIntro, aboutVisual, aboutContent, contactForm].forEach(clearReveal);
      return;
    }
    const progress = ease(clamp(scrollY / Math.max(1, Math.min(aboutHero.offsetHeight, innerHeight))));
    aboutHero.style.setProperty('--about-hero-shade', String(progress));
    const glowProgress = clamp((progress - .35) / .65);
    aboutVisualFrame.style.setProperty('--edge-glow', (Math.sin(Math.PI * glowProgress) * .35).toFixed(3));
    const visualOffset = reveal(aboutVisual, 4, .55);
    aboutVisualFrame.style.setProperty('--approach-glow-y', `${visualOffset}px`);
    if (aboutContent.offsetWidth) reveal(aboutContent, 7, .3);
    else clearReveal(aboutContent);
    reveal(contactForm, 4, .55);
  }
  onScrollMotion(renderAbout, [contactForm]);
  installSectionGestures(approach, contact, 0);
}

// Keep the section stops in normal flow so longer content can still be scrolled.
function installSectionGestures(middle, last, overflowAllowance, first = null) {
  const transitionDuration = 900;
  let gestureTime = -Infinity;
  let lastWheelDirection = 0;
  let transitionFrame = 0;
  let directionInFlight = 0;
  let touch = null;
  const sectionTop = section => section.getBoundingClientRect().top + scrollY;
  function gestureTarget(direction) {
    const position = scrollY;
    const middleTop = sectionTop(middle);
    const firstStop = first ? heroExitScroll(first) : 0;
    const lastTop = sectionTop(last);
    const lastStop = Math.min(lastTop, document.scrollingElement.scrollHeight - innerHeight);
    const middleOverflow = lastTop - middleTop - innerHeight;
    const middleEnd = middleOverflow > innerHeight * overflowAllowance ? lastTop - innerHeight : middleTop;

    if (direction > 0) {
      if (position < firstStop - 2) return firstStop - position > innerHeight * .8 ? null : firstStop;
      if (position < middleTop - 2) return middleTop;
      if (position >= middleEnd - 2 && position < lastStop - 2) return lastStop;
    } else {
      if (position > middleEnd + 2 && position <= lastStop + 2) return middleEnd;
      if (position > firstStop + 2 && position <= middleTop + 2) return firstStop;
      if (position > innerHeight * .8 && position <= firstStop + 2) return null;
      if (position > 2 && position <= middleTop + 2) return 0;
    }
    return null;
  }
  function goTo(target) {
    cancelAnimationFrame(transitionFrame);
    const start = scrollY;
    const started = performance.now();
    directionInFlight = Math.sign(target - start);
    function step(now) {
      if (reducedMotion.matches) { transitionFrame = 0; return; }
      const progress = clamp((now - started) / transitionDuration);
      const easedProgress = ease(progress);
      scrollTo(0, start + (target - start) * easedProgress);
      transitionFrame = progress < 1 ? requestAnimationFrame(step) : 0;
    }
    transitionFrame = requestAnimationFrame(step);
  }
  addEventListener('wheel', event => {
    if (reducedMotion.matches || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) || document.body.classList.contains('menu-open') || (event.target instanceof Element && event.target.closest('input, textarea, select'))) return;
    const now = performance.now();
    const lastStop = Math.min(sectionTop(last), document.scrollingElement.scrollHeight - innerHeight);
    if (scrollY > lastStop + 2 && !transitionFrame) return;
    const direction = Math.sign(event.deltaY);
    const sameGesture = direction === lastWheelDirection && now - gestureTime < 220;
    gestureTime = now;
    lastWheelDirection = direction;
    if (sameGesture || (transitionFrame && direction === directionInFlight)) { event.preventDefault(); return; }
    const target = gestureTarget(direction);
    if (target === null) return;
    event.preventDefault();
    goTo(target);
  }, { passive: false });
  addEventListener('touchstart', event => {
    if (reducedMotion.matches || event.touches.length !== 1 || document.body.classList.contains('menu-open') || event.target.closest('input, textarea, select, button, a, nav')) return;
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, handled: false };
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || reducedMotion.matches) return;
    const dx = event.touches[0].clientX - touch.x;
    const dy = event.touches[0].clientY - touch.y;
    if (Math.abs(dx) > Math.abs(dy)) { touch = null; return; }
    const direction = dy < 0 ? 1 : -1;
    const target = gestureTarget(direction);
    if (target === null && !touch.handled && !transitionFrame) { touch = null; return; }
    if (event.cancelable) event.preventDefault();
    if (touch.handled || Math.abs(dy) < 10) return;
    touch.handled = true;
    if (transitionFrame && direction === directionInFlight) return;
    if (target !== null) goTo(target);
  }, { passive: false });
  addEventListener('touchend', () => { touch = null; }, { passive: true });
  addEventListener('touchcancel', () => { touch = null; }, { passive: true });
}
