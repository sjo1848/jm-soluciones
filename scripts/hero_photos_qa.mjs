import assert from 'node:assert/strict';
import { rename } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const hero = (page) => page.locator('#portada');
const previous = (page) => hero(page).locator('[data-hero-prev]');
const next = (page) => hero(page).locator('[data-hero-next]');
const caption = (page) => hero(page).locator('[data-hero-caption]');
const active = (page) => hero(page).locator('img[data-hero-layer][data-active=true]');
// Astro may choose the basename of the identical gallery asset for the first photo.
const names = [
  /local-comercial-colgantes-y-rieles|detalle-colgantes-y-linea-led/,
  /construccion-seco-vista-general/,
  /tablero-sectorizado-con-protecciones/,
  /obra-tradicional-canalizacion-en-muro/,
];
const captions = [
  'Colgantes y rieles en un local', 'Instalación en obra en seco',
  'Tablero con protecciones', 'Canalización en pared',
];
const content = (page) => hero(page).locator('h1, h1 + p, a');
async function eventually(assertion) {
  let last;
  for (let i = 0; i < 100; i += 1) {
    try { await assertion(); return; } catch (error) { last = error; }
    await delay(40);
  }
  throw last;
}

async function current(page, value) {
  await eventually(async () => {
    const image = active(page);
    assert.equal(await image.count(), 1);
    const state = await image.evaluate((node) => ({
      path: node.currentSrc && new URL(node.currentSrc).pathname,
      loaded: node.complete && node.naturalWidth > 0,
      described: Boolean(node.alt.trim()) && node.getAttribute('aria-hidden') !== 'true',
      visible: node.getBoundingClientRect().height > 0 && getComputedStyle(node).opacity === '1',
    }));
    assert.match(state.path, names[value]);
    assert.equal(await image.getAttribute('data-work'), String(value), 'Encuadre de la foto activa');
    assert.ok(state.loaded && state.visible && state.described, JSON.stringify(state));
    assert.ok(await next(page).isEnabled() && await previous(page).isEnabled());
  });
}

async function assets(page) {
  const alternate = JSON.parse(await hero(page).getAttribute('data-hero-alternatives'));
  return alternate.map(({ src, srcset }) => new Set([
    src, ...srcset.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]),
  ].map((url) => new URL(url, page.url()).pathname)));
}

async function shot(browser, baseUrl, outputDir, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, reducedMotion: 'reduce', colorScheme: 'light',
  });
  const page = await context.newPage();
  const requests = [];
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(baseUrl);
  await current(page, 0);
  const mark = page.locator('[data-conductor]');
  await mark.locator('canvas[data-pulse]').waitFor();
  assert.equal(await mark.locator('button').isVisible(), false, 'Sin efecto animado al reducir movimiento');
  assert.equal(await mark.locator('canvas').first().evaluate(el => el.width > 0), true);
  assert.ok(await mark.evaluate(el => {
    const { width, height } = el.querySelector('svg').viewBox.baseVal;
    return [...el.querySelectorAll('canvas')].every(canvas =>
      Math.abs(canvas.height - canvas.width * height / width) < 1);
  }), 'El cobre y la luz comparten las proporciones del dibujo');
  const alternatives = await assets(page);
  assert.equal(requests.some((path) => alternatives.some((item) => item.has(path))), false);
  assert.equal(await hero(page).locator('img[data-hero-layer]').count(), 2);
  assert.equal(await hero(page).locator('[data-controls]').getByRole('button', { name: /\S/ }).count(), 2);
  assert.ok(await caption(page).evaluate((el) => Boolean(el.closest('[aria-live=polite], [role=status]'))));
  assert.ok((await caption(page).innerText()).trim().length > 0);
  for (const control of [previous(page), next(page)]) {
    assert.equal(await control.getAttribute('aria-controls'), 'portada');
    const box = await control.boundingBox();
    assert.ok(box && box.width >= 44 && box.height >= 44, 'Controles manuales con zona táctil de 44 px');
    assert.ok(box.x >= 0 && box.x + box.width <= width);
  }
  assert.equal(alternatives.length, 3);
  const image = active(page);
  await image.evaluate((img) => img.decode());
  assert.ok(await image.evaluate((img) => img.hasAttribute('alt') && Boolean(img.srcset)));
  assert.equal(await hero(page).evaluate((node) => node.getAnimations({ subtree: true }).length), 0);
  assert.equal(await page.locator('[data-hero-pause]').isVisible(), false);

  await page.addInitScript(() => {
    window.__closing = [];
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.closest('#proceso')) window.__closing.push({ tag: this.tagName, frames, options });
      return animate.call(this, frames, options);
    };
  });
  const scroll = (selector) => page.locator(selector).evaluate((node) =>
    node.scrollIntoView({ block: 'center', behavior: 'instant' }));
  for (const reducedMotion of ['reduce', 'no-preference']) {
    await page.emulateMedia({ reducedMotion });
    await page.goto(baseUrl);
    assert.equal(await page.evaluate(() => window.__closing.length), 0);
    if (reducedMotion === 'no-preference') {
      await current(page, 0);
      await page.evaluate(() => document.fonts.ready);
      await image.evaluate((img) => img.decode());
      const replay = await mark.locator('button').boundingBox();
      const picture = await hero(page).locator('.showcase').boundingBox();
      assert.ok(replay && replay.width >= 44 && replay.height >= 44);
      assert.ok(replay.x >= 0 && replay.x + replay.width <= width);
      assert.ok(replay.y + replay.height <= picture.y, 'La firma no invade la fotografía');
      assert.ok(picture.y <= height * .86, 'La obra ya se ve en la primera pantalla');
      assert.equal(await mark.locator('path').first().getAttribute('d'),
        await page.locator('.signature path').first().getAttribute('d'), 'La cabecera y la firma comparten trazo');
      await page.screenshot({ path: `${outputDir}/portada-${width}.png` });
    }
    await scroll('#proceso');
    await delay(600);
    const lines = await page.locator('#proceso h2').evaluate((heading) => {
      const range = document.createRange();
      const rows = new Map();
      let start = 0;
      for (const word of heading.textContent.split(' ')) {
        range.setStart(heading.firstChild, start);
        start += word.length;
        range.setEnd(heading.firstChild, start++);
        const top = range.getBoundingClientRect().top;
        rows.set(top, [...(rows.get(top) ?? []), word]);
      }
      return [...rows.values()].map((words) => words.join(' '));
    });
    assert.ok(lines.at(-1).endsWith('en mente'), lines.join(' / '));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const expected = reducedMotion === 'reduce' ? [] : [['H2', 18, 420, 0], ['DIV', 14, 360, 100]];
    const check = async () => {
      const animations = await page.evaluate(() => window.__closing);
      assert.equal(animations.length, expected.length);
      for (const [i, [tag, offset, duration, delay]] of expected.entries()) {
        assert.deepEqual(animations[i], {
          tag, frames: [{ opacity: 0, transform: `translateY(${offset}px)` }, { opacity: 1, transform: 'translateY(0)' }],
          options: { duration, delay, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' },
        });
      }
    };
    await check();
    if (expected.length) await page.screenshot({ path: `${outputDir}/cierre-final-${width}.png` });
    await scroll('#servicios');
    await delay(100);
    await scroll('#proceso');
    await delay(100);
    await check();
  }
  await context.close();
}

