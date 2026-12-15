'use strict';

(async function startSaferAiCard() {
  const view = document.querySelector('.service-card__image--ai');
  if (!view) return;
  const card = view.closest('.service-card');
  const base = view.querySelector('.service-card__ai-base');
  const still = view.querySelector('.service-card__ai-still').getContext('2d');
  const live = view.querySelector('.service-card__ai-canvas').getContext('2d');
  if (!still || !live) return;

  let scene;
  try {
    await base.decode();
    // Let the brighter card artwork show through even at the low point of the pulse.
    scene = await createSaferAiCube({ glassOpacity: .65, minGlow: .2, pulseDepth: .56 });
  } catch { return; }

  // Keep the cube inside the visible crop (down to y=471) of the 776 × 600 artwork.
  const scale = .48;
  const x = 682.25 + (scene.box.x - scene.columnLip[0]) * scale;
  const y = 324.5 + (scene.box.y - scene.columnLip[1]) * scale;
  for (const ctx of [still, live]) {
    ctx.canvas.width = base.naturalWidth;
    ctx.canvas.height = base.naturalHeight;
    ctx.setTransform(scale, 0, 0, scale, x, y);
  }
  const poster = scene.period * .36;
  scene.draw(still, scene.intro + poster);

  const hover = matchMedia('(hover: hover)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, frame = 0, started = null;
  function tick(now) {
    if (started === null) started = now;
    const time = (poster + (now - started) / 1000) % scene.orbitPeriod;
    scene.draw(live, scene.intro + time);
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    const active = visible && !document.hidden && motion.matches && hover.matches &&
      card.matches(':hover, :focus-within');
    if (active && !frame) {
      started = null;
      frame = requestAnimationFrame(tick);
    } else if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    card.classList.toggle('is-ai-active', active);
  }
  card.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') refresh(); });
  card.addEventListener('pointerleave', refresh);
  card.addEventListener('focusin', refresh);
  card.addEventListener('focusout', () => requestAnimationFrame(refresh));
  document.addEventListener('visibilitychange', refresh);
  hover.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(card);
  }
  refresh();
})();
