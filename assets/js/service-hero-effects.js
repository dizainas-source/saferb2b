(() => {
  const view = document.querySelector('.service-hero__effect');
  if (!view) return;
  const image = view.querySelector('img');
  const canvas = view.querySelector('canvas');
  const shade = view.querySelector('.service-hero__effect-shade');
  const context = canvas.getContext('2d');
  if (!context) return;
  const desktop = matchMedia('(min-width: 75.001rem)');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, effect, frame = 0, previous = null, elapsed = 0;
  const width = 2048, height = 853;
  canvas.width = width; canvas.height = height;
  const makeCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const uptime = view.dataset.effect === 'saferuptime';
  const scale = uptime ? 260 / 168.5 : 260 / 447;
  const x = uptime ? 1484.5 - 513 * scale : 1484.5 - 1353 * scale;
  const y = uptime ? 310 - 248 * scale : 310 - 650 * scale;
  async function prepare() {
    await image.decode();
    if (uptime) {
      effect = window.createSaferUptimeEffect(null);
    } else {
      const entries = await Promise.all(['incoming', 'outgoing', 'shield', 'embers'].map(async name => {
        const img = new Image(); img.src = `assets/images/service-card-rim-${name}.webp`; await img.decode(); return [name, img];
      }));
      effect = window.createSaferCodeEffect(Object.fromEntries(entries), makeCanvas);
    }
    refresh();
  }
  function tick(now) {
    if (previous !== null) elapsed += Math.min(90, now - previous) / 1000;
    previous = now;
    context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, width, height);
    context.setTransform(scale, 0, 0, scale, x, y);
    if (uptime) {
      const time = elapsed % 8;
      // Gradually dim the whole artwork, ignite, then keep the edges gently alive.
      const phase = time < 1.8 ? time * (2.24 / 1.8) : Math.min(3.45, 2.24 + time - 1.8);
      const fadeIn = Math.min(1, Math.max(0, (time - 2.2) / .8));
      const fadeOut = Math.min(1, Math.max(0, (8 - time) / .8));
      const ambient = .35 * fadeIn * fadeOut * (.7 + .3 * Math.sin(time * 2.1));
      shade.style.opacity = String(.82 * (1 - effect.power(phase)));
      effect.draw(context, phase, { overlayOnly: true, ambient });
    } else effect.draw(context, elapsed);
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame); previous = null;
    if (effect && desktop.matches && motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    else { context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, width, height); if (shade) shade.style.opacity = '0'; }
  }
  desktop.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  prepare().catch(() => {});
})();
