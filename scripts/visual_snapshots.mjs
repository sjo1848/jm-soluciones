import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyBudgetGuide } from './budget_guide_qa.mjs';
import { verifyHeroPhotos } from './hero_photos_qa.mjs';

const baseUrl = process.env.BASE_URL ?? 'http://localhost:8080';
const outputDir = process.env.OUTPUT_DIR ?? '/output';
const viewports = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const navLabels = ['Servicios', 'Trabajos', 'Cobertura'];
const zoneNames = ['Ciudad de Mendoza', 'Godoy Cruz', 'Guaymallén', 'Las Heras', 'Luján de Cuyo', 'Chacras de Coria'];
const general = 'Hola, quisiera consultar por un trabajo eléctrico.';
const notFound = 'Hola, no encontré la página que buscaba en la web, ¿podrían ayudarme?';
const services = [
  ['electricidad-para-obras-y-refacciones-mendoza', 'Obras y refacciones',
    'Instalaciones eléctricas para obras nuevas, ampliaciones y reformas.', 'una obra o refacción',
    ['Armado y ampliación de tableros', 'Tendido de cableado e instalaciones trifásicas',
      'Tomas, iluminación y circuitos por sector', 'Revisión de cargas y protecciones']],
  ['reparacion-tableros-electricos-mendoza', 'Tableros eléctricos',
    'Revisión y reparación de tableros, térmicas y disyuntores.', 'un tablero eléctrico',
    ['Reemplazo de térmicas y disyuntores', 'Corrección de falsos contactos',
      'Identificación de circuitos y balanceo de cargas', 'Medición y ajuste de protecciones']],
  ['instalaciones-electricas-domiciliarias-mendoza', 'Instalaciones eléctricas',
    'Cableado, iluminación, tomas y circuitos para viviendas y comercios.', 'una instalación eléctrica',
    ['Instalación de tomacorrientes, llaves e iluminación', 'Líneas dedicadas para equipos de alto consumo',
      'Actualización de circuitos y renovación de cableado', 'Verificación de puesta a tierra']],
  ['cortocircuitos-urgencias-electricas-mendoza', 'Fallas eléctricas',
    'Revisamos cortes internos, cortocircuitos y otras fallas. Consultá disponibilidad.', 'una falla eléctrica',
    ['Detección y aislamiento de fallas por sector', 'Reparación de cables y conexiones dañadas',
      'Revisión de protecciones que saltan o conexiones recalentadas',
      'Diagnóstico de falta de potencia y caídas de tensión; comprobación final de la instalación intervenida']],
];
const zones = [
  ['ciudad', 'Ciudad de Mendoza'], ['godoy-cruz', 'Godoy Cruz'], ['guaymallen', 'Guaymallén'],
  ['las-heras', 'Las Heras'], ['lujan-de-cuyo', 'Luján de Cuyo'], ['chacras-de-coria', 'Chacras de Coria'],
];
const featured = [
  'local-comercial-colgantes-y-rieles.jpg', 'tablero-sectorizado-con-protecciones.jpeg',
  'construccion-seco-vista-general.jpeg', 'obra-tradicional-canalizacion-en-muro.jpeg',
  'iluminacion-lineal-curva-frontal.jpg', 'luminaria-exterior-en-fachada.jpeg',
];
const filters = ['Ver todos', 'Iluminación', 'Construcción tradicional', 'Construcción en seco', 'Tableros y cajas', 'Exteriores'];

const open = (page, path) => page.goto(new URL(path, baseUrl).toString());
const budget = (page, source) => page.locator(`a[data-budget-source="${source}"]`);
const texts = async (locator) => (await locator.allTextContents()).map((text) => text.trim());

async function checkMessage(link, message, source) {
  const url = new URL(await link.getAttribute('href'));
  assert.equal(url.origin, 'https://wa.me');
  assert.match(url.pathname, /^\/\d+$/);
  assert.equal(url.searchParams.get('text'), `${message}\n\nOrigen web: ${source}`);
}

