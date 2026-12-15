// Draw in linear light. A pair of blurred exposures scatters the brightest
// portions of each curve before converting the result to display values.
import { createRequire } from "node:module";
const sharp = createRequire(
  new URL("../../site/package.json", import.meta.url),
)("sharp");
const { sin, cos, exp, PI, hypot, abs } = Math;
const bell = (x) => exp(-x * x);
const tau = PI * 2;
for (const portrait of [false, true])
  for (const name of ["filamento", "campo", "arco"]) {
    let seed = 17;
    const random = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const width = portrait ? 840 : 2160,
      height = portrait ? 1680 : 1350;
    const unit = portrait ? 0.76 : 1;
    const N = width * height;
    const emission = new Float32Array(N);
    const active = new Float32Array(N);
    function dot(x, y, r, power, fraction = 0) {
      const cx = x * width,
        cy = y * height;
      r = Math.max(0.73, r * unit);
      for (
        let i = Math.max(0, Math.floor(cx - 2 * r));
        i < Math.min(width, cx + 2 * r);
        i++
      ) {
        for (
          let j = Math.max(0, Math.floor(cy - 2 * r));
          j < Math.min(height, cy + 2 * r);
          j++
        ) {
          const k = i + j * width;
          const e = power * exp(-((i - cx) ** 2 + (j - cy) ** 2) / (r * r));
          emission[k] += e;
          active[k] += e * fraction;
        }
      }
    }
    function path(count, point) {
      let [x, y] = point(0);
      for (let n = 1; n <= count; n++) {
        const [u, v, r, p, f] = point(n / count);
        const d = hypot((u - x) * width, (v - y) * height);
        const steps = Math.ceil(d);
        for (let i = 0; i < steps; i++)
          dot(
            x + ((u - x) * i) / steps,
            y + ((v - y) * i) / steps,
            r,
            (p * d) / (steps * r),
            f,
          );
        x = u;
        y = v;
      }
    }
    if (name === "filamento") {
      // Perspective helix viewed obliquely. The return side falls out of focus.
      path(6500, (t) => {
        const x = 1.14 * t - 0.07;
        const a = tau * ((portrait ? 29 : 66) * t + 1.2 * sin(t * 5));
        const center = 0.283 + 0.047 * cos(t * 7 + 0.6) + 0.023 * sin(t * 12);
        const focus = 0.5 + 0.5 * cos(a);
        const heat =
          0.065 + 2.85 * bell((x - 0.45) * 7) + 0.41 * bell((x - 0.81) * 7);
        const radius = 0.034 + 0.017 * cos(t * 9 + 0.5);
        return [
          x + (portrait ? 0.022 : 0.009) * cos(a),
          center + radius * sin(a),
          1.3 + 2.8 * (1 - focus) ** 3,
          heat * (0.12 + 1.38 * focus ** 2),
          0.34 + 0.66 * focus,
        ];
      });
    } else if (name === "campo") {
      // Lines travel between two poles with different projected inclinations.
      for (let i = 0; i < 68; i++) {
        const q = (i / 67 - 0.5) * 2;
        const amp = 0.085 * q + 0.185 * q ** 5;
        const bright = (0.09 + 0.75 * random() ** 3) * (1 - 0.76 * abs(q) ** 4);
        path(560, (t) => {
          const bend = sin(t * PI);
          const a = 0.5 - 0.5 * cos(t * PI);
          const drift = 0.027 * sin(2 * tau * t + q * 2.4) * bend;
          return [
            0.245 + 0.51 * a - 0.42 * amp * sin(2 * t * PI),
            0.297 - 0.043 * a + amp * bend + drift,
            0.82 + 0.54 * random(),
            bright * (0.35 + 0.65 * bell((t - 0.35 - 0.2 * q) * 9)),
            i % 4 === 0 ? 1 : 0.11,
          ];
        });
      }
      for (let i = 0; i < 48; i++) {
        const side = i % 2;
        const q = random() - 0.5;
        path(320, (t) => [
          0.245 + 0.51 * side + (side ? 1 : -1) * 0.32 * t * t,
          0.297 - 0.043 * side + q * t * 0.77,
          0.88,
          0.22 * exp(-2 * t),
          random(),
        ]);
      }
    } else {
      function arc(ax, ay, bx, by, energy, depth) {
        let points = [
          [ax, ay],
          [bx, by],
        ];
        for (let n = 0; n < (depth === 0 ? 10 : 6); n++) {
          let next = [];
          for (let i = 1; i < points.length; i++) {
            const [x, y] = points[i - 1],
              [u, v] = points[i];
            const offset = (random() - 0.5) * 0.43;
            next.push(
              [x, y],
              [
                (x + u) / 2 + (v - y) * offset,
                (y + v) / 2 - (u - x) * offset * (portrait ? 0.64 : 1),
              ],
            );
          }
          points = [...next, [bx, by]];
        }
        path(points.length - 1, (t) => [
          ...points[Math.round(t * (points.length - 1))],
          depth ? 0.84 : 1.55,
          energy * (0.52 + random()) * (1 - (0.74 * t * depth) / 2),
          depth ? 0.88 : 0.52,
        ]);
        if (depth >= 2) return;
        for (let i = 0; i < (depth ? 5 : 38); i++) {
          const [x, y] = points[Math.floor(random() * points.length)];
          const size = (depth ? 0.052 : 0.19) * (0.22 + 0.78 * random());
          arc(
            x,
            y,
            x + size * (x > 0.5 ? -1 : 1) * random(),
            y + size * (random() - 0.5) * 1.8,
            energy * (0.04 + 0.19 * random()),
            depth + 1,
          );
        }
      }
      arc(-0.03, 0.239, 1.03, 0.254, 2.2, 0);
    }
    for (let i = 0; i < (portrait ? 860 : 2200); i++) {
      const x = random(),
        y = 0.28 + (random() - 0.5) * random() * 0.42;
      dot(x, y, 0.55 + random() ** 8 * 1.5, random() ** 4 * 0.68, random());
    }
    const mono = Buffer.from(emission.map((v) => Math.min(255, 220 * v)));
    const blur = (s) =>
      sharp(mono, { raw: { width, height, channels: 1 } })
        .blur(s)
        .greyscale()
        .raw()
        .toBuffer();
    const core = await blur(5 * unit),
      bloom = await blur(29 * unit);
    for (const front of [false, true]) {
      const data = Buffer.alloc(N * 4);
      for (let k = 0; k < N; k++) {
        const x = (k % width) / width,
          y = Math.floor(k / width) / height;
        const halo =
          (name === "campo" ? 0.24 : name === "arco" ? 0.7 : 0.82) *
          (0.006 * core[k] + 0.013 * bloom[k]);
        const energy = emission[k] * 0.61 + halo;
        const fog =
          bell((y - 0.279) * 7) * (0.26 + 0.74 * bell((x - 0.43) * 3));
        const shade = Math.min(
          1,
          Math.max(0, (y - 0.067) * 15),
          Math.max(0, (0.407 - y + 0.28 * (x - 0.5) ** 2) * 19),
        );
        const light = front ? (active[k] + halo) * shade : 0;
        const alpha = Math.min(1, light * 2);
        const cool = name === "arco" ? bell((x - 0.47) * 3) : 0;
        const gain = [
          2.94 - 1.66 * cool,
          1.04 + 0.71 * cool,
          0.32 + 2.5 * cool,
        ];
        const air = [
          10 + fog * (47 - 41 * cool),
          9 + fog * 18,
          14 + fog * (12 + 31 * cool),
        ];
        for (let c = 0; c < 3; c++) {
          const base = air[c] + (random() - 0.5) * 2;
          const body = base + 255 * (1 - exp(-gain[c] * energy * shade));
          const shine = 255 * (1 - exp(-gain[c] * light * 1.9));
          data[4 * k + c] = Math.min(255, body * (1 - alpha) + shine * alpha);
        }
        data[4 * k + 3] = 255;
      }
      const img = sharp(data, { raw: { width, height, channels: 4 } });
      img.extract({ left: 0, top: 0, width, height: height / 2 });
      await img
        .webp({ quality: front ? 82 : 85 })
        .toFile(
          new URL(
            name +
              (front ? "-front" : "") +
              (portrait ? "-vertical" : "") +
              ".webp",
            import.meta.url,
          ).pathname,
        );
    }
  }