async function verifyManual(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.clock.install();
  const requested = new Set();
  page.on('request', (request) => requested.add(new URL(request.url()).pathname));
  await page.goto(baseUrl);
  await current(page, 0);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('.service-art img').count(), 0,
    'El retrato de Servicios espera al desplazamiento en 390 × 844');
  const replay = page.locator('[data-conductor] button');
  const lit = () => page.locator('[data-pulse]').evaluate(canvas => {
    const { width, height } = canvas;
    return canvas.getContext('2d').getImageData(0, 0, width, height).data.some(c => c !== 0);
  });
  await replay.press('Enter');
  await page.clock.runFor(1200);
  assert.equal(await lit(), true, 'La luz responde al teclado');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(100);
  assert.equal(await lit(), false, 'Activar movimiento reducido detiene el pulso');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await replay.press('Space');
  await page.clock.runFor(3600);
  assert.equal(await lit(), false, 'El pulso se apaga sin repetirse');
  const alternate = await assets(page);
  const requestedPhoto = (index) => [...requested].some((url) => alternate[index - 1].has(url));
  const layout = () => content(page).evaluateAll((items) => items.map((el) =>
    [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]));
  const initial = await layout();
  const verifyCaption = async (index) => {
    const label = caption(page);
    assert.equal((await label.locator('[data-caption]').textContent()).trim(), captions[index]);
    assert.equal((await label.locator('[data-position]').textContent()).trim(), `0${index + 1} / 04`);
  };
  await verifyCaption(0);
  await page.clock.runFor(15000);
  await current(page, 0);
  assert.deepEqual([1, 2, 3].map(requestedPhoto), [false, false, false],
    'Las fotos alternativas de portada solo se descargan por iniciativa del visitante');

  for (const index of [1, 2, 3, 0]) {
    await next(page).press(index % 2 ? 'Enter' : 'Space');
    await current(page, index);
    assert.ok(await next(page).evaluate((el) =>
      el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
    assert.deepEqual(await layout(), initial);
    await verifyCaption(index);
    if (index !== 0) {
      for (const candidate of [1, 2, 3]) assert.equal(requestedPhoto(candidate), candidate <= index);
    }
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.__heroAnimations = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.matches('[data-hero-layer]')) window.__heroAnimations.push('web animation');
      return original.apply(this, args);
    };
    for (const type of ['transitionrun', 'animationstart']) {
      document.addEventListener(type, (event) => {
        if (event.target.matches('[data-hero-layer]')) window.__heroAnimations.push(type);
      });
    }
  });
  await previous(page).press('Space');
  await current(page, 3);
  await verifyCaption(3);
  assert.deepEqual(await page.evaluate(() => window.__heroAnimations), []);
  await page.locator('a[data-budget-source=hero]').click();
  await page.locator('dialog[data-service-guide][open]').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog[data-service-guide]').waitFor({ state: 'hidden' });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(15000);
  await current(page, 3);
  await context.close();
}

