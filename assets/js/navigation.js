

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
const aboutVisual = document.querySelector('.about-approach__visual img');
const aboutContent = document.querySelector('.about-approach__content');
if (aboutHero && aboutImage && aboutVisual && aboutContent) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let aboutFrame = 0;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => value * value * (3 - 2 * value);
  const rootSize = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
  function reveal(element, distance, minimumOpacity) {
    // Offset is read from layout rather than the transformed rectangle to avoid feedback.
    const previousOffset = Number(element.dataset.motionOffset || 0);
    const top = element.getBoundingClientRect().top - previousOffset;
    const progress = ease(clamp((innerHeight - top) / Math.max(1, innerHeight * .42)));
    const offset = (1 - progress) * distance * rootSize();
    element.dataset.motionOffset = String(offset);
    element.style.transform = `translateY(${offset}px)`;
    element.style.opacity = String(minimumOpacity + (1 - minimumOpacity) * progress);
  }
  function renderAbout() {
    aboutFrame = 0;
    if (reducedMotion.matches) {
      [aboutImage, aboutVisual, aboutContent].forEach(element => {
        element.style.removeProperty('transform');
        element.style.removeProperty('opacity');
        delete element.dataset.motionOffset;
      });
      return;
    }
    const progress = ease(clamp(scrollY / Math.max(1, Math.min(aboutHero.offsetHeight, innerHeight))));
    aboutImage.style.transform = `translateX(${-3 * progress}%) scale(${1 - .05 * progress})`;
    reveal(aboutVisual, .75, .9);
    reveal(aboutContent, 1.25, .82);
  }
  function requestAbout() {
    if (!aboutFrame) aboutFrame = requestAnimationFrame(renderAbout);
  }
  addEventListener('scroll', requestAbout, { passive: true });
  addEventListener('resize', requestAbout);
  reducedMotion.addEventListener('change', requestAbout);
  requestAbout();
}
