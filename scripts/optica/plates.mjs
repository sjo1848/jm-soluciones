// Generate two original depth planes per composition. Run from the repo root.
import { createRequire } from "node:module";
const sharp = createRequire(
  new URL("../../site/package.json", import.meta.url),
)("sharp");
const { sin, cos, exp, abs, PI } = Math;
const clamp = (x) => Math.min(1, Math.max(0, x));
const bell = (x) => exp(-x * x);
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
let seed = 77;
const rand = () =>
  (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;

// A twisted sheet with hairline grooves running along the rolling direction.
// Near grazing incidence, the reflection narrows to a polished edge.
function silk(x, y, near) {
  const a = near ? x : -0.89 * x - 0.21;
  const turn = sin(a * 4.65 + 0.32);
  const center = 0.302 + 0.063 * sin(4.9 * a + 0.35) + 0.092 * a * a;
  const width = 0.009 + 0.122 * abs(turn);
  const v = (y - center) / width;
  const edge = (abs(v) - 1) * width;
  const streak = 0.36 + 0.64 * bell((a + 0.26) * 3);
  if (edge > 0) return 0.094 * streak * exp(-edge * 52);
  const slope = 1.2 * cos(4.9 * a + 0.35) + v * turn;
  const glint = bell(4.4 * (slope + 0.65 * sin(v * 3 + a * 4)));
  const rim = exp(edge * 510);
  const grain = 0.65 + 0.35 * sin(v * 208 + a * 19 + sin(v * 17) * 2);
  const band = 0.32 + 0.68 * bell((v + 0.57) * 1.9);
  const reflection =
    0.16 + 0.65 * glint + 1.4 * rim + 0.38 * bell((v + 0.97) * 37);
  const sheen =
    0.45 + 0.55 * bell((a - 0.53) * 3) + 0.63 * bell((a + 0.39) * 3);
  return reflection * sheen * (0.23 + 0.77 * band) * grain + 0.07 * rim;
}

// Layered silhouettes. Fine contours follow each ridge rather than screen space.
function ridge(x, y, near) {
  let light = 0;
  for (let i = 0; i < 3; i++) {
    const p = i + (near ? 3 : 0);
    const a = x + 0.47 * p;
    const peak =
      0.028 * sin(8 * a) +
      0.015 * sin(13 * a + 0.4 * p) +
      0.006 * cos(38 * a) +
      0.002 * sin(97 * a);
    const h = 0.731 + 0.034 * p - 0.134 * x * x + peak + 0.026 * cos(4 * a);
    const d = y - h;
    const exposure = 0.19 + 0.81 * bell(3 * (x - 0.58 * sin(2 + p * 1.4)));
    if (d < 0) {
      light += 0.12 * exposure * exp(d * 65);
      continue;
    }
    const u = a + 0.42 * d;
    const cut = sin(18 * u + 2 * sin(9 * u)) * 0.38 + 0.62;
    const facets =
      0.57 + 0.43 * cos(46 * u + 2 * sin(112 * u + 9 * d) + sin(u * 233));
    const contour = d * (1 + cut * 0.39) + 0.002 * sin(64 * a + 18 * d);
    const veins = 0.28 + 0.72 * (0.5 + 0.5 * cos(contour * 1280)) ** 4;
    const rib = exp(-d * 560);
    light =
      (0.035 + 0.59 * exposure * (0.2 + 0.8 * facets) * cut * veins) *
        exp(-d * 22) +
      exposure * (1.15 * rib + 0.32 * exp(-d * 104)) +
      0.016;
  }
  return light;
}

for (const portrait of [false, true])
  for (const fold of [true, false])
    for (const near of [false, true]) {
      const width = portrait ? 780 : 1920,
        height = portrait ? 1560 : 1200;
      const pixels = Buffer.alloc(width * height * 4);
      for (let i = 0; i < width; i++) {
        const x = ((2 * i) / width - 1) * (portrait ? 0.87 : 1);
        for (let j = 0; j < height; j++) {
          const y = j / height;
          const k = 4 * (j * width + i);
          const bg = fold ? bell((y - 0.31) * 5) : bell((y - 0.74) * 6);
          const z = fold ? silk(x, y, near) : ridge(x, y, near);
          const shade = fold
            ? smooth((0.41 + 0.21 * x * x - y) * 13)
            : smooth((y - 0.62 + 0.13 * x * x) * 16);
          const e = z * shade * (0.98 + 0.04 * rand()) * (fold ? 1.5 : 1.13);
          const alpha = near ? Math.round(clamp(e * 13) * 15) / 15 : 1;
          if (!alpha) continue;
          const tone = e / alpha;
          const haze = near ? 0 : bg * (0.68 + 0.32 * cos(x * 4));
          const noise = (rand() - 0.5) * 2;
          for (let c = 0; c < 3; c++) {
            const gain = [2.85, 1.18, 0.44][c];
            const ambient = near
              ? 0
              : [10 + 47 * haze, 9 + 20 * haze, 15 + 13 * haze][c];
            pixels[k + c] = Math.round(
              255 * clamp((ambient + noise) / 255 + 1 - exp(-gain * tone)),
            );
          }
          pixels[k + 3] = Math.round(255 * alpha);
        }
      }
      const file =
        (fold ? "pliegue" : "relieve") +
        (near ? "-front" : "") +
        (portrait ? "-vertical" : "") +
        ".webp";
      const plate = sharp(pixels, { raw: { width, height, channels: 4 } });
      if (near)
        plate.extract({
          left: 0,
          top: fold ? 0 : height / 2,
          width,
          height: height / 2,
        });
      await plate
        .webp({ quality: 81, alphaQuality: 44 })
        .toFile(new URL(file, import.meta.url).pathname);
    }
