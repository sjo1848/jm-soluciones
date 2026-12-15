const stage = document.querySelector("#optica");

const surface = stage.querySelector(".surface");
const play = stage.querySelector(".play");
const still = stage.querySelector("img");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function init() {
  const art = stage.dataset.art;
  const woven = art === "pliegue" || art === "relieve";
  const front = stage.querySelector(".foreground");
  const light = stage.querySelector(".exposure");
  let width, height;
  function illuminate(progress, x, y) {
    // Zero speed at both ends of the pass and no jump on replay.
    const angle = Math.PI * (1 - Math.cos(progress * Math.PI));
    const sweep = Math.sin(angle);
    const rise = 1 - Math.cos(angle);
    const dx = (1.5 * sweep + 2 * x) * (art === "pliegue" ? 1 : -1);
    const dy = 0.65 * rise + 1.35 * y;
    // Keep the incandescent core registered with its surrounding glow.
    const backX = dx * 0.55;
    const backY = dy * 0.55;
    if (!woven) still.style.translate = backX + "% " + 2 * backY + "%";
    front.style.translate = woven
      ? dx + "% " + 2 * dy + "%"
      : backX + "% " + 2 * backY + "%";
    const intensity =
      art === "arco" ? Math.sin(angle * 3) * 0.17 + 0.68 : 0.66 + 0.31 * sweep;
    if (!woven) front.style.opacity = String(intensity);
    if (art === "campo") {
      if (!width) return;
      // Trace the central field line between the two poles (electric.mjs).
      const t = angle / (2 * Math.PI);
      light.style.opacity = String(Math.min(1, Math.sin(t * Math.PI) * 5));
      const u = 0.5 - 0.255 * Math.cos(t * Math.PI);
      const v =
        0.297 -
        0.043 * (0.5 - 0.5 * Math.cos(t * Math.PI)) +
        0.027 * Math.sin(4 * Math.PI * t) * Math.sin(Math.PI * t);
      const px = width * (1.09 * (u + backX / 100) - 0.045);
      const py = height * (v + backY / 100);
      light.style.transform =
        "translate(" + px + "px," + py + "px) translate(-50%,-50%)";
    } else {
      light.style.translate =
        45 * sweep + 53 * x + "% " + (2 * rise + 4 * y) + "%";
    }
  }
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

    function request() {
      if (active && !frame) frame = requestAnimationFrame(tick);
    }
    if (art === "campo")
      new ResizeObserver(([{ contentRect }]) => {
        width = contentRect.width;
        height = contentRect.height;
        request();
      }).observe(stage);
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
      previous = now;
      if (playing) {
        time = Math.min(duration, time + dt);
        if (time >= duration) state(false);
      }
      const f = 1 - Math.exp(-dt / 160);
      x += (tx - x) * f;
      y += (ty - y) * f;
      illuminate(time / duration, x, y);
      if (playing || Math.abs(x - tx) + Math.abs(y - ty) > 0.002) request();
      else previous = 0;
    }
    let inView = false;
    function visibility() {
      active =
        inView &&
        !document.hidden &&
        !reduced.matches &&
        !document.querySelector("dialog[open]");
      if (active) request();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    }
    function mode() {
      surface.hidden = play.hidden = reduced.matches;
      if (reduced.matches) {
        for (const node of [front, still, light]) node.style.translate = "";
        front.style.opacity = "";
      }
      visibility();
    }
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
