// Each page supplies its section boundaries. A missing target means native scrolling.
function installScrollTransitions(targetFor, {
  touchEnabled = () => true,
  touchIgnore = 'input, textarea, select, button, a, nav'
} = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let direction = 0;
  let lastWheel = -Infinity;
  let touch = null;

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    direction = 0;
    lastWheel = -Infinity;
  }

  function goTo(target) {
    const start = scrollY;
    const distance = target - start;
    const reversing = frame && Math.sign(distance) !== direction;
    cancel();
    direction = Math.sign(distance);
    const began = performance.now();
    // A short return near a boundary should not take a full section's travel time.
    const duration = reversing || distance < 0
      ? Math.min(900, Math.max(140, 900 * Math.abs(distance) / (.6 * innerHeight)))
      : 900;
    function step(now) {
      const t = Math.max(0, Math.min(1, (now - began) / duration));
      scrollTo(0, start + distance * t * t * (3 - 2 * t));
      frame = t < 1 ? requestAnimationFrame(step) : 0;
    }
    frame = requestAnimationFrame(step);
  }

  addEventListener('wheel', event => {
    if (reduced.matches || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)
      || document.body.classList.contains('menu-open') || event.target.closest?.('input, textarea, select')) return;
    const next = Math.sign(event.deltaY);
    const now = performance.now();
    if (frame && next === direction) {
      lastWheel = now;
      event.preventDefault();
      return;
    }
    const target = targetFor(next);
    if (target == null) {
      cancel();
      return;
    }
    event.preventDefault();
    // Only the active transition can extend the trackpad inertia window.
    // Native scrolling and ignored events must never renew it.
    if (next === direction && now - lastWheel < 220) return;
    goTo(target);
    lastWheel = now;
  }, { passive: false });

  addEventListener('touchstart', event => {
    touch = null;
    if (reduced.matches || !touchEnabled() || event.touches.length !== 1
      || document.body.classList.contains('menu-open') || event.target.closest?.(touchIgnore)) return;
    const { clientX: x, clientY: y } = event.touches[0];
    touch = { x, y, handled: false };
  }, { passive: true });

  addEventListener('touchmove', event => {
    if (!touch || event.touches.length !== 1 || !touchEnabled()) return;
    const dx = event.touches[0].clientX - touch.x;
    const dy = event.touches[0].clientY - touch.y;
    if (Math.abs(dx) > Math.abs(dy)) { touch = null; return; }
    if (touch.handled) {
      if (event.cancelable) event.preventDefault();
      return;
    }
    const next = dy < 0 ? 1 : -1;
    const target = targetFor(next);
    if (target == null && !(frame && next === direction)) {
      cancel();
      touch = null;
      return;
    }
    if (event.cancelable) event.preventDefault();
    if (Math.abs(dy) < 10) return;
    touch.handled = true;
    if (!(frame && next === direction)) goTo(target);
  }, { passive: false });
  addEventListener('touchend', () => { touch = null; }, { passive: true });
  addEventListener('touchcancel', () => { touch = null; }, { passive: true });
  reduced.addEventListener('change', () => { touch = null; cancel(); });
  document.querySelector('.footer__back-to-top')?.addEventListener('click', cancel);
  return goTo;
}