async function verifySwipe(browser, baseUrl) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce',
  });
  try {
    const page = await context.newPage();
    await page.goto(baseUrl);
    await current(page, 0);
    const client = await context.newCDPSession(page);
    const swipe = async (x, y, dx, dy) => {
      const send = (type, touchPoints) => client.send('Input.dispatchTouchEvent', { type, touchPoints });
      await send('touchStart', [{ x, y }]);
      for (let i = 1; i <= 5; i++) {
        await send('touchMove', [{ x: x + dx * i / 5, y: y + dy * i / 5 }]);
      }
      await send('touchEnd', []);
    };
    await swipe(285, 660, -175, 5);
    await current(page, 1);
    await swipe(95, 660, 175, -5);
    await current(page, 0);
    await swipe(195, 660, 10, -145);
    await page.waitForFunction(() => scrollY > 40);
    await current(page, 0);
  } finally {
    await context.close();
  }
}

async function verifyImageFailure(browser, baseUrl) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(baseUrl);
  await current(page, 0);
  const [second] = await assets(page);
  await page.route('**/*', (route) => second.has(new URL(route.request().url()).pathname)
    ? route.abort() : route.continue());
  const failed = page.waitForEvent('requestfailed', (request) => second.has(new URL(request.url()).pathname));
  await next(page).click();
  await failed;
  const error = await hero(page).getAttribute('data-error');
  assert.ok(error);
  await caption(page).getByText(error, { exact: true }).waitFor();
  await current(page, 0);
  await previous(page).click();
  await current(page, 3);
  assert.equal((await caption(page).locator('[data-caption]').textContent()).trim(), captions[3]);
  assert.deepEqual(errors, []);
  await context.close();
}

async function recordTransitions(browser, baseUrl, outputDir, width, height) {
  const viewport = { width, height };
  const context = await browser.newContext({
    viewport, hasTouch: width === 390, reducedMotion: 'no-preference',
    recordVideo: { dir: outputDir, size: viewport },
  });
  const page = await context.newPage();
  const video = page.video();
  try {
    await page.goto(baseUrl);
    await current(page, 0);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      window.__shifts = [];
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.value > 0) window.__shifts.push(entry.value);
        }
      }).observe({ type: 'layout-shift' });
    });
    await delay(450);
    const activate = (button) => width === 390 ? button.tap() : button.press('Space');
    await activate(next(page));
    await current(page, 1);
    await delay(650);
    await activate(previous(page));
    await current(page, 0);
    await delay(450);
    await page.locator('#proceso').evaluate((section) =>
      section.scrollIntoView({ block: 'center', behavior: 'smooth' }));
    await page.waitForFunction(() => document.querySelector('#proceso h2').getBoundingClientRect().bottom < innerHeight);
    await delay(1400);
    assert.deepEqual(await page.evaluate(() => window.__shifts), []);
    console.log(`OK ${width}px: selección manual de fotos y cierre sin desplazamientos de layout`);
  } finally {
    await context.close();
    await rename(await video.path(), `${outputDir}/transiciones-portada-cierre-${width}.webm`);
  }
}

export async function verifyHeroPhotos(browser, baseUrl, outputDir) {
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await shot(browser, baseUrl, outputDir, width, height);
  }
  await verifyManual(browser, baseUrl);
  await verifySwipe(browser, baseUrl);
  await verifyImageFailure(browser, baseUrl);
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await recordTransitions(browser, baseUrl, outputDir, width, height);
  }
  const fallback = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const plain = await fallback.newPage();
  await plain.goto(baseUrl);
  assert.ok(await plain.locator('[data-conductor] > svg').isVisible());
  assert.equal(await plain.locator('[data-conductor] button').isVisible(), false);
  assert.equal(await previous(plain).isVisible(), false);
  assert.equal(await next(plain).isVisible(), false);
  await active(plain).evaluate((img) => img.decode());
  assert.match(await active(plain).evaluate((img) => img.currentSrc), names[0]);
  await plain.screenshot({ path: `${outputDir}/portada-sin-js-390.png` });
  assert.ok(await plain.locator('#proceso h2').isVisible());
  assert.ok(await plain.locator('#proceso a').isVisible());
  assert.equal(await plain.locator('[data-hero-layer][src]').count(), 1);
  assert.equal(await hero(plain).locator('a').count(), 3);
  await fallback.close();
  console.log('OK hero: cuatro fotos a demanda, teclado, movimiento reducido, errores y fallback sin JS');
}