async function checkCommon(page, message, source) {
  const footer = page.locator('body > footer');
  assert.equal(await page.locator('[data-service-guide]').count(), 1);
  assert.equal(await footer.count(), 1);
  assert.equal(await page.getByText('Condiciones del servicio', { exact: true }).count(), 1);
  assert.equal(await footer.getByText('Gran Mendoza, Mendoza.', { exact: true }).count(), 1);
  assert.deepEqual(await texts(footer.locator('#faq li')), [
    'Empezamos después de acordar y aprobar el presupuesto.',
    'Coordinamos visitas y plazos según la zona, la agenda y los materiales.',
  ]);
  const whatsapp = footer.getByRole('link', { name: 'WhatsApp', exact: true });
  await checkMessage(whatsapp, message, source);
  assert.equal(await whatsapp.getAttribute('aria-haspopup'), null);
  const phone = footer.getByRole('link', { name: /^Teléfono: / });
  assert.equal(await phone.getAttribute('href'), `tel:+${new URL(await whatsapp.getAttribute('href')).pathname.slice(1)}`);
}

async function checkNavigation(page, width, color) {
  const header = page.locator('[data-site-header]');
  const nav = header.getByRole('navigation');
  const menuButton = page.getByRole('button', { name: 'Abrir menú' });
  const theme = header.locator('[data-theme-toggle]');
  assert.equal(await page.locator('[data-theme-toggle]:visible').count(), 1);
  assert.equal(await page.locator('html').getAttribute('data-theme'), color);
  await theme.click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), color === 'light' ? 'dark' : 'light');
  await theme.click();
  assert.equal(await header.getByRole('link', { name: 'JM Soluciones Eléctricas, inicio' }).count(), 1);
  const headerCta = header.getByRole('link', { name: 'Pedir presupuesto', exact: true });
  assert.equal(await headerCta.isVisible(), width >= 1024);
  assert.equal(await nav.isVisible(), width >= 1024);
  assert.equal(await menuButton.isVisible(), width < 1024);
  if (width >= 1024) {
    assert.deepEqual(await texts(nav.getByRole('link')), navLabels);
    assert.match(await headerCta.getAttribute('class'), /electric-cta-secondary/);
    const brand = await header.locator('a[href="/"]').boundingBox();
    const navigation = await nav.boundingBox();
    const button = await headerCta.boundingBox();
    assert.ok(brand.x + brand.width <= navigation.x && navigation.x + navigation.width <= button.x);
  } else {
    await menuButton.press('Enter');
    const drawer = page.getByRole('dialog', { name: 'Menú de navegación' });
    await drawer.waitFor();
    assert.deepEqual(await texts(drawer.getByRole('navigation').getByRole('link')), navLabels);
    assert.equal(await drawer.locator('[data-theme-toggle]').count(), 0);
    assert.match(await drawer.getByRole('link', { name: 'Pedir presupuesto' }).getAttribute('class'), /electric-cta-secondary/);
    await page.keyboard.press('Escape');
    await drawer.waitFor({ state: 'hidden' });
    assert.ok(await menuButton.evaluate((el) => el === document.activeElement));
  }
}

function separate(a, b) {
  return a.x + a.width <= b.x || b.x + b.width <= a.x
    || a.y + a.height <= b.y || b.y + b.height <= a.y;
}

async function checkHeroLinks(page, { touch = false, javaScript = true } = {}) {
  const hero = page.locator('.hero-with-header-offset');
  const budget = hero.getByRole('link', { name: 'Pedir presupuesto', exact: true });
  const services = hero.getByRole('link', { name: 'Ver servicios', exact: true });
  const direct = hero.getByRole('link', { name: 'Consultar por WhatsApp', exact: true });
  assert.deepEqual(await texts(hero.locator('a')), ['Pedir presupuesto', 'Ver servicios', 'Consultar por WhatsApp']);
  assert.equal(await hero.locator('.electric-cta').count(), 1);
  assert.equal(await direct.getAttribute('data-budget-source'), null);
  assert.equal(await direct.getAttribute('aria-haspopup'), null);
  await checkMessage(direct, general, 'hero');
  await checkMessage(budget, general, 'hero');
  assert.equal(await direct.getAttribute('href'), await budget.getAttribute('href'));

  const viewport = page.viewportSize();
  const boxes = [];
  for (const link of [budget, services, direct]) {
    const box = await link.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44, 'Área táctil mínima de 44 px');
    assert.ok(box.x >= 0 && box.x + box.width <= viewport.width);
    assert.ok(await link.evaluate((el) => el.scrollWidth <= el.clientWidth));
    for (const other of boxes) assert.ok(separate(box, other), 'Los enlaces de portada no se superponen');
    boxes.push(box);
  }

  await budget.focus();
  await page.keyboard.press('Tab');
  assert.ok(await services.evaluate((el) => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));
  await page.keyboard.press('Tab');
  assert.ok(await direct.evaluate((el) => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'));

  const intercept = (route) => route.fulfill({ body: 'WhatsApp simulado' });
  await page.context().route('https://wa.me/**', intercept);
  try {
    for (const link of javaScript ? [direct] : [direct, budget]) {
      const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        touch ? link.tap() : link.press('Enter'),
      ]);
      assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
      assert.equal(new URL(popup.url()).searchParams.get('text'), `${general}\n\nOrigen web: hero`);
      assert.equal(await page.locator('[data-service-guide]').isVisible(), false);
      await popup.close();
    }
  } finally {
    await page.context().unroute('https://wa.me/**', intercept);
  }

  await services.press('Enter');
  assert.equal(new URL(page.url()).hash, '#servicios');
  await open(page, '/');
}

