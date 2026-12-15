import { expect, it } from 'vitest';
import { heroPhotos, landingContent } from '../content/landing';

it('resuelve cuatro trabajos distintos con texto accesible y pie de foto en la galería', () => {
  const images = landingContent.galleryCategories.flatMap(category => category.images);
  expect(new Set(heroPhotos).size).toBe(4);
  for (const file of heroPhotos) {
    const matches = images.filter(image => image.src === file);
    expect(matches).toHaveLength(1);
    expect(matches[0].alt.trim()).not.toBe('');
    expect(matches[0].caption.trim()).not.toBe('');
  }
});
