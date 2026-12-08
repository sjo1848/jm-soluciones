import assert from 'node:assert/strict';

const stepTitles = [
  '¿Qué necesitás resolver?',
  '¿En qué zona es el trabajo?',
  '¿En qué etapa está el trabajo?',
  'Tu consulta está lista',
];
const optionLabels = [
  ['Obra o refacción', 'Tablero eléctrico', 'Instalación eléctrica', 'Falla o cortocircuito', 'Todavía no sé'],
  ['Ciudad de Mendoza', 'Godoy Cruz', 'Guaymallén', 'Las Heras', 'Luján de Cuyo', 'Chacras de Coria', 'Otra zona'],
  ['Por empezar', 'En curso', 'Instalación existente', 'Falla en curso', 'Necesito orientación'],
];

const guideFor = (page) => page.getByRole('dialog', { name: 'Pedí tu presupuesto' });
const cta = (page, source) => page.locator(`a[data-budget-source="${source}"]`);
const selected = (guide) => guide.locator('[data-budget-screen]:visible button[aria-pressed="true"]');
const option = (guide, name) => guide.getByRole('button', { name, exact: true });
const back = (guide) => guide.getByRole('button', { name: 'Volver', exact: true });
const messageFor = (href) => new URL(href).searchParams.get('text');

async function checkStep(guide, index) {
  const heading = guide.getByRole('heading', { name: stepTitles[index], exact: true });
  await heading.waitFor();
  assert.ok(await heading.evaluate((element) => document.activeElement === element));
  assert.equal(await guide.locator('[data-budget-screen]:visible').count(), 1);
  assert.equal(await guide.locator('[data-budget-counter]').innerText(), index === 3 ? '3 de 3' : `Paso ${index + 1} de 3`);
  assert.equal(await guide.locator('[data-budget-segment][data-active="true"]').count(), Math.min(index + 1, 3));
  assert.equal(await back(guide).isVisible(), index > 0);
  assert.equal(await guide.getByRole('link', { name: 'Consultar por WhatsApp', exact: true }).isVisible(), index < 3);
  assert.equal(await guide.getByRole('link', { name: 'Enviar consulta por WhatsApp', exact: true }).count(), index === 3 ? 1 : 0);
  if (index < 3) {
    const actual = await guide.locator('[data-budget-screen]:visible [data-budget-option-label]').allTextContents();
    assert.deepEqual(actual, optionLabels[index]);
  }
}

async function checkDirect(guide, source) {
  const href = await guide.getByRole('link', { name: 'Consultar por WhatsApp', exact: true }).getAttribute('href');
  const message = messageFor(href);
  assert.match(message, new RegExp(`Origen web: ${source}$`));
  assert.doesNotMatch(message, /Recorrido: orientador|__JM_SALUDO__/);
}

async function finish(guide, source, expected) {
  const finalLink = guide.getByRole('link', { name: 'Enviar consulta por WhatsApp', exact: true });
  const href = await finalLink.getAttribute('href');
  const message = messageFor(href);
  const result = guide.locator('[data-guide-result]');
  const answers = await result.locator('dd').allTextContents();
  assert.deepEqual(await result.locator('dt').allTextContents(), ['Necesidad', 'Zona', 'Etapa']);
  assert.match(await result.innerText(), /Podés agregar detalles y fotos en WhatsApp\./);
  assert.doesNotMatch(await result.innerText(), /Vista previa|Servicio sugerido|Recorrido:|Origen web:/);
  assert.equal(await result.locator('dl').count(), 1);
  const [need, zone, stage] = answers;
  assert.equal(message, [
    'Hola, quisiera pedir un presupuesto.',
    '',
    `Necesidad: ${need}`,
    `Zona: ${zone}`,
    `Etapa: ${stage}`,
    'Recorrido: orientador',
    '',
    `Origen web: ${source}`,
  ].join('\n'));
  for (const line of expected) assert.ok(message.includes(line), line);
  const direct = await guide.locator('[data-budget-direct]').getAttribute('href');
  assert.equal(new URL(direct).pathname, new URL(href).pathname);
  return finalLink;
}

