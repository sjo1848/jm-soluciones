export function onPhotoSwipe(scene: HTMLElement, select: (direction: number) => void) {
  // Keep native vertical scroll, edge navigation and pinch zoom available.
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
    if (Math.abs(dx) >= 48 && Math.abs(dx) > 2 * Math.abs(dy)) select(dx < 0 ? 1 : -1);
  }, { passive: true });
}
