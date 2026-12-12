// A single centreline, shared by the static mark and the projected copper strands.
export const wirePath = 'M-160 551 C95 532 263 330 286 178 C307 59 247 112 244 243 C241 383 205 517 109 475 C32 441 121 320 263 327 C352 331 345 175 416 157 C469 143 371 425 422 424 C466 423 544 108 606 154 C659 194 481 508 639 462 C748 430 774 232 1030 182';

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
  const samples = sample(stage.querySelector('path')!);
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
    const progress = motion.matches ? 1 : Math.min(1, (now - start) / 3100);
    const head = progress * 1.26 - .13;
    const layer = lightLayer!;
    layer.clearRect(0, 0, 800, 650);
    if (progress >= 1 || !visible) return;
    layer.globalCompositeOperation = 'lighter';
    const end = Math.round(head * 400);
    for (let i = Math.max(0, end - 48); i <= Math.min(400, end); i++) {
      const { x, y } = samples[i];
      if (x < 0 || x > 800) continue;
      const intensity = 1 - (end - i) / 49;
      const r = 26 + intensity * 76;
      layer.globalAlpha = .18 * intensity ** 2;
      layer.drawImage(glow, x - r, y - r, r * 2, r * 2);
      layer.globalAlpha = intensity ** 3;
      layer.drawImage(glow, x - 17, y - 17, 34, 34);
    }
    wake();
  }

  // Rasterize the strands once per size. Only the moving highlight changes per frame.
  function copper() {
    const c = ctx!;
    const points = samples.map(({ x, y, nx, ny }, i) => {
      const t = i / 400;
      const angle = t * tau * 4 + .75 * Math.sin(t * 25);
      const radius = 10 + 14 * Math.sin(t * 15 + .5) ** 2 + 32 * Math.abs(2 * t - 1) ** 5;
      const spread = radius * Math.cos(angle);
      const depth = .75 * radius * Math.sin(angle);
      return { x, y, a: nx * spread, b: ny * spread, z: depth };
    });
    c.globalCompositeOperation = 'lighter';
    const gradient = c.createLinearGradient(0, 0, 800, 0);
    for (const [x, color] of [
      [0, '#42170000'],[.12, '#ae4d1e'],[.29,'#ffa964'],[.44,'#81300b'],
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
        c.lineTo(x,y);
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
    const scale = Math.min(1.8, stage.clientWidth * devicePixelRatio / 800);
    canvas.width = Math.round(800 * scale);
    canvas.height = Math.round(650 * scale);
    // The diffuse light does not need the resolution of the fine strands.
    const bloomScale = Math.min(.7, scale);
    pulse.width = Math.round(800 * bloomScale);
    pulse.height = Math.round(650 * bloomScale);
    lightLayer!.setTransform(bloomScale, 0, 0, bloomScale, 0, 0);
    ctx!.setTransform(scale, 0, 0, scale, 0, 0);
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
    wake();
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
    stage.style.setProperty('--tilt-x', y * -15 + 'deg');
    stage.style.setProperty('--tilt-y', x * 20 + 'deg');
  });
  stage.addEventListener('pointerleave', () => {
    stage.style.removeProperty('--tilt-x');
    stage.style.removeProperty('--tilt-y');
  });
  light();
}
