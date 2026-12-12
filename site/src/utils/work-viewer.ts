import { onPhotoSwipe } from './photo-swipe';

export function initWorkViewer(dialog: HTMLDialogElement) {
  if (typeof dialog.showModal !== 'function') return;
  const grid = document.querySelector<HTMLElement>('#gallery-grid')!;
  const image = dialog.querySelector('img')!;
  const error = dialog.querySelector<HTMLElement>('[role="alert"]')!;
  const original = dialog.querySelector<HTMLAnchorElement>('[data-original]')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let works: HTMLAnchorElement[] = [];
  let index = 0;

  function show(offset: number) {
    index = (index + offset + works.length) % works.length;
    const work = works[index];
    original.href = work.href;
    dialog.querySelector('[data-count]')!.textContent = `${index + 1} / ${works.length}`;
    dialog.querySelector('[data-caption]')!.textContent = work.nextElementSibling!.textContent;
    image.hidden = true;
    error.hidden = true;
    image.alt = work.querySelector('img')!.alt;
    image.src = work.dataset.zoom!;
    // A cached image may already be ready when the dialog reopens.
    if (image.complete && image.naturalWidth) image.hidden = false;
  }

  image.onload = () => {
    image.hidden = false;
    if (!motion.matches) image.animate?.([{ opacity: .35 }, { opacity: 1 }], { duration: 180 });
  };
  image.onerror = () => { error.hidden = false; };
  grid.addEventListener('click', event => {
    if (event.button || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('[data-zoom]');
    if (!link) return;
    event.preventDefault();
    // Include the whole filtered set, even when the grid is collapsed.
    const filter = document.querySelector<HTMLElement>('[data-gallery-filter][aria-pressed=true]')?.dataset.galleryFilter;
    works = Array.from(grid.querySelectorAll<HTMLAnchorElement>('[data-zoom]')).filter(item =>
      !filter || filter === 'all' || item.closest('figure')?.dataset.galleryItem === filter);
    index = works.indexOf(link);
    show(0);
    dialog.showModal();
  });
  dialog.querySelector('[data-close]')!.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]')!.addEventListener('click', () => show(-1));
  dialog.querySelector('[data-next]')!.addEventListener('click', () => show(1));
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      show(event.key === 'ArrowRight' ? 1 : -1);
    }
  });
  onPhotoSwipe(dialog.querySelector<HTMLElement>('.viewer-frame')!, show);
}
