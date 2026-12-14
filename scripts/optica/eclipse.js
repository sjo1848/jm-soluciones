// Keep the curved limb and the flare in the same coordinate system.
// Only redraw the artwork on resize. The compositor moves the layers between frames.
export function createEclipse(canvas) {
  const sky = canvas.getContext("2d");
  const dust = document.createElement("canvas");
  const air = dust.getContext("2d");
  if (!sky || !air) return;
  const sun = document.createElement("div");
  sun.className = "eclipse-sun";
  const orbit = document.createElement("div");
  orbit.className = "orbit";
  orbit.setAttribute("aria-hidden", "true");
  canvas.before(orbit);
  orbit.append(canvas, dust, sun);
  canvas.className = "limb";
  dust.className = "dust";
  let width, height, base, bend;
  function heightAt(x) {
    return base + bend * x * x;
  }
  function resize(box) {
    if (!box.clientWidth || !box.clientHeight) return;
    if (width === box.clientWidth && height === box.clientHeight) return;
    width = box.clientWidth;
    height = box.clientHeight;
    const dpr = Math.min(
      2.25,
      Math.max(1.2, devicePixelRatio),
      3100 / width,
      Math.sqrt(3800000 / (width * height)),
    );
    const ratio = width / height;
    const broad = Math.min(1, Math.max(0, (ratio - 0.66) / 0.66));
    base =
      Math.min(
        0.34,
        Math.max(
          0.24,
          parseFloat(
            getComputedStyle(box.closest(".introduction")).paddingTop,
          ) /
            height -
            0.088,
        ),
      ) - 0.056;
    bend = 0.195 + 0.105 * broad;
    let seed = 37;
    const rand = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const unit = Math.min(
      1.35,
      Math.max(0.62, Math.sqrt((width * height) / 1296000)),
    );
    for (const layer of [sky, air]) {
      const density = layer === sky ? dpr : Math.min(dpr, 1.1);
      layer.canvas.width = Math.round(width * 1.16 * density);
      layer.canvas.height = Math.round(height * density);
      layer.setTransform(
        layer.canvas.width / (width * 1.16),
        0,
        0,
        layer.canvas.height / height,
        layer.canvas.width * 0.5,
        0,
      );
      layer.globalCompositeOperation = "lighter";
    }
    const span = width * 0.58;
    const limb = new Path2D();
    const edge = heightAt(1.16) * height;
    limb.moveTo(-span, edge);
    limb.quadraticCurveTo(0, 2 * base * height - edge, span, edge);
    // Continuous penumbra. Strokes share the exact same quadratic path.
    const glow = sky.createLinearGradient(-span, 0, span, 0);
    glow.addColorStop(0, "#c4561400");
    glow.addColorStop(0.28, "#f58141b0");
    glow.addColorStop(0.5, "#ffbe7f");
    glow.addColorStop(0.72, "#f58141b0");
    glow.addColorStop(1, "#c4561400");
    sky.strokeStyle = glow;
    for (let n = 1; n <= 32; n++) {
      sky.globalAlpha = 0.034 * (1 - n / 35);
      sky.lineWidth = unit * (1.4 + 140 * (n / 32) ** 3);
      sky.stroke(limb);
    }
    sky.globalAlpha = 0.92;
    sky.lineWidth = Math.max(0.88, 1.28 * unit);
    sky.stroke(limb);
    // A stable seed keeps the points in place through rotations and resizing.
    const count = Math.round(14500 * unit);
    for (let i = 0; i < count; i++) {
      const x = rand() * 2.32 - 1.16;
      const near = i % 7 === 0;
      const layer = near ? air : sky;
      const field = i % 8 === 0;
      const distance = (rand() - 0.57) * 0.49 * rand() ** 1.7;
      const y = field ? rand() * 0.95 : heightAt(x) + distance;
      const intensity = rand() ** 4;
      const falloff =
        Math.min(1, Math.max(0, (y - 0.065) * 11)) *
        Math.min(1, Math.max(0, (0.73 - y) * 4));
      const alpha =
        falloff * (1 - 0.68 * Math.min(1, x * x)) * (field ? 0.44 : 1);
      const px = x * width * 0.5,
        py = y * height;
      const r = unit * (0.32 + intensity * (near ? 1.46 : 0.83));
      if (alpha <= 0) continue;
      if (intensity > 0.973) {
        const radius = r * (near ? 10 : 5);
        const haze = layer.createRadialGradient(px, py, 0, px, py, radius);
        haze.addColorStop(0, "#ffd5a8");
        haze.addColorStop(0.22, "#ffac7244");
        haze.addColorStop(1, "#f87a2200");
        layer.fillStyle = haze;
        layer.globalAlpha = alpha * (near ? 0.62 : 0.27);
        layer.fillRect(px - radius, py - radius, 2 * radius, 2 * radius);
      }
      layer.globalAlpha = alpha * (0.18 + 0.79 * intensity);
      layer.fillStyle =
        intensity > 0.88 ? "#fff2d4" : i % 2 ? "#e38a4f" : "#ffd3a3";
      if (near && intensity > 0.986 && !field) {
        layer.fillRect(px - r * 5, py - 0.3, r * 10, 0.6);
        layer.fillRect(px - 0.3, py - r * 5, 0.6, r * 10);
      }
      layer.beginPath();
      layer.arc(px, py, r, 0, Math.PI * 2);
      layer.fill();
    }
    sun.style.width = Math.round(375 * unit) + "px";
  }
  function draw(progress, x, y) {
    const a = (0.5 - 0.5 * Math.cos(progress * Math.PI)) * Math.PI * 2;
    const drift = 0.053 * x + 0.008 * Math.sin(a);
    const lift = 0.025 * y - 0.006 * Math.sin(a);
    const u = 0.21 * Math.sin(a - 0.35) + 0.43 * x;
    canvas.style.translate = width * drift + "px " + height * lift + "px";
    dust.style.translate =
      width * (drift * 1.32 + 0.005 * Math.sin(2 * a)) +
      "px " +
      height * (lift * 1.4 + 0.009 * Math.cos(a)) +
      "px";
    dust.style.opacity = String(0.78 + 0.2 * Math.sin(a + 0.6));
    sun.style.translate =
      width * (0.5 + drift + u * 0.5) +
      "px " +
      height * (heightAt(u) + lift) +
      "px";
    sun.style.transform =
      "translate(-50%,-50%) scale(" + (0.97 + 0.09 * Math.sin(a - 0.5)) + ")";
  }
  return {
    resize,
    draw,
    visible: (show) => {
      orbit.hidden = !show;
    },
  };
}