async function galleryImageUrls(page) {
  return page.locator('#gallery-grid [data-zoom]').evaluateAll((links) => {
    const lightbox = links.map(link => new URL(link.dataset.zoom, document.baseURI).href);
    const otherImages = [...document.images].filter((image) => !image.closest('.js-lightbox-dialog'));
    const ordinary = new Set(otherImages.flatMap((image) => [
      image.src,
      ...image.srcset.split(',').map((entry) => entry.trim().split(/\s+/)[0])
        .filter(Boolean).map((url) => new URL(url, document.baseURI).href),
    ]));
    return lightbox.filter((url) => !ordinary.has(url));
  });
}

async function checkHome(page) {
  assert.deepEqual(await page.locator('main > section, main > #credenciales').evaluateAll(
    (items) => items.map((el) => el.id),
  ), ['portada', 'credenciales', 'servicios', 'trabajos', 'cobertura', 'proceso']);
  assert.equal((await page.locator('main h1').innerText()).replace(/\s+/g, ' '), 'Electricidad para viviendas, comercios y obras');
  assert.equal(await page.locator('#portada [data-hero-prev]:visible, #portada [data-hero-next]:visible').count(), 2);
  assert.equal(await page.locator('[data-hero-pause]').count(), 0);
  const hero = page.locator('.hero-with-header-offset');
  for (const text of ['Gran Mendoza', 'Instalaciones, reparaciones y refacciones eléctricas.']) {
    assert.equal(await hero.getByText(text, { exact: true }).count(), 1);
  }
  assert.equal(await hero.getByText('Contanos qué necesitás y en qué zona.', { exact: true }).count(), 0);
  assert.equal(await hero.getByRole('link', { name: 'Ver servicios', exact: true }).getAttribute('href'), '#servicios');
  assert.deepEqual(await texts(page.locator('#credenciales li')), ['5 años de experiencia', 'Presupuesto previo', 'Trabajos reales']);
  assert.equal(await page.getByRole('link', { name: 'Trabajos reales', exact: true }).getAttribute('href'), '#trabajos');
  assert.deepEqual(await texts(page.locator('main h2')), [
    'Servicios eléctricos', 'Nuestros trabajos', 'Trabajamos en Gran Mendoza', 'Contanos qué proyecto tenés en mente',
  ]);
  const catalog = page.locator('#servicios article');
  assert.equal(await catalog.count(), 4);
  for (const [index, [slug, title, description]] of services.entries()) {
    const card = catalog.nth(index);
    assert.equal(await card.locator('h3').innerText(), title);
    assert.equal(await card.locator('p').innerText(), description);
    assert.deepEqual(await texts(card.locator('a')), ['Pedir presupuesto', 'Ver detalles']);
    assert.equal(await card.locator('a').last().getAttribute('href'), `/servicios/${slug}/`);
    assert.match(await card.locator('a').first().getAttribute('class'), /electric-cta-secondary/);
    await checkMessage(card.locator('a').first(), general, 'servicios');
  }
  if (page.viewportSize().width === 1440) {
    const board = catalog.nth(1);
    await board.getByRole('link').first().focus();
    const preview = board.locator('.service-art img');
    await preview.waitFor();
    await preview.evaluate(image => image.decode());
    assert.ok(await preview.evaluate(image =>
      image.naturalWidth > 0 && getComputedStyle(image.parentElement).opacity === '1'));
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  }
  const help = page.locator('#orientador');
  assert.deepEqual(await texts(help.locator('a')), ['No sé qué servicio necesito']);
  await checkMessage(help.locator('a'), general, 'orientador');
  const coverage = page.locator('#cobertura');
  assert.deepEqual(await texts(coverage.locator('li a')), zoneNames);
  assert.equal((await coverage.locator('p').innerText()).replace(/\s+/g, ' '), 'Si estás en otra zona, consultanos por WhatsApp.');
  await checkMessage(coverage.getByRole('link', { name: 'WhatsApp', exact: true }), general, 'zona');
  const closing = page.locator('#proceso');
  assert.deepEqual(await texts(closing.locator('h2, a, p')), [
    'Contanos qué proyecto tenés en mente', 'Pedir presupuesto',
  ]);
  assert.equal(await closing.locator('img').count(), 0);
  await checkMessage(budget(page, 'hero'), general, 'hero');
  await checkMessage(budget(page, 'final'), general, 'final');
  await checkMessage(page.getByRole('link', { name: 'Abrir WhatsApp', includeHidden: true }), general, 'flotante');
  await checkMessage(budget(page, 'encabezado').first(), general, 'encabezado');
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.deepEqual(schema['@graph'].map((node) => node['@type']), ['Electrician', 'WebPage']);
  const business = schema['@graph'][0];
  assert.ok(!('address' in business));
  assert.equal(business['@id'], new URL('#negocio', business.url).href);
  assert.deepEqual(schema['@graph'][1].about, { '@id': business['@id'] });
  assert.deepEqual(business.hasOfferCatalog.itemListElement.map(({ itemOffered }) =>
    [new URL(itemOffered.url).pathname, itemOffered.name, itemOffered.serviceType]),
  services.map(([slug, title, , , items]) => [`/servicios/${slug}/`, title, items.join(', ')]));
  await checkCommon(page, general, 'flotante');
}

