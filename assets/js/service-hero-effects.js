(() => {
  document.querySelectorAll('.service-hero__effect, .service-card__shield-view').forEach((view) => {
  const image = view.querySelector('img');
  const canvas = view.querySelector('canvas');
  const shade = view.querySelector('.service-hero__effect-shade');
  const context = canvas.getContext('2d');
  if (!context) return;
  const desktop = matchMedia('(width > 56.25rem)');
  const isCard = view.classList.contains('service-card__shield-view');
  const card = isCard ? view.closest('.service-card') : null;
  const hover = matchMedia('(hover: hover)');
  let cardActive = false;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = true, effect, frame = 0, previous = null, elapsed = 0;
  const width = 2048, height = 853;
  canvas.width = width; canvas.height = height;
  const uptime = view.dataset.effect === 'saferuptime';
  const scale = uptime ? 260 / 168.5 : 1;
  const x = uptime ? 1484.5 - 513 * scale : 0;
  const y = uptime ? 310 - 248 * scale : 0;

  function createColumnShield() {
    // Cache the illuminated shells in the coordinate system of the 2048 × 853 artwork.
    const left = 968;
    const layer = document.createElement('canvas');
    layer.width = width - left;
    layer.height = height;
    const g = layer.getContext('2d');
    g.translate(-left, 0);
    const rimWidth = 1.2;
    const rear = { center: 1229, half: 222, peak: 428, leftY: 561, rightY: 504 };
    const main = { center: 1744.5, half: 288, peak: 116, leftY: 288, rightY: 288 };

    function paintGlass({ center, half, peak, leftY, rightY }) {
      g.save();
      g.translate(center, 0);
      const shell = new Path2D();
      shell.moveTo(-half, 820);
      shell.lineTo(-half, leftY);
      shell.lineTo(0, peak);
      shell.lineTo(half, rightY);
      shell.lineTo(half, 820);

      // The two walls reflect different amounts of light at the front corner.
      const glass = g.createLinearGradient(-half, 0, half, 0);
      glass.addColorStop(0, 'rgba(117,186,255,.36)');
      glass.addColorStop(.12, 'rgba(65,135,255,.09)');
      glass.addColorStop(.495, 'rgba(65,135,255,.025)');
      glass.addColorStop(.5, 'rgba(221,248,255,.28)');
      glass.addColorStop(.58, 'rgba(172,227,255,.13)');
      glass.addColorStop(.84, 'rgba(117,186,255,.06)');
      glass.addColorStop(1, 'rgba(149,211,255,.34)');
      g.fillStyle = glass;
      g.fill(shell);

      // Fade the reflection across the glass without tracing the roof inside it.
      const sheen = g.createLinearGradient(0, peak, 0, leftY + 68);
      sheen.addColorStop(0, 'rgba(172,227,255,.24)');
      sheen.addColorStop(1, 'rgba(117,186,255,0)');
      g.fillStyle = sheen;
      g.fill(shell);

      g.lineJoin = 'miter';
      // Match the blue halo, pale blue rim and icy highlights of SaferUptime.
      g.shadowColor = '#4187ff';
      g.shadowBlur = 22;
      g.strokeStyle = 'rgba(117,186,255,.5)';
      g.lineWidth = 3;
      g.stroke(shell);
      g.shadowColor = '#75baff';
      g.shadowBlur = 8;
      g.strokeStyle = 'rgba(221,248,255,.8)';
      g.lineWidth = rimWidth;
      g.stroke(shell);
      g.restore();
    }

    // The rear roof is asymmetric and partly hidden by the foreground wall.
    const rearClip = new Path2D();
    rearClip.moveTo(left, 0);
    rearClip.lineTo(1485, 0);
    rearClip.lineTo(1485, 614);
    rearClip.lineTo(1360, 666);
    rearClip.lineTo(1360, height);
    rearClip.lineTo(left, height);
    g.save();
    g.clip(rearClip);
    g.globalAlpha = .21;
    paintGlass(rear);
    g.restore();
    paintGlass(main);

    const base = g.createLinearGradient(0, 540, 0, 820);
    base.addColorStop(0, '#000');
    base.addColorStop(1, 'transparent');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = base;
    g.fillRect(left, 0, layer.width, height);

    // Draw the reflection separately so its lower end can fade without masking the shield.
    const sweepLayer = document.createElement('canvas');
    const sweepContext = sweepLayer.getContext('2d');
    function sweep(c, x1, y1, x2, y2, front, size, startCut, endCut) {
      const length = Math.hypot(x2 - x1, y2 - y1);
      const tail = front - 215 * size;
      const lead = front + 54 * size;
      if (lead <= 0 || tail >= length) return;
      c.save();
      c.translate(x1, y1);
      c.rotate(Math.atan2(y2 - y1, x2 - x1));
      sweepLayer.width = Math.ceil(length);
      sweepLayer.height = 64;
      const s = sweepContext;
      s.translate(0, 32);
      const trail = s.createLinearGradient(tail, 0, lead, 0);
      trail.addColorStop(0, 'rgba(61,135,255,0)');
      trail.addColorStop(.4, 'rgba(98,174,255,.42)');
      trail.addColorStop(.68, '#d1efff');
      trail.addColorStop(.82, '#fff');
      trail.addColorStop(1, 'rgba(230,250,255,0)');
      s.fillStyle = trail;
      s.fillRect(0, -rimWidth / 2, length, rimWidth);

      // Join adjacent reflections on the angle bisector, without a gap or double glow.
      s.save();
      s.beginPath();
      s.moveTo(-startCut, -15);
      s.lineTo(length + endCut, -15);
      s.lineTo(length - endCut, 15);
      s.lineTo(startCut, 15);
      s.clip();
      s.translate(front - 42 * size, 0);
      s.scale(124 * size, 15 * size);
      const glow = s.createRadialGradient(0, 0, 0, 0, 0, 1);
      glow.addColorStop(0, 'rgba(134,215,255,.7)');
      glow.addColorStop(.36, 'rgba(102,181,255,.34)');
      glow.addColorStop(1, 'rgba(77,155,255,0)');
      s.fillStyle = glow;
      s.fillRect(-1, -1, 2, 2);
      s.restore();
      if (startCut === 0) {
        const fade = s.createLinearGradient(0, 0, 135 * size, 0);
        fade.addColorStop(0, 'transparent');
        fade.addColorStop(1, '#000');
        s.globalCompositeOperation = 'destination-in';
        s.fillStyle = fade;
        s.fillRect(0, -32, length, 64);
      }
      c.drawImage(sweepLayer, 0, -32);
      c.restore();
    }

    function traceShield(c, { center, half, peak, leftY, rightY }, progress) {
      const size = half / main.half;
      const rise = .53 * progress + .47 * progress * progress * (3 - 2 * progress);
      for (const dir of [-1, 1]) {
        const side = center + dir * half;
        const shoulder = dir < 0 ? leftY : rightY;
        const wall = 740 - shoulder;
        // Continue the same reflection across each corner until both sides meet.
        const distance = wall + Math.hypot(half, shoulder - peak);
        const front = (distance + 270 * size) * rise - 55 * size;
        const slope = Math.atan2(shoulder - peak, half);
        const corner = -dir * 15 * Math.tan((Math.PI / 2 - slope) / 2);
        const tip = -dir * 15 * Math.tan(slope);
        sweep(c, side, 740, side, shoulder, front, size, 0, corner);
        sweep(c, side, shoulder, center, peak, front - wall, size, corner, tip);
      }
    }

    const delay = .15, duration = 1.25, end = delay + duration;
    function draw(c, seconds) {
      if (seconds <= delay) return;
      c.drawImage(layer, left, 0);
      if (seconds >= end) {
        if (!motion.matches) return;
        const progress = ((seconds - end) % 3.4) / 3.4;
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = Math.min(1, progress * 5, (1 - progress) * 5);
        traceShield(c, main, progress);
        c.clip(rearClip);
        c.globalAlpha *= .23;
        traceShield(c, rear, progress);
        c.restore();
        return;
      }

      // Reveal both shields from the base up.
      const t = (seconds - delay) / duration;
      const rise = 680 - 820 * (1 - (1 - t) ** 1.5);
      const mask = c.createLinearGradient(0, rise, 0, rise + 220);
      mask.addColorStop(0, 'transparent');
      mask.addColorStop(1, '#000');
      c.save();
      c.globalCompositeOperation = 'destination-in';
      c.globalAlpha = Math.min(1, t * 7);
      c.fillStyle = mask;
      c.fillRect(left, 0, layer.width, height);
      c.restore();
    }
    return { draw, end };
  }

  async function prepare() {
    await image.decode();
    effect = uptime ? window.createSaferUptimeEffect(null) : createColumnShield();
    if (isCard) elapsed = effect.end;
    refresh();
  }
  function tick(now) {
    if (previous !== null) {
      const delta = now - previous;
      elapsed += (uptime ? Math.min(90, delta) : delta) / 1000;
    }
    previous = now;
    context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, width, height);
    // The mobile export is a square crop of the same glass column.
    const mobileScale = 256 / 260;
    const square = !isCard && !desktop.matches;
    const sceneScale = square ? mobileScale : 1;
    const offsetX = square ? 353 - 1484.5 * mobileScale : 0;
    const offsetY = square ? 303 - 310 * mobileScale : 0;
    const canvasX = square ? width / 834 : 1;
    const canvasY = square ? height / 834 : 1;
    if (isCard) {
      // Map the hero artwork to the existing 2048 × 1583 card illustration.
      const cardScale = 447 / 260;
      const cardY = height / 1583;
      context.setTransform(cardScale, 0, 0, cardScale * cardY, 1799 - 1744.5 * cardScale, (390 - 155 * cardScale) * cardY);
    } else {
      context.setTransform(scale * sceneScale * canvasX, 0, 0, scale * sceneScale * canvasY, (x * sceneScale + offsetX) * canvasX, (y * sceneScale + offsetY) * canvasY);
    }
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
    } else {
      if (isCard && !cardActive) elapsed = effect.end;
      effect.draw(context, elapsed);
      if (!motion.matches || (isCard && !cardActive)) return;
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame); previous = null;
    if (effect && !uptime && !motion.matches) elapsed = effect.end;
    if (effect && (motion.matches || !uptime) && visible && !document.hidden) frame = requestAnimationFrame(tick);
    else { context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, width, height); if (shade) shade.style.opacity = '0'; }
  }
  desktop.addEventListener('change', refresh);
  if (card) {
    function activate(event) {
      if ((event.type === 'pointerenter' && (event.pointerType === 'touch' || !hover.matches)) || cardActive) return;
      cardActive = true;
      elapsed = effect ? effect.end : 0;
      refresh();
    }
    function deactivate() {
      if (card.matches(':hover') || card.matches(':focus-within')) return;
      cardActive = false;
      if (effect) elapsed = effect.end;
      refresh();
    }
    card.addEventListener('pointerenter', activate);
    card.addEventListener('pointerleave', () => requestAnimationFrame(deactivate));
    card.addEventListener('focusin', activate);
    card.addEventListener('focusout', event => { if (!card.contains(event.relatedTarget)) requestAnimationFrame(deactivate); });
    hover.addEventListener('change', () => { if (!hover.matches && !card.matches(':focus-within')) { cardActive = false; if (effect) elapsed = effect.end; refresh(); } });
  }
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); }).observe(view);
  prepare().catch(() => {});
  });
})();
