interface Photo {
  src: string;
  srcset: string;
}

const interval = 6000;
const fadeDuration = 800;

export function initHeroPhotos(hero: HTMLElement) {
  const layers = [...hero.querySelectorAll<HTMLImageElement>('[data-hero-layer]')];
  const [first] = layers;
  const controls = hero.querySelector<HTMLElement>('[data-hero-controls]')!;
  const indicators = [...controls.querySelectorAll<HTMLButtonElement>('[data-hero-photo]')];
  const pause = controls.querySelector<HTMLButtonElement>('[data-hero-pause]')!;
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
  let paused = false;
  let dialogue = false;
  let timer: number | undefined;
  let running = false;
  let generation = 0;
  let fade: Animation | undefined;
  let manual: number | undefined;
  let pointerIntent: boolean | undefined;
  let prepared: { index: number; layer: HTMLImageElement; ready: Promise<boolean> } | undefined;

  const currentLayer = () => layers[layerIndex];
  const spare = () => layers[1 - layerIndex];
  const canInteract = () => !suspended && !document.hidden && !dialogue;
  const onScreen = () => canInteract() && visible;
  const canAuto = () => loaded && onScreen() && !paused && !motion.matches;

  function updateControls() {
    indicators.forEach((button, index) => {
      if (index === photoIndex) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    pause.hidden = motion.matches;
    pause.setAttribute('aria-label', paused ? 'Reanudar fotografías' : 'Pausar fotografías');
    pause.querySelector('[data-pause-icon]')!.toggleAttribute('data-hidden', paused);
    pause.querySelector('[data-play-icon]')!.toggleAttribute('data-hidden', !paused);
  }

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
      if (canAuto()) void change(next, true);
    }, wait);
  }

  async function change(index: number, automatic: boolean) {
    if (running || index === photoIndex || !canInteract()) return;
    if (failed.has(index)) {
      if (automatic) schedule();
      return;
    }

    running = true;
    const token = generation;
    const ready = await prepare(index);
    let started: number | undefined;
    if (ready && token === generation && canInteract() && (!automatic || canAuto())) {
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
      updateControls();
    }
    running = false;
    if (manual !== undefined) {
      const target = manual;
      manual = undefined;
      if (target !== photoIndex) {
        void change(target, false);
        return;
      }
    }
    schedule(started === undefined || token !== generation ? interval : Math.max(0, interval - (performance.now() - started)));
  }

  function reconcile() {
    if (!canAuto()) {
      stopClock();
      if (!onScreen()) {
        manual = undefined;
        cancelPreparation();
      }
    } else {
      schedule();
    }
  }

  function select(index: number) {
    if (!canInteract() || failed.has(index)) return;
    paused = true;
    stopClock();
    updateControls();
    if (running) {
      manual = index;
      if (!fade) cancelPreparation();
    } else {
      void change(index, false);
    }
  }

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
    if (motion.matches) {
      stopClock();
      fade?.finish();
      if (!fade) cancelPreparation();
    }
    updateControls();
    reconcile();
  });

  controls.addEventListener('focusin', (event) => {
    if (event.relatedTarget instanceof Node && controls.contains(event.relatedTarget)) return;
    paused = true;
    updateControls();
    reconcile();
  });
  pause.addEventListener('pointerdown', () => { pointerIntent = !paused; });
  pause.addEventListener('pointercancel', () => { pointerIntent = undefined; });
  pause.addEventListener('click', (event) => {
    if (motion.matches) return;
    const intention = event.detail ? pointerIntent : undefined;
    paused = intention ?? !paused;
    pointerIntent = undefined;
    updateControls();
    reconcile();
  });
  indicators.forEach((button, index) => button.addEventListener('click', () => select(index)));
  controls.hidden = false;
  updateControls();
}