async function checkGallery(page, width, requestedImages) {
  const exclusive = await galleryImageUrls(page);
  assert.equal(new Set(exclusive).size, 24, 'La galería conserva 24 recursos ampliados exclusivos');
  assert.equal(requestedImages.size > 0, true, 'Se registraron las solicitudes de imagen iniciales');
  assert.deepEqual(exclusive.filter((url) => requestedImages.has(url)), []);

  const cards = page.locator('[data-gallery-filename]:visible');
  const limit = width < 768 ? 4 : 6;
  const all = page.locator('[data-gallery-filename]');
  assert.equal(await all.count(), 24);
  assert.equal(new Set(await all.evaluateAll((items) => items.map((el) => el.dataset.galleryFilename))).size, 24);
  await cards.nth(limit - 1).waitFor();
  assert.deepEqual(await cards.evaluateAll((items) => items.map((el) => el.dataset.galleryFilename)), featured.slice(0, limit));
  // The editorial grid uses different crops. Check usability at every breakpoint.
  const boxes = await cards.evaluateAll((items) => items.map((card) => {
    const link = card.querySelector('a');
    const caption = card.querySelector('figcaption');
    return {
      box: card.getBoundingClientRect().toJSON(),
      photo: link.getBoundingClientRect().toJSON(),
      named: Boolean(link.getAttribute('aria-label') && link.querySelector('img').alt && caption.textContent.trim()),
      fits: caption.scrollWidth <= caption.clientWidth,
    };
  }));
  for (const [i, { box, photo, named, fits }] of boxes.entries()) {
    assert.ok(box.x >= 0 && box.right <= width && photo.width >= 100 && photo.height >= 90, 'Foto útil y dentro de pantalla');
    assert.ok(named && fits, 'Cada foto tiene nombre y pie sin recortar');
    for (const other of boxes.slice(0, i)) assert.ok(separate(box, other.box), 'Fotos sin superposición');
  }
  assert.deepEqual(await texts(page.locator('[data-gallery-filter]')), filters);

  for (const filter of filters.slice(1)) {
    const button = page.getByRole('button', { name: filter, exact: true });
    await button.click();
    const category = await button.getAttribute('data-gallery-filter');
    const matches = page.locator(`[data-gallery-item="${category}"]`);
    const size = await matches.count();
    assert.equal(await cards.count(), Math.min(size, limit));
    assert.equal(await matches.filter({ visible: true }).count(), Math.min(size, limit));
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    const more = page.getByRole('button', { name: 'Ver más fotos' });
    assert.equal(await more.isVisible(), size > limit);
    if (size > limit) {
      await more.click();
      assert.equal(await cards.count(), size);
      await page.getByRole('button', { name: 'Ver menos fotos' }).click();
      assert.equal(await cards.count(), limit);
      await more.click();
    }
  }

  await page.getByRole('button', { name: 'Ver todos', exact: true }).click();
  assert.equal(await cards.count(), limit);
  await page.getByRole('button', { name: 'Ver más fotos' }).press('Enter');
  assert.equal(await cards.count(), 24);
  assert.ok(await cards.nth(limit).locator('a').evaluate(a => a === document.activeElement));
  await page.getByRole('button', { name: 'Tableros y cajas' }).click();
  assert.equal(await cards.count(), Math.min(await page.locator('[data-gallery-item="tableros-sectorizacion"]').count(), limit));
  await page.getByRole('button', { name: 'Ver todos', exact: true }).click();
  assert.equal(await cards.count(), limit);

  assert.deepEqual(exclusive.filter((url) => requestedImages.has(url)), [], 'Expandir y filtrar no solicita imágenes ampliadas');
  const first = cards.first().locator('a');
  const dialogId = await first.getAttribute('data-lightbox-open');
  const zoom = page.locator(`#${dialogId} img`);
  const expectedImage = new URL(await first.getAttribute('data-zoom'), page.url()).href;
  assert.ok(exclusive.includes(expectedImage));
  const [imageResponse] = await Promise.all([
    page.waitForResponse((response) => response.url() === expectedImage),
    width === 390 ? first.tap() : first.press('Enter'),
  ]);
  assert.ok(imageResponse.ok());
  await zoom.evaluate((image) => image.decode());
  assert.ok(await zoom.evaluate((image) => image.naturalWidth > 0 && image.getAttribute('width') === '1200' && Boolean(image.alt)));
  assert.deepEqual(exclusive.filter((url) => requestedImages.has(url)), [expectedImage]);
  const lightbox = page.locator('dialog.js-lightbox-dialog[open]');
  await lightbox.getByRole('button', { name: 'Cerrar imagen ampliada' }).waitFor();
  assert.equal(await lightbox.locator('[data-count]').innerText(), '1 / 24');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await lightbox.locator('[data-count]').innerText(), '24 / 24');
  await lightbox.locator('[data-next]').click();
  assert.equal(await lightbox.locator('[data-original]').getAttribute('href'), await first.evaluate(a => a.href));
  await page.keyboard.press('Escape');
  await lightbox.waitFor({ state: 'hidden' });
  if (width !== 390) assert.ok(await first.evaluate((el) => el === document.activeElement));
  await page.getByRole('button', { name: 'Tableros y cajas', exact: true }).click();
  await first.click();
  await page.keyboard.press('ArrowRight');
  const filtered = page.locator('[data-gallery-item="tableros-sectorizacion"]');
  assert.equal(await lightbox.locator('[data-count]').innerText(), `2 / ${await filtered.count()}`);
  assert.equal(await lightbox.locator('[data-caption]').innerText(), await filtered.nth(1).locator('figcaption').innerText());
  await lightbox.locator('[data-close]').click();
  await page.getByRole('button', { name: 'Ver todos', exact: true }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
}

