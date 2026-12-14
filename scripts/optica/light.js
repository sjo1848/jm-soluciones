import { vertex, fragment } from "./geometry.js";
import { createEclipse } from "./eclipse.js";
const stage = document.querySelector("#optica");
const canvas = stage.querySelector("canvas");
const surface = stage.querySelector(".surface");
const play = stage.querySelector(".play");
const still = stage.querySelector("img");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function init() {
  const disk = stage.dataset.art === "1";
  const eclipse = disk ? createEclipse(canvas) : null;
  const gl = disk
    ? null
    : canvas.getContext("webgl2", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "low-power",
      });
  function createWeave() {
    const program = gl.createProgram();
    for (const [type, code] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 0);
    const loc = (k) => gl.getUniformLocation(program, k);
    const weave = loc("weave");
    const phase = loc("phase"),
      hand = loc("hand"),
      scale = loc("scale"),
      samples = loc("samples");
    gl.uniform1i(loc("scene"), Number(stage.dataset.art));
    let count = 0;
    const strata = loc("strata");
    const aspect = loc("aspect"),
      horizon = loc("horizon");
    function quality() {
      count = compact ? 2250 : 12000;
      gl.uniform1f(samples, 20500 / count);
      gl.uniform1f(strata, compact ? 96 : 260);
    }
    function draw(progress, x, y) {
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(
        phase,
        progress * (1.65 - 0.3 * progress - 0.35 * progress * progress),
      );
      gl.uniform2f(hand, x, y);

      gl.uniform1i(weave, 1);
      gl.drawArrays(
        gl.LINE_STRIP,
        0,
        (compact ? 96 : 260) *
          (stage.dataset.art === "0" ? (compact ? 66 : 108) : 86),
      );
      gl.uniform1i(weave, 0);
      gl.drawArrays(gl.POINTS, 0, count);
      gl.uniform1i(weave, 2);
      gl.drawArrays(gl.POINTS, 0, compact ? 1060 : 3400);
    }
    function resize(box) {
      if (!box.clientWidth || !box.clientHeight) return;
      const ratio = box.clientWidth / box.clientHeight;
      const density = Math.min(
        devicePixelRatio,
        2,
        (compact ? 840 : 1920) / Math.max(box.clientWidth, box.clientHeight),
      );
      canvas.width = Math.round(box.clientWidth * density);
      canvas.height = Math.round(box.clientHeight * density);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform1f(aspect, ratio);
      const top =
        parseFloat(getComputedStyle(stage.parentElement).paddingTop) /
        box.clientHeight;
      gl.uniform1f(
        horizon,
        stage.dataset.art === "2"
          ? 0.74
          : Math.min(0.34, Math.max(0.24, top - 0.088)),
      );
      gl.uniform1f(scale, Math.sqrt((canvas.width * canvas.height) / 1296000));
      quality();
    }
    return { draw, resize };
  }
  let compact = false;
  const engine = eclipse || (!disk && gl && createWeave());
  if (!engine) return;
  function start() {
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame = 0,
      time = 0,
      previous = 0,
      active = false,
      playing = true;
    const duration = 4900;
    let slowFrames = 0,
      first = true;
    function request() {
      if (active && !frame) frame = requestAnimationFrame(tick);
    }
    function state(run) {
      playing = run;
      play.classList.toggle("playing", run);
      play.setAttribute(
        "aria-label",
        run ? "Pausar animación" : "Reproducir animación",
      );
    }
    function tick(now) {
      frame = 0;
      const dt = previous ? now - previous : 16;
      if (gl && !compact && dt > 40 && ++slowFrames === 3) {
        compact = true;
        resize();
      }
      previous = now;
      if (playing) {
        time = Math.min(duration, time + dt);
        if (time >= duration) state(false);
      }
      const f = 1 - Math.exp(-dt / 160);
      x += (tx - x) * f;
      y += (ty - y) * f;
      engine.draw(time / duration, x, y);
      if (first) {
        first = false;
        still.hidden = true;
      }
      if (playing || Math.abs(x - tx) + Math.abs(y - ty) > 0.002) request();
      else previous = 0;
    }
    function resize() {
      if (reduced.matches) return;
      engine.resize(surface.parentElement);
      request();
    }
    let inView = false;
    function visibility() {
      active =
        inView &&
        !document.hidden &&
        !reduced.matches &&
        !document.querySelector("dialog[open]") &&
        !gl?.isContextLost();
      if (active) request();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    }
    function mode() {
      canvas.hidden =
        surface.hidden =
        play.hidden =
          reduced.matches || gl?.isContextLost();
      eclipse?.visible(!canvas.hidden);
      if (!canvas.hidden) resize();
      first = true;
      still.hidden = false;
      visibility();
    }
    new ResizeObserver(resize).observe(surface.parentElement);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      visibility();
    }).observe(stage);
    new MutationObserver(visibility).observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
    });
    document.addEventListener("visibilitychange", visibility);
    canvas.addEventListener("webglcontextlost", mode);
    reduced.addEventListener("change", mode);
    function replay() {
      time = 0;
      previous = 0;
      state(true);
      request();
    }
    play.onclick = () => {
      if (time >= duration) replay();
      else {
        state(!playing);
        previous = 0;
        request();
      }
    };
    let down = null;
    function steer(event) {
      if (event.pointerType !== "mouse" && down === null) return;
      const box = surface.getBoundingClientRect();
      tx = Math.max(
        -1,
        Math.min(1, ((event.clientX - box.left) * 2) / box.width - 1),
      );
      ty = Math.max(
        -1,
        Math.min(1, ((event.clientY - box.top) * 2) / box.height - 1),
      );
      request();
    }
    surface.onpointerdown = (e) => {
      down = e.clientX;
      surface.setPointerCapture(e.pointerId);
      steer(e);
    };
    surface.onpointermove = steer;
    surface.onpointerup = (e) => {
      if (down !== null && Math.abs(e.clientX - down) < 6) replay();
      down = null;
    };
    surface.onpointercancel = () => {
      down = null;
      tx = ty = 0;
      request();
    };
    surface.onpointerleave = (e) => {
      if (down === null && e.pointerType === "mouse") {
        tx = ty = 0;
        request();
      }
    };
    surface.onclick = (e) => {
      if (e.detail === 0) replay();
    };
    surface.onkeydown = (e) => {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      tx = Math.max(
        -1,
        Math.min(1, tx + ({ ArrowLeft: -0.25, ArrowRight: 0.25 }[e.key] || 0)),
      );
      ty = Math.max(
        -1,
        Math.min(1, ty + ({ ArrowUp: -0.25, ArrowDown: 0.25 }[e.key] || 0)),
      );
      request();
    };
    state(true);
    mode();
  }
  start();
}
if (reduced.matches) reduced.addEventListener("change", init, { once: true });
else init();
