import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const photo = (page, n) => page.locator(`[data-hero-photo="${n}"]`);
const active = (page) => page.locator('[data-hero-photo][aria-current=true]');
const pause = (page) => page.locator('[data-hero-pause]');
const hero = (page) => page.locator('[data-hero-photos]');
const content = (page) => hero(page).locator('h1, h1 + p, a');
const labels = [
  'Mostrar foto 1: Obra en seco', 'Mostrar foto 2: Iluminación comercial',
  'Mostrar foto 3: Tablero eléctrico', 'Mostrar foto 4: Obra tradicional',
];

async function eventually(assertion) {
  let last;
  for (let i = 0; i < 100; i += 1) {
    try { await assertion(); return; } catch (error) { last = error; }
    await delay(40);
  }
  throw last;
}

async function current(page, value) {
  await eventually(async () => assert.equal(await active(page).getAttribute('data-hero-photo'), String(value)));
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
  const alternatives = await assets(page);
  assert.equal(await pause(page).isVisible(), false);
  assert.equal(requests.some((path) => alternatives.some((item) => item.has(path))), false);
  assert.deepEqual(await page.locator('[data-hero-photo]').evaluateAll((items) =>
    items.map((item) => item.getAttribute('aria-label'))), labels);
  const initial = await content(page).evaluateAll((items) => items.map((item) => ({
    x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight,
  })));

  for (let i = 0; i < 4; i += 1) {
    const box = await photo(page, i).boundingBox();
    assert.equal(box.width, 44);
    assert.equal(box.height, 44);
    if (i) await photo(page, i).press('Enter');
    await current(page, i);
    const image = hero(page).locator('img[data-active=true]');
    assert.equal(await image.getAttribute('alt'), '');
    await image.evaluate((img) => img.decode());
    assert.equal(await image.evaluate((img) => getComputedStyle(img).objectPosition), '50% 50%');
    assert.equal(await hero(page).evaluate((node) => node.getAnimations({ subtree: true }).length), 0);
    assert.deepEqual(await content(page).evaluateAll((items) => items.map((item) => ({
      x: item.offsetLeft, y: item.offsetTop, width: item.offsetWidth, height: item.offsetHeight,
    }))), initial);
    await page.screenshot({ path: `${outputDir}/hero-${width}-foto-${i + 1}.png` });
  }
  await context.close();
}

async function clockedPage(browser, baseUrl, { fail = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.addInitScript(() => {
    let hidden = false;
    Object.defineProperty(document, 'hidden', { get: () => hidden });
    window.__setHeroHidden = (value) => {
      hidden = value;
      document.dispatchEvent(new Event('visibilitychange'));
    };
    window.__heroFades = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      if (this.matches('[data-hero-layer]')) window.__heroFades.push({
        at: performance.now(), duration: options.duration, easing: options.easing, frames,
      });
      return original.call(this, frames, options);
    };
  });
  const requested = [];
  const timing = { load: 0, images: [] };
  const session = await context.newCDPSession(page);
  await session.send('Page.enable');
  await session.send('Network.enable');
  session.on('Page.loadEventFired', ({ timestamp }) => { timing.load = timestamp; });
  session.on('Network.requestWillBeSent', ({ timestamp, request, type }) => {
    if (type === 'Image') timing.images.push({ timestamp, path: new URL(request.url).pathname });
  });
  const aborted = [];
  page.on('request', (request) => requested.push(new URL(request.url()).pathname));
  if (fail) {
    await page.route('**/_astro/*', (route) => {
      const filename = new URL(route.request().url()).pathname;
      // The second selected photo may be emitted under its deduplicated gallery basename.
      const isSecond = /colgantes|rieles/.test(filename);
      if (route.request().resourceType() === 'image' && isSecond) {
        aborted.push(filename);
        return route.abort();
      }
      return route.continue();
    });
  }
  await page.goto(baseUrl);
  await photo(page, 0).waitFor();
  const alternate = await assets(page);
  await eventually(async () => assert.ok(requested.some((item) => alternate[0].has(item))));
  return { context, page, alternate, requested, aborted, timing };
}

async function assertDecodedSpare(page) {
  await eventually(async () => assert.ok(await hero(page).locator('img[data-hero-layer]:not([data-active=true])').evaluate(
    (node) => node.complete && node.naturalWidth > 0)));
}

async function finishFade(page, n) {
  await eventually(async () => assert.equal(await page.evaluate(() => window.__heroFades.length), n));
  await page.evaluate(() => document.querySelectorAll('[data-incoming]').forEach((img) =>
    img.getAnimations().forEach((animation) => animation.finish())));
  await current(page, n % 4);
}