async function checkMobileBar(page, width, { javaScript = true } = {}) {
  const bar = page.locator('[data-mobile-budget-bar]');
  await page.evaluate(() => window.scrollTo(0, 0));
  if (width >= 768) {
    assert.equal(await bar.isVisible(), false);
    return;
  }
  if (javaScript) {
    await bar.waitFor({ state: 'hidden' });
    const gallery = page.locator('#trabajos');
    if (await gallery.count()) {
      await gallery.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
      await bar.waitFor({ state: 'visible' });
    }
  } else {
    await bar.waitFor({ state: 'visible' });
  }
  const fitsAboveBar = await page.evaluate(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    const footerBottom = document.querySelector('body > footer').getBoundingClientRect().bottom;
    const bar = document.querySelector('[data-mobile-budget-bar]');
    const reserved = Number.parseFloat(getComputedStyle(document.body).paddingBottom);
    return footerBottom <= window.innerHeight - Math.max(reserved, bar.offsetHeight) + 1;
  });
  assert.ok(fitsAboveBar, 'El footer debe quedar por encima del espacio de la barra');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

async function capture(page, name) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const images = [...document.querySelectorAll('main img')].filter((image) => image.getClientRects().length);
    for (const image of images) image.loading = 'eager';
    await Promise.allSettled(images.map((image) => image.decode()));
  });
  await page.screenshot({ path: `${outputDir}/${name}.png`, fullPage: true });
}

