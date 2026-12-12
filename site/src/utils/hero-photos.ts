interface Photo {
  src: string;
  srcset: string;
  alt: string;
  caption: string;
}

export function initHeroPhotos(hero: HTMLElement) {
  const [first, spare] = hero.querySelectorAll<HTMLImageElement>('[data-hero-layer]');
  const caption = hero.querySelector<HTMLElement>('[data-caption]')!;
  const position = hero.querySelector<HTMLElement>('[data-position]')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const photos: Photo[] = [
    { src: first.src, srcset: first.srcset, alt: first.alt, caption: caption.textContent!.trim() },
    ...JSON.parse(hero.dataset.heroAlternatives ?? '[]'),
  ];
  let active = first;
  let pending = spare;
  let current = 0;
  let requested = 0;
  let generation = 0;
  let fade: Animation | undefined;
  motion.addEventListener('change', () => { if (motion.matches) fade?.finish(); });

  async function select(direction: number) {
    const token = ++generation;
    requested = (requested + direction + photos.length) % photos.length;
    fade?.finish();
    fade = undefined;
    if (requested === current) {
      caption.textContent = photos[current].caption;
      return;
    }
    const photo = photos[requested];
    pending.dataset.work = String(requested);
    pending.sizes = first.sizes;
    pending.srcset = photo.srcset;
    pending.src = photo.src;
    try {
      await pending.decode();
    } catch {
      if (token === generation) {
        requested = current;
        caption.textContent = hero.dataset.error!;
      }
      return;
    }
    if (token !== generation) return;

    current = requested;
    active.removeAttribute('data-active');
    active.setAttribute('aria-hidden', 'true');
    pending.dataset.active = 'true';
    pending.removeAttribute('aria-hidden');
    pending.alt = photo.alt;
    [active, pending] = [pending, active];
    hero.dataset.photo = String(current);
    position.textContent = [current + 1, photos.length].map(n => String(n).padStart(2, '0')).join(' / ');
    caption.textContent = photo.caption;
    if (!motion.matches && typeof active.animate === 'function') {
      fade = active.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    }
  }

  // Keep native vertical scroll, edge navigation and pinch zoom available.
  const scene = hero.querySelector<HTMLElement>('.scene')!;
  let origin: Touch | undefined;
  scene.addEventListener('touchstart', ({ touches }) => {
    const touch = touches[0];
    origin = touches.length === 1 && touch.clientX > 24 && touch.clientX < innerWidth - 24
      ? touch : undefined;
  }, { passive: true });
  scene.addEventListener('touchcancel', () => { origin = undefined; });
  scene.addEventListener('touchend', ({ changedTouches }) => {
    const from = origin;
    origin = undefined;
    const to = changedTouches[0];
    if (!from || from.identifier !== to.identifier) return;
    const dx = to.clientX - from.clientX;
    const dy = to.clientY - from.clientY;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 2 * Math.abs(dy)) void select(dx < 0 ? 1 : -1);
  }, { passive: true });

  hero.querySelector('[data-hero-prev]')!.addEventListener('click', () => void select(-1));
  hero.querySelector('[data-hero-next]')!.addEventListener('click', () => void select(1));
  hero.querySelector<HTMLElement>('[data-controls]')!.hidden = false;
}
