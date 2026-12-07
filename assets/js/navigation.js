

// Darken only the service hero as it leaves the viewport, in both directions.
const serviceHero = document.querySelector('.service-hero');
if (serviceHero) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let shadeFrame = 0;
  function renderShade() {
    shadeFrame = 0;
    const distance = Math.max(1, Math.min(serviceHero.offsetHeight, innerHeight));
    const progress = Math.max(0, Math.min(1, scrollY / distance));
    serviceHero.style.setProperty('--service-hero-shade', reducedMotion.matches ? '0' : String(progress * 0.8));
  }
  function requestShade() {
    if (!shadeFrame) shadeFrame = requestAnimationFrame(renderShade);
  }
  addEventListener('scroll', requestShade, { passive: true });
  addEventListener('resize', requestShade);
  reducedMotion.addEventListener('change', requestShade);
  requestShade();
}

// Match the home page's scroll-linked movement while keeping the existing layout.
const aboutHero = document.querySelector('.about-hero');
const aboutImage = document.querySelector('.about-hero__image');
const aboutIntro = document.querySelector('.about-hero__inner');
const aboutVisual = document.querySelector('.about-approach__visual img');
const aboutContent = document.querySelector('.about-approach__content');
if (aboutHero && aboutImage && aboutIntro && aboutVisual && aboutContent) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let aboutFrame = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const rootSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  function reveal(element, distance, minimumOpacity) {
    // Offset is read from layout rather than the transformed rectangle to avoid feedback.
    const previousOffset = Number(element.dataset.motionOffset || 0);
    const top = element.getBoundingClientRect().top - previousOffset;
    const progress = ease(clamp((innerHeight - top) / Math.max(1, innerHeight * .7)));
    const offset = (1 - progress) * distance * rootSize();
    element.dataset.motionOffset = String(offset);
    if (element === aboutVisual) element.parentElement.style.setProperty('--approach-glow-y', `${offset}px`);
    element.style.transform = `translateY(${offset}px)`;
    element.style.opacity = String(minimumOpacity + (1 - minimumOpacity) * progress);
  }
  function renderAbout() {
    aboutFrame = 0;
    if (reducedMotion.matches) {
      aboutHero.style.removeProperty('--about-hero-shade');
      aboutVisual.parentElement.style.removeProperty('--edge-glow');
      aboutVisual.parentElement.style.removeProperty('--approach-glow-y');
      [aboutImage, aboutIntro, aboutVisual, aboutContent].forEach(element => {
        element.style.removeProperty('transform');
        element.style.removeProperty('opacity');
        delete element.dataset.motionOffset;
      });
      return;
    }
    const progress = ease(clamp(scrollY / Math.max(1, Math.min(aboutHero.offsetHeight, innerHeight))));
    aboutHero.style.setProperty('--about-hero-shade', String(progress));
    const glowProgress = clamp((progress - .35) / .65);
    aboutVisual.parentElement.style.setProperty('--edge-glow', (Math.sin(Math.PI * glowProgress) * .35).toFixed(3));
    reveal(aboutVisual, 4, .55);
    reveal(aboutContent, 7, .3);
  }
  function requestAbout() {
    if (!aboutFrame) aboutFrame = requestAnimationFrame(renderAbout);
  }
  // Match the home page: one gesture moves between the hero and the next section.
  const approach = document.querySelector('.about-approach');
  let gestureTime = -Infinity;
  let transitionFrame = 0;
  let directionInFlight = 0;
  let touch = null;
  const stop = () => approach.getBoundingClientRect().top + scrollY;
  function goTo(target) {
    cancelAnimationFrame(transitionFrame);
    const start = scrollY;
    const started = performance.now();
    directionInFlight = Math.sign(target - start);
    function step(now) {
      if (reducedMotion.matches) { transitionFrame = 0; return; }
      const p = clamp((now - started) / 1200);
      scrollTo(0, start + (target - start) * ease(p));
      transitionFrame = p < 1 ? requestAnimationFrame(step) : 0;
    }
    transitionFrame = requestAnimationFrame(step);
  }
  addEventListener('wheel', event => {
    if (reducedMotion.matches || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY) || document.body.classList.contains('menu-open')) return;
    const now = performance.now();
    const sameGesture = now - gestureTime < 220;
    gestureTime = now;
    const end = stop();
    if (scrollY > end + 2 && !transitionFrame) return;
    const direction = Math.sign(event.deltaY);
    if (sameGesture || (transitionFrame && direction === directionInFlight)) { event.preventDefault(); return; }
    const target = direction > 0 && scrollY < end - 2 ? end : direction < 0 && scrollY > 2 ? 0 : null;
    if (target === null) return;
    event.preventDefault();
    goTo(target);
  }, { passive: false });
  addEventListener('touchstart', event => {
    if (reducedMotion.matches || innerWidth > 768 || event.touches.length !== 1 || document.body.classList.contains('menu-open') || event.target.closest('input, textarea, select, button, a, nav') || scrollY > stop() + 2) return;
    touch = { x: event.touches[0].clientX, y: event.touches[0].clientY, handled: false };
  }, { passive: true });
  addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || reducedMotion.matches) return;
    const dx = event.touches[0].clientX - touch.x;
    const dy = event.touches[0].clientY - touch.y;
    if (Math.abs(dx) > Math.abs(dy)) { touch = null; return; }
    const end = stop();
    const direction = dy < 0 ? 1 : -1;
    const target = direction > 0 && scrollY < end - 2 ? end : direction < 0 && scrollY > 2 ? 0 : null;
    if (target === null && !touch.handled && !transitionFrame) { touch = null; return; }
    if (event.cancelable) event.preventDefault();
    if (touch.handled || Math.abs(dy) < 10) return;
    touch.handled = true;
    if (transitionFrame && direction === directionInFlight) return;
    if (target !== null) goTo(target);
  }, { passive: false });
  addEventListener('touchend', () => { touch = null; }, { passive: true });
  addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  addEventListener('scroll', requestAbout, { passive: true });
  addEventListener('resize', requestAbout);
  reducedMotion.addEventListener('change', requestAbout);
  requestAbout();
}