async function checkPages(page) {
  for (const [slug, , , subject, features] of services) {
    await open(page, `/servicios/${slug}/`);
    const primary = page.locator('[data-main-budget]');
    assert.equal(await primary.count(), 1);
    assert.deepEqual(await texts(page.locator('main ul li')), features);
    const order = await page.locator('main').evaluate((main) =>
      [...main.querySelectorAll('h1, [data-main-budget], h2')].map((el) => el.textContent.trim()));
    assert.deepEqual(order.slice(1), ['Pedir presupuesto', 'Qué incluye']);
    assert.equal(await page.locator('main figure figcaption').count(), 1);
    assert.equal(await page.locator('meta[property="og:image:alt"]').getAttribute('content'),
      await page.locator('main figure img').getAttribute('alt'));
    assert.ok((await page.title()).length <= 65);
    const message = `Hola, quisiera consultar por ${subject}.`;
    await checkMessage(primary, message, 'servicio-detalle');
    await checkCommon(page, message, 'servicio-detalle');
  }
  for (const [slug, name] of zones) {
    await open(page, `/zona/${slug}/`);
    assert.equal((await page.locator('main h1').innerText()).replace(/\s+/g, ' '), `Electricista en ${name}`);
    assert.equal(await page.title(), `Electricista en ${name} | JM Soluciones Eléctricas`);
    assert.equal(await page.locator('main h2').innerText(), 'Servicios eléctricos');
    assert.deepEqual(await texts(page.locator('main ul').first().locator('li')), services.map(([, title]) => title));
    const others = page.locator('main ul').last();
    assert.deepEqual(await texts(others.locator('a')), zoneNames.filter((item) => item !== name));
    assert.equal(await page.locator('a[href="/zona/capital/"]').count(), 0);
    const message = `Hola, quisiera consultar por un trabajo eléctrico en ${name}.`;
    await checkMessage(page.locator('[data-main-budget]'), message, 'zona');
    await checkCommon(page, message, 'zona');
  }

  await open(page, '/zona/godoy-cruz/');
  await page.locator('.zone-services a').nth(1).click();
  await page.locator('[data-main-budget]').click();
  const guide = page.locator('dialog[data-service-guide][open]');
  for (const name of ['Casa', 'Cambiar térmicas o disyuntores', 'Continuar']) {
    await guide.getByRole('button', { name, exact: true }).click();
  }
  const location = name => guide.getByRole('button', { name, exact: true });
  assert.equal(await location('Godoy Cruz').getAttribute('aria-pressed'), 'true');
  await location('Guaymallén').click();
  assert.equal(await location('Godoy Cruz').getAttribute('aria-pressed'), 'false');
  await location('Continuar').click();
  await location('Fecha a coordinar').click();
  const link = guide.getByRole('link', { name: 'Enviar consulta por WhatsApp' });
  await link.waitFor();
  const message = new URL(await link.getAttribute('href')).searchParams.get('text');
  assert.match(message, /Trabajo: Tablero eléctrico/);
  assert.match(message, /Ubicación: Guaymallén/);
  assert.match(message, /Origen web: servicio-detalle/);
  await page.keyboard.press('Escape');

  await open(page, '/404.html');
  assert.equal(await page.title(), 'Página no encontrada | JM Soluciones Eléctricas');
  assert.equal(await page.locator('main h1').innerText(), 'No encontramos esa página');
  assert.equal(await page.getByText('Volvé al inicio o escribinos por WhatsApp.', { exact: true }).count(), 1);
  assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex,follow');
  const home = page.locator('main').getByRole('link', { name: 'Volver al inicio' });
  assert.equal(await home.getAttribute('href'), '/');
  const direct = page.locator('main').getByRole('link', { name: 'Consultar por WhatsApp', exact: true });
  await checkMessage(direct, notFound, '404');
  assert.equal(await direct.getAttribute('data-budget-source'), null);
  await page.context().route('https://wa.me/**', (route) => route.fulfill({ body: 'WhatsApp simulado' }));
  const [popup] = await Promise.all([page.waitForEvent('popup'), direct.click()]);
  assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
  assert.equal(await page.locator('[data-service-guide]').isVisible(), false);
  await popup.close();
  await page.context().unroute('https://wa.me/**');
  assert.match(await direct.getAttribute('class'), /electric-cta-secondary/);
  await checkMessage(budget(page, '404'), general, '404');
  await checkMessage(budget(page, 'encabezado').first(), general, 'encabezado');
  await checkCommon(page, notFound, '404');
}