export async function verifyHeroPhotos(browser, baseUrl, outputDir) {
  for (const [width, height] of [[390, 844], [1440, 900]]) await shot(browser, baseUrl, outputDir, width, height);
  const flow = await clockedPage(browser, baseUrl);
  const { page, alternate, requested } = flow;
  await assertDecodedSpare(page);
  assert.equal(requested.some((item) => alternate.slice(1).some((group) => group.has(item))), false);
  const preparation = flow.timing.images.find((item) => alternate[0].has(item.path));
  assert.ok(flow.timing.load > 0 && preparation && preparation.timestamp >= flow.timing.load);
  await page.clock.runFor(5999);
  assert.equal(await page.evaluate(() => window.__heroFades.length), 0);
  await page.clock.runFor(1);
  await finishFade(page, 1);
  for (let count = 2; count <= 4; count += 1) {
    await assertDecodedSpare(page);
    await page.clock.runFor(6000);
    await finishFade(page, count);
  }
  const motion = await page.evaluate(() => window.__heroFades);
  assert.ok(motion.every((item) => item.duration === 800 && item.easing === 'ease-in-out' && item.frames[0].opacity === 0 && item.frames[1].opacity === 1));
  assert.deepEqual(motion.slice(1).map((item, index) => item.at - motion[index].at), [6000, 6000, 6000]);

  await page.evaluate(() => window.__setHeroHidden(true));
  await page.clock.runFor(12000);
  await current(page, 0);
  await page.evaluate(() => window.__setHeroHidden(false));
  await assertDecodedSpare(page);
  await page.clock.runFor(5999);
  assert.equal(await page.evaluate(() => window.__heroFades.length), 4);
  await page.clock.runFor(1);
  await finishFade(page, 5);

  await page.locator('#servicios').evaluate((node) => node.scrollIntoView());
  await eventually(async () => assert.ok(await hero(page).evaluate((node) => node.getBoundingClientRect().bottom < 100)));
  await delay(60);
  await page.clock.runFor(12000);
  await current(page, 1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await assertDecodedSpare(page);
  await page.locator('a[data-budget-source=hero]').evaluate((link) => link.click());
  assert.ok(await page.locator('dialog[data-service-guide]').evaluate((node) => node.open));
  await page.clock.runFor(12000);
  await current(page, 1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.keyboard.press('Escape');
  await page.locator('dialog[data-service-guide]').waitFor({ state: 'hidden' });
  assert.equal(await pause(page).isVisible(), false);
  await page.clock.runFor(12000);
  await current(page, 1);
  await photo(page, 2).evaluate((button) => button.click());
  await current(page, 2);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await eventually(async () => assert.equal(await pause(page).getAttribute('aria-label'), 'Reanudar fotografías'));
  await page.clock.runFor(12000);
  await current(page, 2);
  await pause(page).evaluate((button) => button.click());
  await assertDecodedSpare(page);
  await page.clock.runFor(6000);
  await eventually(async () => assert.equal(await page.evaluate(() => window.__heroFades.length), 6));
  await page.evaluate(() => document.querySelectorAll('[data-incoming]').forEach((img) =>
    img.getAnimations().forEach((animation) => animation.finish())));
  await current(page, 3);
  await photo(page, 0).focus();
  assert.equal(await pause(page).getAttribute('aria-label'), 'Reanudar fotografías');
  await page.locator('a[data-budget-source=hero]').focus();
  await page.clock.runFor(12000);
  await current(page, 3);
  await page.evaluate(() => {
    document.querySelector('[data-hero-photo="0"]').click();
    document.querySelector('[data-hero-photo="1"]').click();
    document.querySelector('[data-hero-photo="2"]').click();
  });
  await eventually(async () => assert.equal(await page.evaluate(() => window.__heroFades.length), 7));
  assert.equal(await hero(page).locator('[data-incoming]').count(), 1);
  await page.evaluate(() => document.querySelectorAll('[data-incoming]').forEach((img) =>
    img.getAnimations().forEach((animation) => animation.finish())));
  await current(page, 2);
  await flow.context.close();

  const broken = await clockedPage(browser, baseUrl, { fail: true });
  await broken.page.clock.runFor(6000);
  await current(broken.page, 0);
  await eventually(async () => assert.ok(broken.requested.some((item) => broken.alternate[1].has(item))));
  await assertDecodedSpare(broken.page);
  await broken.page.clock.runFor(6000);
  await eventually(async () => assert.equal(await broken.page.evaluate(() => window.__heroFades.length), 1));
  await broken.page.evaluate(() => document.querySelectorAll('[data-incoming]').forEach((img) =>
    img.getAnimations().forEach((animation) => animation.finish())));
  await current(broken.page, 2);
  assert.equal(broken.aborted.filter((item) => broken.alternate[0].has(item)).length, 1);
  await broken.context.close();

  const fallback = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const plain = await fallback.newPage();
  await plain.goto(baseUrl);
  assert.equal(await plain.locator('[data-hero-controls]').isVisible(), false);
  assert.equal(await plain.locator('[data-hero-layer][src]').count(), 1);
  assert.equal(await hero(plain).locator('a').count(), 3);
  await fallback.close();
  console.log('OK hero: cuatro fotos, movimiento, carga diferida, pausas, errores y fallback sin JS');
}
