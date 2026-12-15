// The header, static fallback and copper projection share the same two strokes.
export const wirePath = 'M68 276 C61 444 286 454 286 278 L286 80 M370 396 L370 99 Q370 63 388 96 L533 372 Q540 385 547 372 L692 96 Q710 63 710 99 L710 396';

interface Sample { x: number; y: number; nx: number; ny: number; }

function sample(path: SVGPathElement) {
  const length = path.getTotalLength();
  return Array.from({ length: 401 }, (_, i): Sample => {
    const distance = length * i / 400;
    const a = path.getPointAtLength(distance);
    const prev = path.getPointAtLength(Math.max(0, distance - 1));
    const next = path.getPointAtLength(Math.min(length, distance + 1));
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const norm = Math.hypot(dx, dy) || 1;
    return { x: a.x, y: a.y, nx: -dy / norm, ny: dx / norm };
  });
}

export function initConductor(stage: HTMLElement) {
  const canvas = stage.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const pulse = stage.querySelector<HTMLCanvasElement>('[data-pulse]')!;
  const lightLayer = pulse.getContext('2d');
  if (!ctx || !lightLayer || !('ResizeObserver' in window) || !('IntersectionObserver' in window)) return;
  const replay = stage.querySelector('button')!;
  const { width, height } = stage.querySelector('svg')!.viewBox.baseVal;
  const samples = sample(stage.querySelector('path')!);
  const joint = samples.findIndex((point, i) => i > 0 && Math.abs(point.x - samples[i - 1].x) > 40);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const bands = 46;
  let visible = false;
  let frame = 0;
  let start = -Infinity;
  const glow = document.createElement('canvas');
  glow.width = glow.height = 160;
  const brush = glow.getContext('2d')!;
  const halo = brush.createRadialGradient(80, 80, 0, 80, 80, 80);
  halo.addColorStop(0, '#fff1bf');
  halo.addColorStop(.09, '#ffb052b0');
  halo.addColorStop(.35, '#fc5c0055');
  halo.addColorStop(1, '#e5450000');
  brush.fillStyle = halo;
  brush.fillRect(0, 0, 160, 160);

  function draw(now: number) {
    frame = 0;
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 2450);
    const head = progress * 1.14;
    const layer = lightLayer!;
    layer.clearRect(0, 0, width + 1, height + 1);
    if (progress >= 1 || !visible) return;
    layer.globalCompositeOperation = 'lighter';
    const end = Math.round(head * 400);
    for (let i = Math.max(0, end - 48); i <= Math.min(400, end); i++) {
      const { x, y } = samples[i];
      if (x < 0 || x > width) continue;
      // Crossfade at the gap so the light never draws a diagonal between J and M.
      const ingress = i < joint ? 1 : Math.min(1, (i - joint) / 10);
      const intensity = (1 - (end - i) / 49) * ingress;
      const r = 22 + intensity * 60;
      layer.globalAlpha = .18 * intensity ** 2;
      layer.drawImage(glow, x - r, y - r, r * 2, r * 2);
      layer.globalAlpha = intensity ** 3;
      layer.drawImage(glow, x - 14, y - 14, 28, 28);
    }
    wake();
  }

  // Rasterize the strands once per size. Only the moving highlight changes per frame.
  function copper() {
    const c = ctx!;
    const points = samples.map(({ x, y, nx, ny }, i) => {
      const t = i / 400;
      const angle = t * tau * 4 + .75 * Math.sin(t * 25);
      const radius = 9 + 12 * Math.sin(t * 15 + .5) ** 2;
      const spread = radius * (.68 + .32 * Math.cos(angle));
      const depth = .57 * radius * Math.sin(angle);
      return { x, y, a: nx * spread, b: ny * spread, z: depth };
    });
    c.globalCompositeOperation = 'lighter';
    const gradient = c.createLinearGradient(0, 0, width, 0);
    for (const [x, color] of [
      [0, '#a84f26'],[.12, '#ffbe7a'],[.29,'#ffa964'],[.44,'#d36f35'],
      [.55,'#ffc989'],[.72,'#d86727'],[.85,'#ffcc8e'],[1,'#5e1807'],
    ] as const) gradient.addColorStop(x, color);
    c.lineJoin = 'round';
    for (let k = 0; k < bands; k++) {
      const u = k / (bands - 1);
      const across = 2 * u - 1;
      const off = Math.sin(k * 72.236);
      const vertical = Math.sin(u * Math.PI * 1.5) + off * .24;
      c.beginPath();
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const x = p.x + p.a * across + p.z * vertical * .52;
        const y = p.y + p.b * across + p.z * vertical;
        // Leave the space between the two letters open.
        if (i === 0 || i === joint) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.lineWidth = k % 7 === 0 ? 1.6 : .64;
      c.strokeStyle = gradient;
      c.globalAlpha = .24 + .54 * off ** 4;
      c.stroke();
    }
    for (let i = 0; i < points.length; i += 2) {
      const { x, y, z } = points[i];
      if (x < 50) continue;
      const strength = Math.sin(i * .052) ** 12;
      const r = 33 + Math.abs(z) + 46 * strength;
      c.globalAlpha = .01 + strength * .054;
      c.drawImage(glow, x - r, y - r, 2 * r, 2 * r);
    }
  }

  function wake() {
    if (!frame && visible) frame = requestAnimationFrame(draw);
  }
  function size() {
    const scale = Math.min(1.8, stage.clientWidth * devicePixelRatio / width);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    // The diffuse light does not need the resolution of the fine strands.
    const bloomScale = Math.min(.7, scale);
    pulse.width = Math.round(width * bloomScale);
    pulse.height = Math.round(height * bloomScale);
    lightLayer!.setTransform(pulse.width / width, 0, 0, pulse.height / height, 0, 0);
    ctx!.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    copper();
    stage.dataset.ready = '';
    wake();
  }
  function light() {
    start = performance.now();
    wake();
  }
  function preference() {
    replay.hidden = motion.matches;
    start = -Infinity;
    lightLayer!.clearRect(0, 0, width + 1, height + 1);
  }
  preference();
  new ResizeObserver(size).observe(stage);
  let onScreen = false;
  function reconcile() {
    visible = onScreen && !document.hidden && !document.querySelector('dialog[open]');
    if (visible) wake();
  }
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    reconcile();
  }).observe(stage);
  document.addEventListener('visibilitychange', reconcile);
  document.addEventListener('budget:open', () => { visible = false; });
  document.addEventListener('budget:close', () => requestAnimationFrame(reconcile));
  replay.addEventListener('click', light);
  canvas.addEventListener('pointerup', event => {
    if (!motion.matches && event.isPrimary && event.button === 0) light();
  });
  motion.addEventListener('change', preference);
  stage.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    stage.style.setProperty('--tilt-x', y * -7 + 'deg');
    stage.style.setProperty('--tilt-y', x * 9 + 'deg');
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--tilt-x');
    stage.style.removeProperty('--tilt-y');
  });
  light();
}