const browser = await chromium.launch({ headless: true });
try {
  for (const [width, height] of viewports) {
    const context = await browser.newContext({
      viewport: { width, height }, hasTouch: width === 390, colorScheme: 'light', reducedMotion: 'reduce', locale: 'es-AR',
    });
    const page = await context.newPage();
    const requestedImages = new Set();
    page.on('request', (request) => {
      if (request.resourceType() === 'image') requestedImages.add(request.url());
    });
    await open(page, '/');
    await checkNavigation(page, width, 'light');
    await checkHome(page);
    await checkHeroLinks(page, { touch: width === 390 });
    await checkGallery(page, width, requestedImages);
    await checkMobileBar(page, width);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth === window.innerWidth));
    const device = width === 390 ? 'mobile' : width === 768 ? 'tablet' : width === 1440 ? 'desktop' : '';
    if (device) {
      await capture(page, `home-${device}-${width}`);
      console.log(`Altura home ${width}×${height}: ${await page.evaluate(() => document.documentElement.scrollHeight)} px`);
    }
    if (width === 390 || width === 1440) {
      await page.screenshot({ path: `${outputDir}/hero-${device}-${width}.png` });
      await page.locator('#trabajos').screenshot({ path: `${outputDir}/gallery-${device}-${width}.png` });
      if (width === 1440) {
        for (const id of ['credenciales', 'orientador', 'proceso', 'faq']) {
          await open(page, `/#${id}`);
          const target = await page.locator(`#${id}`).boundingBox();
          const header = await page.locator('[data-site-header]').boundingBox();
          assert.ok(target.y >= header.height && target.y < height, `Ancla visible: ${id}`);
        }
        await checkPages(page);
      }
      for (const [type, path] of [['service', `/servicios/${services[0][0]}/`], ['zone', '/zona/godoy-cruz/'], ['404', '/404.html']]) {
        await open(page, path);
        await checkMobileBar(page, width);
        await capture(page, `${type}-${device}-${width}`);
      }
      await open(page, '/?theme=dark');
      assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
      await checkHeroLinks(page, { touch: width === 390 });
      await open(page, '/?theme=dark');
      await capture(page, `home-${device}-${width}-dark`);
    }
    await context.close();
    console.log(`OK portada y galería ${width}×${height}`);
  }

  const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await noJs.newPage();
  await open(page, '/');
  await checkHeroLinks(page, { javaScript: false });
  assert.equal(await page.locator('[data-gallery-filename]:visible').count(), 24);
  assert.equal(await page.locator('[data-gallery-filter]:visible, #gallery-toggle:visible').count(), 0);
  const originals = await page.locator('#gallery-grid figure a').evaluateAll((links) => links.map((link) => link.href));
  assert.equal(new Set(originals).size, 24);
  for (const url of originals) {
    const response = await page.request.head(url);
    assert.equal(response.status(), 200);
    assert.match(response.headers()['content-type'], /^image\//);
  }
  assert.equal(await page.locator('#gallery-grid figcaption').count(), 24);
  await checkMobileBar(page, 390, { javaScript: false });
  await noJs.close();
  console.log('OK galería y barra móvil sin JavaScript');

  await verifyBudgetGuide(browser, baseUrl, outputDir);
  await verifyHeroPhotos(browser, baseUrl, outputDir);
} finally {
  await browser.close();
}
