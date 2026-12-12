import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

const hero = (page) => page.locator('[data-hero-photos]');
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
    const image = hero(page).locator('img[data-active=true]');
    const expected = value === 0
      ? /construccion-seco-vista-general/
      : (await assets(page))[value - 1];
    const path = await image.evaluate((node) => new URL(node.currentSrc).pathname);
    assert.ok(value === 0 ? expected.test(path) : expected.has(path), path);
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
  const alternatives = await assets(page);
  assert.equal(requests.some((path) => alternatives.some((item) => item.has(path))), false);
  assert.equal(await hero(page).locator('button, [data-hero-controls], [aria-current]').count(), 0);
  assert.equal(alternatives.length, 3);
  const image = hero(page).locator('img[data-active=true]');
  assert.equal(await image.getAttribute('alt'), '');
  await image.evaluate((img) => img.decode());
  assert.equal(await image.evaluate((img) => getComputedStyle(img).objectPosition), '50% 50%');
  assert.equal(await hero(page).evaluate((node) => node.getAnimations({ subtree: true }).length), 0);
  await page.screenshot({ path: `${outputDir}/portada-${width}.png` });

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
    await scroll('#proceso');
    await delay(600);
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
  await current(page, 0);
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
  const layout = () => content(page).evaluateAll((items) => items.map((el) =>
    [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]));
  const initial = await layout();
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
    assert.deepEqual(await layout(), initial);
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
  await page.clock.runFor(12000);
  await current(page, 1);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await assertDecodedSpare(page);
  await page.clock.runFor(6000);
  await finishFade(page, 6);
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
  assert.equal(await plain.locator('[data-hero-controls]').count(), 0);
  assert.ok(await plain.locator('#proceso h2').isVisible());
  assert.ok(await plain.locator('#proceso a').isVisible());
  assert.equal(await plain.locator('[data-hero-layer][src]').count(), 1);
  assert.equal(await hero(plain).locator('a').count(), 3);
  await fallback.close();
  console.log('OK hero: cuatro fotos, movimiento, carga diferida, pausas, errores y fallback sin JS');
}
