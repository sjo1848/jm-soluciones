interface Photo {
  src: string;
  srcset: string;
}

const interval = 6000;
const fadeDuration = 800;

const pauseKey = 'jm.hero.paused';

export function initHeroPhotos(hero: HTMLElement, pause: HTMLButtonElement) {
  let paused = false;
  try {
    paused = localStorage.getItem(pauseKey) === 'true';
  } catch {
    // Keep the choice in memory when browser storage is unavailable.
  }

  function updatePause() {
    pause.hidden = motion.matches;
    pause.querySelector('[data-pause]')!.setAttribute('aria-hidden', String(paused));
    pause.querySelector('[data-resume]')!.setAttribute('aria-hidden', String(!paused));
  }

  const layers = [...hero.querySelectorAll<HTMLImageElement>('[data-hero-layer]')];
  const [first] = layers;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const photos: Photo[] = [
    { src: first.getAttribute('src')!, srcset: first.srcset },
    ...JSON.parse(hero.dataset.heroAlternatives ?? '[]'),
  ];
  const failed = new Set<number>();
  const sizes = first.sizes;

  let layerIndex = 0;
  let photoIndex = 0;
  let visible = false;
  let loaded = document.readyState === 'complete';
  let suspended = false;
  let dialogue = false;
  let timer: number | undefined;
  let running = false;
  let generation = 0;
  let fade: Animation | undefined;
  let prepared: { index: number; layer: HTMLImageElement; ready: Promise<boolean> } | undefined;

  const currentLayer = () => layers[layerIndex];
  const spare = () => layers[1 - layerIndex];
  const canInteract = () => !suspended && !document.hidden && !dialogue;
  const onScreen = () => canInteract() && visible;
  const canAuto = () => loaded && onScreen() && !paused && !motion.matches;

  function nextPhoto() {
    for (let offset = 1; offset < photos.length; offset += 1) {
      const index = (photoIndex + offset) % photos.length;
      if (!failed.has(index)) return index;
    }
    return undefined;
  }

  function prepare(index: number) {
    const inactive = spare();
    if (prepared?.index === index && prepared.layer === inactive) return prepared.ready;
    inactive.sizes = sizes;
    inactive.srcset = photos[index].srcset;
    inactive.src = photos[index].src;
    const request = {
      index, layer: inactive,
      ready: inactive.decode().then(() => true, () => {
        if (prepared === request) failed.add(index);
        return false;
      }),
    };
    prepared = request;
    return request.ready;
  }

  function cancelPreparation() {
    if (!prepared || fade) return;
    const { layer } = prepared;
    prepared = undefined;
    layer.removeAttribute('srcset');
    layer.removeAttribute('src');
  }

  function stopClock() {
    window.clearTimeout(timer);
    timer = undefined;
    generation += 1;
  }

  function schedule(wait = interval) {
    if (timer !== undefined || running || !canAuto()) return;
    const next = nextPhoto();
    if (next === undefined) return;
    void prepare(next);
    timer = window.setTimeout(() => {
      timer = undefined;
      if (canAuto()) void change(next);
    }, wait);
  }

  async function change(index: number) {
    if (running || index === photoIndex || !canInteract()) return;
    if (failed.has(index)) {
      schedule();
      return;
    }

    running = true;
    const token = generation;
    const ready = await prepare(index);
    let started: number | undefined;
    if (ready && token === generation && canAuto()) {
      const next = spare();
      started = performance.now();
      next.dataset.incoming = '';
      if (!motion.matches && typeof next.animate === 'function') {
        try {
          fade = next.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: fadeDuration, easing: 'ease-in-out', fill: 'both',
          });
          await fade.finished.catch(() => {});
        } catch {
          // The decoded layer can be displayed immediately if animation is unavailable.
        }
      }
      next.dataset.active = 'true';
      delete currentLayer().dataset.active;
      layerIndex = 1 - layerIndex;
      photoIndex = index;
      delete next.dataset.incoming;
      fade?.cancel();
      fade = undefined;
      prepared = undefined;
    }
    running = false;
    schedule(started === undefined || token !== generation ? interval : Math.max(0, interval - (performance.now() - started)));
  }

  function reconcile() {
    if (!canAuto()) {
      stopClock();
      if (!onScreen()) cancelPreparation();
    } else {
      schedule();
    }
  }

  pause.addEventListener('click', () => {
    paused = !paused;
    try {
      if (paused) localStorage.setItem(pauseKey, 'true');
      else localStorage.removeItem(pauseKey);
    } catch {
      // A blocked storage write must not prevent the pause.
    }
    updatePause();
    if (paused) fade?.pause();
    else if (fade?.playState === 'paused') fade.play();
    reconcile();
  });
  updatePause();

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    reconcile();
  }, { threshold: .25 });
  observer.observe(hero);

  const ready = () => {
    loaded = true;
    reconcile();
  };

  window.addEventListener('load', ready, { once: true });
  window.addEventListener('pagehide', () => { suspended = true; reconcile(); });
  window.addEventListener('pageshow', () => { suspended = false; reconcile(); });
  document.addEventListener('visibilitychange', reconcile);
  document.addEventListener('budget:open', () => { dialogue = true; reconcile(); });
  document.addEventListener('budget:close', () => { dialogue = false; reconcile(); });
  motion.addEventListener('change', () => {
    updatePause();
    if (motion.matches) {
      stopClock();
      fade?.finish();
      if (!fade) cancelPreparation();
    }
    reconcile();
  });
}
