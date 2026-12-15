'use strict';

(async function startSaferAiCube() {
  const view = document.querySelector('.service-hero__ai-edges');
  if (!view) return;
  const canvas = view.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  let scene;
  try { scene = await createSaferAiCube(); } catch { return; }
  const desktop = matchMedia('(width > 56.25rem)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, elapsed = 0, last = null, frame = 0;
  function paint() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const mobile = !desktop.matches;
    const scale = mobile ? 256 / 260 : 1;
    // Register the mobile artwork at the same front corner, down to the pixel centre.
    const x = mobile ? 610.5 - scene.columnLip[0] * scale : 0;
    const y = mobile ? 419 - scene.columnLip[1] * scale : 0;
    const sx = canvas.width / (mobile ? 834 : 2048);
    const sy = canvas.height / (mobile ? 834 : 853);
    ctx.setTransform(sx * scale, 0, 0, sy * scale, sx * (x + scene.box.x * scale), sy * (y + scene.box.y * scale));
    scene.draw(ctx, elapsed, motion.matches);
  }
  function fit() {
    const mobile = !desktop.matches;
    const w = mobile ? 834 : 2048, h = mobile ? 834 : 853;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    paint();
  }
  function tick(now) {
    if (last !== null) elapsed += Math.min(110, Math.max(0, now - last)) / 1000;
    last = now;
    if (elapsed >= scene.intro + scene.orbitPeriod) elapsed = scene.intro + (elapsed - scene.intro) % scene.orbitPeriod;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = null;
    if (!motion.matches) elapsed = scene.intro + scene.period * .36;
    if (visible && !document.hidden) {
      fit();
      if (motion.matches) frame = requestAnimationFrame(tick);
    }
  }
  desktop.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  refresh();
})();