async function verifyGeometry(guide, width, height) {
  const box = await guide.boundingBox();
  if (width < 768) {
    assert.deepEqual(box, { x: 0, y: 0, width, height });
  } else {
    assert.equal(box.width, 640);
    assert.ok(Math.abs(box.x * 2 + box.width - width) <= 2, 'Diálogo centrado horizontalmente');
    assert.ok(Math.abs(box.y * 2 + box.height - height) <= 2, 'Diálogo centrado verticalmente');
  }
  const content = await guide.evaluate((dialog) => {
    const scroll = dialog.querySelector('[data-budget-scroll]');
    const footer = dialog.querySelector('.budget-footer');
    const visible = dialog.querySelector('[data-budget-screen]:not([hidden])');
    const cards = [...visible.querySelectorAll('.budget-option')];
    return {
      horizontal: scroll.scrollWidth > scroll.clientWidth,
      footerTop: footer.getBoundingClientRect().top,
      scrollBottom: scroll.getBoundingClientRect().bottom,
      maxCardHeight: Math.min(...cards.map((card) => card.getBoundingClientRect().height)),
      twoColumns: cards.length > 1 && cards[0].getBoundingClientRect().top === cards[1].getBoundingClientRect().top,
    };
  });
  assert.equal(content.horizontal, false);
  assert.ok(content.footerTop + 1 >= content.scrollBottom);
  assert.ok(content.maxCardHeight >= 44);
  if (content.maxCardHeight !== Infinity) assert.equal(content.twoColumns, width >= 540);
}

async function openGuide(launcher, guide, index) {
  await launcher.click();
  await guide.waitFor();
  await checkStep(guide, index);
}

