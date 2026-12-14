(() => {
  const view = document.querySelector('.service-hero__effect');
  if (!view) return;
  const image = view.querySelector('img');
  const canvas = view.querySelector('canvas');
  const shade = view.querySelector('.service-hero__effect-shade');
  const context = canvas.getContext('2d');
  if (!context) return;
  const desktop = matchMedia('(width > 56.25rem)');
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
    // The mobile export is a square crop of the same glass column.
    const mobileScale = 256 / 260;
    const sceneScale = desktop.matches ? 1 : mobileScale;
    const offsetX = desktop.matches ? 0 : 353 - 1484.5 * mobileScale;
    const offsetY = desktop.matches ? 0 : 303 - 310 * mobileScale;
    const canvasX = desktop.matches ? 1 : width / 834;
    const canvasY = desktop.matches ? 1 : height / 834;
    context.setTransform(scale * sceneScale * canvasX, 0, 0, scale * sceneScale * canvasY, (x * sceneScale + offsetX) * canvasX, (y * sceneScale + offsetY) * canvasY);
    if (uptime) {
      const dimEnd = 1.15, firstPulse = .6, secondPulse = .4;
      const igniteAt = dimEnd + firstPulse + secondPulse;
      const cycle = igniteAt + 6.2, time = elapsed % cycle;
      // A longer pulse fades back into darkness, followed by a short pulse and ignition.
      const pulsing = time >= dimEnd && time < igniteAt;
      const smooth = value => { const t = Math.max(0, Math.min(1, value)); return t * t * t * (t * (t * 6 - 15) + 10); };
      const pulseTime = pulsing ? time - dimEnd : 0;
      const first = pulseTime < firstPulse;
      const progress = first ? pulseTime / firstPulse : (pulseTime - firstPulse) / secondPulse;
      const pulse = pulsing ? (first ? .85 : 1) * smooth(progress / .4) * (1 - smooth((progress - .4) / .6)) : 0;
      const phase = time < dimEnd ? time * (2.12 / dimEnd) : pulsing ? 2.12 : Math.min(3.45, 2.24 + time - igniteAt);
      const fadeIn = Math.min(1, Math.max(0, (time - igniteAt - .4) / .8));
      const fadeOut = Math.min(1, Math.max(0, (cycle - time) / .8));
      const ambient = .42 * pulse + .35 * fadeIn * fadeOut * (.7 + .3 * Math.sin(time * 2.1));
      shade.style.opacity = String(.82 * (1 - effect.power(phase)) * (1 - .3 * pulse));
      effect.draw(context, phase, { overlayOnly: true, ambient });
    } else effect.draw(context, elapsed);
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame); previous = null;
    if (effect && motion.matches && visible && !document.hidden) frame = requestAnimationFrame(tick);
    else { context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, width, height); if (shade) shade.style.opacity = '0'; }
  }
  desktop.addEventListener('change', refresh);
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  prepare().catch(() => {});
})();