export async function verifyBudgetGuide(browser, baseUrl, outputDir) {
  for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]]) {
    const motion = width === 1024 ? 'no-preference' : 'reduce';
    const context = await browser.newContext({
      viewport: { width, height },
      hasTouch: width === 390,
      reducedMotion: motion,
      colorScheme: width === 1024 ? 'dark' : 'light',
    });
    let contactRequests = 0;
    await context.route('https://wa.me/**', (route) => {
      contactRequests += 1;
      return route.fulfill({ body: 'WhatsApp simulado' });
    });
    const page = await context.newPage();
    await page.goto(baseUrl);
    const guide = guideFor(page);
    assert.equal(await page.locator('[data-service-guide]').count(), 1);
    const opener = cta(page, 'hero');
    const path = page.url();
    await openGuide(opener, guide, 0);
    assert.equal(page.url(), path);
    assert.equal(await page.locator('html').evaluate((root) => root.classList.contains('budget-open')), true);
    assert.equal(await guide.locator('[data-budget-screen="0"] .budget-option-icon svg').count(), 5);
    await checkDirect(guide, 'hero');
    const close = guide.getByRole('button', { name: 'Cerrar solicitud de presupuesto' });
    const device = width === 390 ? 'mobile' : width === 1440 ? 'desktop' : null;
    for (const [index, label] of ['Obra o refacción', 'Godoy Cruz', 'En curso', null].entries()) {
      await checkStep(guide, index);
      await verifyGeometry(guide, width, height);
      if (motion === 'reduce') assert.equal(await guide.locator('[data-budget-screen]:visible').evaluate(el => el.getAnimations().length), 0);
      if (device) {
        await page.screenshot({ path: `${outputDir}/budget-${device}-${index === 3 ? 'result' : `step-${index + 1}`}.png` });
      }
      if (label) {
        const card = option(guide, label);
        if (width === 390) await card.tap();
        else if (width === 320) await card.press('Space');
        else if (width === 768) await card.press('Enter');
        else await card.click();
      }
    }

    assert.equal(contactRequests, 0, 'Ningún paso debe abrir WhatsApp');
    const finalLink = await finish(guide, 'hero', ['Obra o refacción', 'Godoy Cruz', 'Etapa: En curso']);
    if (width === 390) {
      const [popup] = await Promise.all([page.waitForEvent('popup'), finalLink.click()]);
      assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
      await popup.close();
      assert.equal(contactRequests, 1);
    }
    await back(guide).click();
    await checkStep(guide, 2);
    assert.equal(await selected(guide).innerText(), 'En curso');
    await back(guide).click();
    await checkStep(guide, 1);
    assert.equal(await selected(guide).innerText(), 'Godoy Cruz');
    await option(guide, 'Chacras de Coria').click();
    await checkStep(guide, 2);
    assert.equal(await selected(guide).innerText(), 'En curso');
    await option(guide, 'En curso').click();
    await checkStep(guide, 3);
    await finish(guide, 'hero', ['Obra o refacción', 'Chacras de Coria']);
    await guide.getByRole('button', { name: 'Volver a empezar' }).click();
    await checkStep(guide, 0);
    assert.equal(await selected(guide).count(), 0);
    await close.focus();
    await page.keyboard.press('Shift+Tab');
    assert.ok(await guide.getByRole('link', { name: 'Consultar por WhatsApp', exact: true }).evaluate(el => el === document.activeElement));
    await page.keyboard.press('Tab');
    assert.ok(await close.evaluate(el => el === document.activeElement));
    if (width === 390) await close.click();
    else await page.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    assert.ok(await opener.evaluate((el) => el === document.activeElement));

    if (width === 390) {
      const openMenu = page.getByRole('button', { name: 'Abrir menú' });
      await openMenu.click();
      const menu = page.getByRole('dialog', { name: 'Menú de navegación' });
      await openGuide(menu.locator('a[data-budget-source="encabezado"]'), guide, 0);
      assert.equal(await menu.isVisible(), false);
      await checkDirect(guide, 'encabezado');
      const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        guide.getByRole('link', { name: 'Consultar por WhatsApp', exact: true }).click(),
      ]);
      assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
      assert.match(messageFor(popup.url()), /Origen web: encabezado$/);
      await popup.close();
      assert.equal(await guide.locator('[data-budget-counter]').innerText(), 'Paso 1 de 3');
      await close.click();
      await guide.waitFor({ state: 'hidden' });
      assert.ok(await openMenu.evaluate(el => el === document.activeElement));

      await page.locator('#trabajos').scrollIntoViewIfNeeded();
      await openGuide(cta(page, 'flotante'), guide, 0);
      await checkDirect(guide, 'flotante');
      await close.click();
      await guide.waitFor({ state: 'hidden' });

      await page.goto(new URL('/servicios/instalaciones-electricas-domiciliarias-mendoza/', baseUrl).toString());
      await openGuide(cta(page, 'servicio-detalle').and(page.locator('[data-main-budget]')), guide, 1);
      await checkDirect(guide, 'servicio-detalle');
      await back(guide).click();
      await checkStep(guide, 0);
      assert.equal(await selected(guide).innerText(), 'Instalación eléctrica');

      await page.goto(new URL('/zona/chacras-de-coria/', baseUrl).toString());
      await openGuide(cta(page, 'zona').and(page.locator('[data-main-budget]')), guide, 0);
      await checkDirect(guide, 'zona');
      await option(guide, 'Obra o refacción').click();
      await checkStep(guide, 1);
      assert.equal(await selected(guide).innerText(), 'Chacras de Coria');
    }

    if (width === 1440) {
      await openGuide(cta(page, 'encabezado').filter({ visible: true }), guide, 0);
      await checkDirect(guide, 'encabezado');
      await close.click();
      await guide.waitFor({ state: 'hidden' });

      const floatingWhatsApp = page.getByRole('link', { name: 'Abrir WhatsApp' });
      assert.match(messageFor(await floatingWhatsApp.getAttribute('href')), /Origen web: flotante$/);
      assert.equal(await floatingWhatsApp.getAttribute('data-budget-source'), null);

      await openGuide(cta(page, 'orientador'), guide, 0);
      await checkDirect(guide, 'orientador');
      await close.click();
      await guide.waitFor({ state: 'hidden' });

      for (const [need, label] of [['obras', 'Obra o refacción'], ['tablero', 'Tablero eléctrico'], ['instalacion', 'Instalación eléctrica'], ['falla', 'Falla o cortocircuito']]) {
        await openGuide(cta(page, 'servicios').and(page.locator(`[data-budget-need="${need}"]`)), guide, 1);
        await checkDirect(guide, 'servicios');
        assert.equal(await selected(guide).count(), 0);
        await back(guide).click();
        await checkStep(guide, 0);
        assert.equal(await selected(guide).innerText(), label);
        await close.click();
        await guide.waitFor({ state: 'hidden' });
      }

      const final = cta(page, 'final');
      await final.scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => window.scrollY);
      await openGuide(final, guide, 0);
      await checkDirect(guide, 'final');
      await close.click();
      await guide.waitFor({ state: 'hidden' });
      assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - before) <= 1);

      await page.goto(new URL('/servicios/reparacion-tableros-electricos-mendoza/', baseUrl).toString());
      await openGuide(cta(page, 'servicio-detalle').filter({ visible: true }), guide, 1);
      assert.match(page.url(), /\/servicios\/reparacion-tableros-electricos-mendoza\//);
      await option(guide, 'Otra zona').click();
      await checkStep(guide, 2);
      await option(guide, 'Instalación existente').click();
      await checkStep(guide, 3);
      await finish(guide, 'servicio-detalle', ['Tablero eléctrico', 'Otra zona', 'Instalación existente']);

      for (const [slug, label] of [['chacras-de-coria', 'Chacras de Coria'], ['capital', 'Ciudad de Mendoza'], ['ciudad', 'Ciudad de Mendoza'], ['lujan-de-cuyo', 'Luján de Cuyo']]) {
        await page.goto(new URL(`/zona/${slug}/`, baseUrl).toString());
        const seoLocality = slug === 'capital' ? 'Capital' : label;
        assert.equal(await page.title(), `Electricista en ${seoLocality} | JM Soluciones Eléctricas`);
        await openGuide(cta(page, 'zona').filter({ visible: true }), guide, 0);
        await option(guide, 'Todavía no sé').click();
        await checkStep(guide, 1);
        assert.equal(await selected(guide).innerText(), label);
        assert.match(page.url(), new RegExp(`/zona/${slug}/$`));
        await option(guide, 'Las Heras').click();
        await checkStep(guide, 2);
        await option(guide, 'Necesito orientación').click();
        await checkStep(guide, 3);
        await finish(guide, 'zona', ['Todavía no sé', 'Las Heras', 'Necesito orientación']);
      }

      await page.goto(new URL('/404.html', baseUrl).toString());
      await openGuide(cta(page, 'encabezado').filter({ visible: true }), guide, 0);
      await checkDirect(guide, 'encabezado');
    }
    await context.close();
    console.log(`OK presupuesto ${width}×${height}`);
  }

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const page = await noJs.newPage();
  for (const path of ['/', '/servicios/reparacion-tableros-electricos-mendoza/', '/zona/chacras-de-coria/', '/404.html']) {
    await page.goto(new URL(path, baseUrl).toString());
    const links = await page.locator('a[data-budget-source]:visible').all();
    assert.ok(links.length > 0);
    for (const link of links) {
      const href = await link.getAttribute('href');
      const origin = await link.getAttribute('data-budget-source');
      assert.equal(new URL(href).origin, 'https://wa.me');
      assert.match(messageFor(href), new RegExp(`Origen web: ${origin}$`));
      assert.doesNotMatch(messageFor(href), /__JM_SALUDO__|Recorrido: orientador/);
      assert.equal(await link.getAttribute('aria-haspopup'), null);
    }
    assert.equal(await page.locator('[data-service-guide]').isVisible(), false);
  }
  await noJs.close();
  console.log('OK presupuesto sin JavaScript');
}
