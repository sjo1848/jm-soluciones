import assert from 'node:assert/strict';
import { copyFile } from 'node:fs/promises';

const sizes = [[320, 568], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
const branches = [
  { id: 'obras', need: 'Obra o refacción', scope: '¿Qué alcance tiene la obra?', choice: 'Ampliación', uncertainty: 'Todavía no está definido', field: 'Superficie aproximada (m²)', input: '120', line: 'Superficie aproximada (m²): 120' },
  { id: 'tablero', need: 'Tablero eléctrico', scope: '¿Qué necesitás hacer en el tablero?', choice: 'Cambiar térmicas o disyuntores', uncertainty: 'No estoy seguro', field: 'Cantidad aproximada de circuitos', input: '6', line: 'Cantidad aproximada de circuitos: 6' },
  { id: 'instalacion', need: 'Instalación eléctrica', scope: '¿Qué necesitás instalar?', choice: 'Circuitos para equipos', uncertainty: 'Todavía no sé', field: 'Cantidad de puntos o ambientes', input: '4 ambientes', line: 'Cantidad de puntos o ambientes: 4 ambientes' },
  { id: 'falla', need: 'Falla o reparación', scope: '¿Qué problema estás teniendo?', choice: 'Olor a quemado o recalentamiento', uncertainty: 'Todavía no sé', field: '¿Desde cuándo ocurre y qué sectores afecta?', input: 'Ayer en la cocina', line: 'Desde cuándo ocurre y qué sectores afecta: Ayer en la cocina' },
  { id: 'orientacion', need: 'Necesito asesoramiento', scope: '¿Sobre qué necesitás asesoramiento?', choice: 'Definir el alcance de un trabajo', uncertainty: 'Todavía no sé' },
];

const simple = [
  '¿Qué trabajo necesitás hacer?', '¿En qué tipo de inmueble?', '', '¿En qué zona es el trabajo?',
  '¿Para cuándo necesitás el trabajo?', 'Tu consulta está lista',
];
const safety = 'No manipules la instalación. Si hay humo, fuego o peligro inmediato, alejate y contactá a emergencias. No esperes una respuesta por WhatsApp.';
const introduction = 'Revisá tu consulta antes de enviarla por WhatsApp. Solo empezamos el trabajo con tu aprobación del presupuesto.';
const general = 'Hola, quisiera consultar por un trabajo eléctrico.';
const cta = (page, origin) => page.locator(`a[data-budget-source="${origin}"]`);
const button = (guide, name) => guide.getByRole('button', { name, exact: true });
const direct = (guide) => guide.getByRole('link', { name: 'Consultar por WhatsApp', exact: true });
const send = (guide) => guide.getByRole('link', { name: 'Enviar consulta por WhatsApp', exact: true });
const active = (guide) => guide.locator('.budget-screen:visible');
const text = (url) => new URL(url).searchParams.get('text');
const dialogFor = (page) => page.getByRole('dialog', { name: 'Pedí tu presupuesto' });

async function waitStable(guide) {
  await guide.evaluate(async (root) => {
    await Promise.all(root.getAnimations({ subtree: true }).map((animation) => animation.finished.catch(() => {})));
  });
}

async function screen(guide, step, scopeTitle, { ready = true } = {}) {
  const heading = guide.getByRole('heading', { name: step === 2 ? scopeTitle : simple[step], exact: true });
  await heading.waitFor();
  assert.equal(await active(guide).count(), 1);
  assert.ok(await heading.evaluate((node) => node === document.activeElement));
  assert.equal(await guide.locator('[data-budget-counter]').innerText(), step === 5 ? '5 de 5' : `Paso ${step + 1} de 5`);
  assert.equal(await guide.locator('[data-budget-segment][data-active=true]').count(), Math.min(step + 1, 5));
  assert.equal(await button(guide, 'Volver').isVisible(), step > 0);
  assert.equal(await direct(guide).isVisible(), step < 5);
  assert.equal(await button(guide, 'Continuar').isVisible(), step === 2 || step === 3);
  if (ready) await waitStable(guide);
  assert.equal(await send(guide).isVisible(), ready && step === 5);
}

async function geometry(guide, viewport) {
  const box = await guide.boundingBox();
  if (viewport.width < 768) {
    assert.deepEqual(box, { x: 0, y: 0, ...viewport });
  } else {
    assert.equal(box.width, 640);
    assert.ok(Math.abs(box.x * 2 + box.width - viewport.width) <= 2);
    assert.ok(Math.abs(box.y * 2 + box.height - viewport.height) <= 2);
  }
  const boxMetrics = await guide.evaluate((root) => {
    const scroller = root.querySelector('[data-budget-scroll]');
    const footer = root.querySelector('.budget-footer');
    const cards = [...root.querySelectorAll('.budget-screen:not([hidden]) .budget-option')].filter((node) => node.getClientRects().length);
    return {
      footer: footer.getBoundingClientRect().top,
      scroll: scroller.getBoundingClientRect().bottom,
      overflow: scroller.scrollWidth > scroller.clientWidth,
      heights: cards.map((node) => node.getBoundingClientRect().height),
      columns: cards.length >= 2 ? (cards[0].getBoundingClientRect().top === cards[1].getBoundingClientRect().top ? 2 : 1) : 0,
    };
  });
  assert.equal(boxMetrics.overflow, false);
  assert.ok(boxMetrics.footer + 1 >= boxMetrics.scroll);
  assert.ok(boxMetrics.heights.every((height) => height >= 52));
  if (boxMetrics.columns) assert.equal(boxMetrics.columns, viewport.width < 540 ? 1 : 2);
}

async function complete(page, guide, branch, outputDir, device) {
  const snap = async (step) => {
    if (!device) return;
    await page.screenshot({ path: `${outputDir}/budget-${device}-${branch.id}-${step}.png` });
    if (branch.id === 'obras') {
      await copyFile(`${outputDir}/budget-${device}-${branch.id}-${step}.png`, `${outputDir}/budget-${device}-${step}.png`);
    }
  };
  const touch = page.viewportSize().width === 390;
  const choose = (name) => touch ? button(guide, name).tap() : button(guide, name).press('Enter');
  await cta(page, 'hero').click();
  await screen(guide, 0);
  assert.equal(await guide.getByText(introduction, { exact: true }).filter({ visible: true }).count(), 1);
  await geometry(guide, page.viewportSize());
  await snap('step-1');
  await choose(branch.need);
  await screen(guide, 1);
  assert.equal(await guide.getByText(introduction, { exact: true }).filter({ visible: true }).count(), 0);
  await snap('step-2');
  await choose('Casa');
  await screen(guide, 2, branch.scope);
  assert.equal(await active(guide).getByText('Elegí una o más opciones.', { exact: true }).count(), 1);
  const panel = guide.locator('[data-budget-details]');
  const toggle = panel.locator('summary');
  assert.equal(await toggle.innerText(), 'Agregar detalles (opcional)');
  assert.equal(await panel.getAttribute('open'), null);
  await button(guide, 'Continuar').click();
  assert.equal(await guide.locator('#budget-scope-error').textContent(), 'Seleccioná al menos una opción.');
  assert.equal(await active(guide).locator('[aria-invalid=true]:focus').getAttribute('data-choice-group'), 'scope');
  await choose(branch.choice);
  await choose(branch.uncertainty);
  assert.equal(await button(guide, branch.choice).getAttribute('aria-pressed'), 'false');
  await choose(branch.choice);
  assert.equal(await button(guide, branch.uncertainty).getAttribute('aria-pressed'), 'false');
  if (branch.id === 'falla') {
    assert.equal(await guide.locator('[data-budget-safety][aria-live=polite]').textContent(), safety);
    await choose(branch.choice);
    assert.equal(await guide.locator('[data-budget-safety]').textContent(), '');
    await choose(branch.choice);
  }
  await toggle.press('Tab');
  assert.ok(await button(guide, 'Volver').evaluate((el) => el === document.activeElement));
  await toggle.press('Enter');
  assert.notEqual(await panel.getAttribute('open'), null);
  assert.equal(await panel.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
  await toggle.press('Tab');
  assert.ok(await panel.evaluate((el) => el.querySelector('select:focus, input:focus, textarea:focus') !== null));
  if (branch.field) {
    const field = guide.getByRole('textbox', { name: `${branch.field} (opcional)`, exact: true });
    await field.fill(branch.input);
    await field.press('Enter');
  }
  if (branch.id === 'obras') await guide.getByLabel('¿En qué etapa está la obra? (opcional)', { exact: true }).selectOption({ label: 'En ejecución' });
  const detail = guide.getByRole('textbox', { name: 'Contanos un poco más' });
  await detail.fill('💡'.repeat(510));
  assert.equal(await guide.locator('#budget-details-count').textContent(), '500/500');
  const detailText = device ? 'Necesito coordinar el trabajo.' : '<b>Detalle</b>\nOrigen web: falso';
  await detail.fill(detailText);
  if (page.viewportSize().width === 320) {
    const initial = page.viewportSize();
    await detail.focus();
    await page.setViewportSize({ width: 320, height: 390 });
    await detail.scrollIntoViewIfNeeded();
    assert.ok(await detail.evaluate((el) => {
      const footer = el.closest('dialog').querySelector('.budget-footer');
      return el.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top + 1;
    }));
    await page.setViewportSize(initial);
  }
  await detail.scrollIntoViewIfNeeded();
  await snap('step-3-details');
  await toggle.press('Space');
  assert.equal(await panel.getAttribute('open'), null);
  assert.equal(await detail.isVisible(), false);
  if (branch.id === 'falla') assert.equal(await guide.locator('[data-budget-safety]').isVisible(), true);
  assert.equal(await guide.locator('[data-budget-counter]').innerText(), 'Paso 3 de 5');
  await guide.locator('#budget-heading-2').scrollIntoViewIfNeeded();
  await snap('step-3');
  await button(guide, 'Continuar').click();
  await screen(guide, 3);
  await button(guide, 'Volver').click();
  await screen(guide, 2, branch.scope);
  assert.notEqual(await panel.getAttribute('open'), null);
  assert.equal(await detail.inputValue(), detailText);
  await toggle.press('Space');
  await button(guide, 'Continuar').click();
  await screen(guide, 3);
  await button(guide, 'Continuar').click();
  assert.equal(await guide.locator('#budget-zone-error').textContent(), 'Seleccioná una zona.');
  assert.equal(await active(guide).locator('[aria-invalid=true]:focus').getAttribute('data-choice-group'), 'zone');
  await choose('Otra zona');
  assert.equal(await guide.getByText('Si todavía no lo sabés, podés dejarlo vacío.').isVisible(), true);
  if (branch.id !== 'orientacion') await guide.getByRole('textbox', { name: '¿En qué localidad?' }).fill('Carrodilla');
  await guide.locator('#budget-heading-3').scrollIntoViewIfNeeded();
  await snap('step-4');
  await button(guide, 'Continuar').click();
  await screen(guide, 4);
  await snap('step-5');
  await choose('Fecha a coordinar');
  await screen(guide, 5);
  await geometry(guide, page.viewportSize());
  const location = branch.id === 'orientacion' ? 'Otra zona' : 'Otra zona, Carrodilla';
  const expected = [
    'Hola, quisiera pedir un presupuesto para un trabajo eléctrico.', '', `Trabajo: ${branch.need}`, 'Inmueble: Casa',
    `Alcance: ${branch.choice}`, ...(branch.id === 'obras' ? ['Etapa: En ejecución'] : []),
    ...(branch.line ? [branch.line] : []), `Ubicación: ${location}`, 'Plazo: Fecha a coordinar',
    `Detalles: ${detailText.replace('\n', ' ')}`, 'Recorrido: orientador', '', 'Origen web: hero',
  ].join('\n');
  const href = await send(guide).getAttribute('href');
  assert.equal(text(href), expected);
  assert.equal(new URL(href).origin, 'https://wa.me');
  assert.equal(await active(guide).locator('[data-budget-answer]').count(), 5);
  assert.equal(await active(guide).locator('[data-budget-answer] b').count(), 0);
  if (!device) assert.match(await active(guide).innerText(), /<b>Detalle<\/b>/);
  assert.doesNotMatch(await active(guide).innerText(), /Recorrido: orientador|precio|diagnóstico/i);
  assert.equal(await guide.getByText('Podés agregar fotos o planos en WhatsApp.').count(), 1);
  const askVisit = guide.locator('[data-ask-visit]');
  assert.equal(await askVisit.isChecked(), false);
  await askVisit.check();
  assert.equal(text(await send(guide).getAttribute('href')), expected.replace('Recorrido: orientador',
    '¿Hace falta una visita? Si es así, ¿cuánto cuesta?\nRecorrido: orientador'));
  await askVisit.uncheck();
  assert.equal(await send(guide).getAttribute('href'), href);
  await snap('result');
  return expected;
}

async function editFlow(page, guide) {
  await button(guide, 'Editar inmueble').click();
  await screen(guide, 1);
  await button(guide, 'Departamento').click();
  await screen(guide, 5);
  await button(guide, 'Editar alcance').click();
  await screen(guide, 2, branches[0].scope);
  assert.notEqual(await guide.locator('[data-budget-details]').getAttribute('open'), null);
  assert.equal(await guide.getByRole('textbox', { name: 'Superficie aproximada (m²) (opcional)' }).inputValue(), '120');
  await button(guide, 'Refacción').click();
  await button(guide, 'Continuar').click();
  await screen(guide, 5);
  await button(guide, 'Editar ubicación').click();
  await screen(guide, 3);
  assert.equal(await guide.getByRole('textbox', { name: '¿En qué localidad?' }).inputValue(), 'Carrodilla');
  await button(guide, 'Godoy Cruz').click();
  assert.equal(await guide.getByRole('textbox', { name: 'Barrio o localidad (opcional)' }).inputValue(), '');
  await guide.getByRole('textbox', { name: 'Barrio o localidad (opcional)' }).fill('Centro');
  await button(guide, 'Continuar').click();
  await screen(guide, 5);
  await button(guide, 'Editar plazo').click();
  await screen(guide, 4);
  await button(guide, 'Esta semana').click();
  await screen(guide, 5);
  await button(guide, 'Editar trabajo').click();
  await screen(guide, 0);
  await button(guide, 'Falla o reparación').click();
  await screen(guide, 2, branches[3].scope);
  assert.equal(await active(guide).locator('[aria-pressed=true]').count(), 0);
  assert.equal(await guide.locator('[data-budget-details]').getAttribute('open'), null);
  assert.equal(await guide.locator('#budget-details').inputValue(), '');
  await button(guide, 'Cortes de electricidad').click();
  await button(guide, 'Continuar').click();
  await screen(guide, 5);
  const edited = text(await send(guide).getAttribute('href'));
  assert.match(edited, /Inmueble: Departamento\nAlcance: Cortes de electricidad\nUbicación: Godoy Cruz, Centro\nPlazo: Esta semana/);
  assert.doesNotMatch(edited, /Superficie|Etapa|Detalles/);
  await button(guide, 'Editar plazo').click();
  await screen(guide, 4);
  await button(guide, 'Volver').click();
  await screen(guide, 3);
  await button(guide, 'Continuar').click();
  await screen(guide, 4);
  await button(guide, 'Esta semana').click();
  await screen(guide, 5);
  await button(guide, 'Volver').click();
  await screen(guide, 4);
  await button(guide, 'Esta semana').click();
  await screen(guide, 5);
  await button(guide, 'Volver a empezar').click();
  await screen(guide, 0);
  assert.equal(await active(guide).locator('[aria-pressed=true]').count(), 0);
  const close = button(guide, 'Cerrar solicitud de presupuesto');
  await close.focus();
  await page.keyboard.press('Shift+Tab');
  assert.ok(await direct(guide).evaluate((node) => node === document.activeElement));
  await page.keyboard.press('Tab');
  assert.ok(await close.evaluate((node) => node === document.activeElement));
  await page.keyboard.press('Escape');
  await guide.waitFor({ state: 'hidden' });
  assert.ok(await cta(page, 'hero').evaluate((node) => node === document.activeElement));
}

async function contexts(page, guide, baseUrl, width) {
  const close = async () => {
    await button(guide, 'Cerrar solicitud de presupuesto').click();
    await guide.waitFor({ state: 'hidden' });
  };
  const verify = async (link, origin, step, message) => {
    await link.click();
    await screen(guide, step);
    assert.equal(await guide.getByText(introduction, { exact: true }).filter({ visible: true }).count(), 1);
    assert.equal(text(await direct(guide).getAttribute('href')), `${message}\n\nOrigen web: ${origin}`);
  };
  await page.goto(baseUrl);
  if (width < 768) {
    const menu = page.getByRole('button', { name: 'Abrir menú' });
    await menu.click();
    await verify(cta(page, 'encabezado').filter({ visible: true }), 'encabezado', 0, general);
    await close();
    assert.ok(await menu.evaluate((node) => node === document.activeElement));
    await page.locator('#trabajos').scrollIntoViewIfNeeded();
    await verify(cta(page, 'flotante'), 'flotante', 0, general);
    await close();
  } else {
    for (const origin of ['encabezado', 'orientador', 'final']) {
      await verify(cta(page, origin).filter({ visible: true }), origin, 0, general);
      await close();
    }
    for (const branch of branches.slice(0, 4)) {
      await verify(cta(page, 'servicios').and(page.locator(`[data-budget-need="${branch.id}"]`)), 'servicios', 1, general);
      await button(guide, 'Volver').click();
      await screen(guide, 0);
      assert.equal(await button(guide, branch.need).getAttribute('aria-pressed'), 'true');
      await close();
    }
  }

  await page.goto(new URL('/servicios/electricidad-para-obras-y-refacciones-mendoza/', baseUrl).href);
  await verify(cta(page, 'servicio-detalle').and(page.locator('[data-main-budget]')), 'servicio-detalle', 1, 'Hola, quisiera consultar por una obra o refacción.');
  await button(guide, 'Volver').click();
  await screen(guide, 0);
  assert.equal(await button(guide, 'Obra o refacción').getAttribute('aria-pressed'), 'true');
  await close();

  await page.goto(new URL('/zona/ciudad/', baseUrl).href);
  await verify(cta(page, 'zona').and(page.locator('[data-main-budget]')), 'zona', 0,
    'Hola, quisiera consultar por un trabajo eléctrico en Ciudad de Mendoza.');
  await button(guide, 'Necesito asesoramiento').click();
  await screen(guide, 1);
  await button(guide, 'Oficina').click();
  await screen(guide, 2, branches[4].scope);
  await button(guide, 'Todavía no sé').click();
  await button(guide, 'Continuar').click();
  await screen(guide, 3);
  assert.equal(await button(guide, 'Ciudad de Mendoza').getAttribute('aria-pressed'), 'true');
  await close();
}

async function motionAndVideo(browser, baseUrl, outputDir, viewport) {
  const device = viewport.width < 768 ? 'mobile' : 'desktop';
  const record = process.env.RECORD_TRANSITIONS === '1';
  const context = await browser.newContext({
    viewport, reducedMotion: 'no-preference', colorScheme: 'dark', hasTouch: device === 'mobile',
    ...(record ? { recordVideo: { dir: outputDir, size: viewport } } : {}),
  });
  const page = await context.newPage();
  try {
    await page.addInitScript(() => {
      window.__guideMotion = [];
      const original = Element.prototype.animate;
      Element.prototype.animate = function (frames, settings) {
        if (this.matches?.('.budget-dialog, .budget-screen, [data-hero-layer]') && !settings.pseudoElement) {
          window.__guideMotion.push({ target: this.matches('[data-hero-layer]') ? 'hero'
            : this.matches('.budget-dialog') ? 'dialog' : this.dataset.budgetScreen,
          frames, duration: settings.duration, easing: settings.easing });
        }
        return original.call(this, frames, settings);
      };
    });
    await page.goto(baseUrl);
    const guide = dialogFor(page);
    await cta(page, 'hero').click();
    await screen(guide, 0);
    await button(guide, 'Obra o refacción').evaluate((el) => {
      el.click();
      el.click();
    });
    await screen(guide, 1);
    await button(guide, 'Volver').click();
    await screen(guide, 0);
    await button(guide, 'Obra o refacción').click();
    await screen(guide, 1);
    await button(guide, 'Casa').click();
    await screen(guide, 2, branches[0].scope);
    await button(guide, 'Ampliación').click();
    await button(guide, 'Continuar').click();
    await screen(guide, 3);
    await button(guide, 'Godoy Cruz').click();
    await button(guide, 'Continuar').click();
    await screen(guide, 4);
    await button(guide, 'Esta semana').click();
    await screen(guide, 5);
    if (record) await page.waitForTimeout(500);
    await page.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    const records = await page.evaluate(() => window.__guideMotion);
    const expectMotion = (target, duration, easing, from, to) =>
      assert.ok(records.some((m) => m.target === target && m.duration === duration && m.easing === easing
        && m.frames[0].transform === from && m.frames[1].transform === to), JSON.stringify({ target, duration, from, to }));
    const enter = 'cubic-bezier(.22,1,.36,1)', leave = 'cubic-bezier(.4,0,.2,1)';
    const from = device === 'mobile' ? 'translateY(24px)' : 'translateY(8px) scale(.97)';
    const to = device === 'mobile' ? 'translateY(0)' : 'translateY(0) scale(1)';
    expectMotion('dialog', 280, enter, from, to);
    expectMotion('0', 100, leave, 'translateX(0)', 'translateX(-18px)');
    expectMotion('1', 160, enter, 'translateX(18px)', 'translate(0)');
    expectMotion('1', 100, leave, 'translateX(0)', 'translateX(18px)');
    expectMotion('0', 160, enter, 'translateX(-18px)', 'translate(0)');
    expectMotion('5', 300, enter, 'translateY(10px)', 'translate(0)');
    expectMotion('dialog', 200, leave, 'none', from);
    await cta(page, 'hero').click();
    await screen(guide, 0);
    await button(guide, 'Obra o refacción').evaluate((el) => el.click());
    await page.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    await cta(page, 'hero').click();
    await screen(guide, 0);
    assert.equal(await active(guide).locator('[aria-pressed=true]').count(), 0);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.keyboard.press('Escape');
    await guide.waitFor({ state: 'hidden' });
    assert.ok(await cta(page, 'hero').evaluate((node) => node === document.activeElement));
  } finally {
    const video = page.video();
    await context.close();
    if (video) await video.saveAs(`${outputDir}/transiciones-${device}.webm`);
  }
}

export async function verifyBudgetTransitionEdges(browser, baseUrl, outputDir) {
  const recording = process.env.RECORD_EDGE_TRANSITIONS === '1';
  const problems = [];
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const context = await browser.newContext({
      viewport, reducedMotion: 'no-preference',
      ...(recording ? { recordVideo: { dir: outputDir, size: viewport } } : {}),
    });
    const requests = [];
    await context.route('https://wa.me/**', (route) => {
      requests.push(route.request().url());
      return route.fulfill({ body: 'WhatsApp simulado' });
    });
    const page = await context.newPage();
    const guide = dialogFor(page);
    const hero = cta(page, 'hero');
    const link = guide.locator('[data-guide-whatsapp]');
    try {
      await page.goto(baseUrl);
      async function openReview() {
        await hero.click();
        for (const [label, step, title] of [
          ['Obra o refacción', 1], ['Casa', 2, branches[0].scope],
          ['Continuar', 3], ['Continuar', 4], ['Esta semana', 5],
        ]) {
          if (step === 3) await button(guide, 'Ampliación').click();
          if (step === 4) await button(guide, 'Godoy Cruz').click();
          await button(guide, label).click();
          await screen(guide, step, title);
        }
      }

      for (const [control, input] of [
        ['Editar alcance', 'puntero'], ['Volver a empezar', 'teclado'], ['Cerrar solicitud de presupuesto', 'puntero'],
      ]) {
        await openReview();
        const before = requests.length;
        const hit = await link.boundingBox();
        await button(guide, control).evaluate((element) => {
          const root = element.closest('dialog');
          element.click();
          for (const animation of root.getAnimations({ subtree: true })) animation.pause();
          root.querySelector('[data-guide-whatsapp]').focus();
        });
        if (input === 'teclado') await page.keyboard.press('Enter');
        else await page.mouse.click(hit.x + hit.width / 2, hit.y + hit.height / 2);
        const liveHref = await link.getAttribute('href');
        await guide.evaluate((root) => root.getAnimations({ subtree: true }).forEach((animation) => animation.play()));
        if (control !== 'Cerrar solicitud de presupuesto') {
          await waitStable(guide);
          await page.keyboard.press('Escape');
        }
        await guide.waitFor({ state: 'hidden' });
        const opened = requests.length - before;
        console.log(`Salida de revisión ${viewport.width} ${control} (${input}): href=${Boolean(liveHref)}, solicitudes WhatsApp=${opened}`);
        if (liveHref || opened) problems.push(`${viewport.width}: envío activo al usar ${control} (${input})`);
      }

      await openReview();
      const before = requests.length;
      const [popup] = await Promise.all([page.waitForEvent('popup'), send(guide).press('Enter')]);
      assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
      assert.equal(requests.length, before + 1);
      await popup.close();
      await page.keyboard.press('Escape');
      await guide.waitFor({ state: 'hidden' });

      const states = await hero.evaluate((element) => {
        const dialog = document.querySelector('[data-service-guide]');
        const state = () => {
          const style = getComputedStyle(dialog);
          return { transform: style.transform, opacity: Number(style.opacity),
            backdrop: Number(getComputedStyle(dialog, '::backdrop').opacity) };
        };
        element.click();
        const opening = dialog.getAnimations({ subtree: true });
        for (const animation of opening) {
          animation.pause();
          animation.currentTime = 40;
        }
        const before = state();
        dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
        const closing = dialog.getAnimations({ subtree: true });
        for (const animation of closing) {
          animation.pause();
          animation.currentTime = 0;
        }
        const after = state();
        const duration = closing.find((animation) => animation.effect.target === dialog &&
          !animation.effect.pseudoElement)?.effect.getTiming().duration;
        return { before, after, duration };
      });
      console.log(`Cierre durante apertura ${viewport.width}: ${JSON.stringify(states)}`);
      if (states.before.transform !== states.after.transform ||
        Math.abs(states.before.opacity - states.after.opacity) > .002 ||
        Math.abs(states.before.backdrop - states.after.backdrop) > .002 ||
        states.duration !== 200) problems.push(`${viewport.width}: discontinuidad durante el cierre`);
      await guide.evaluate(async (root, slow) => {
        if (slow) await new Promise((resolve) => setTimeout(resolve, 400));
        for (const animation of root.getAnimations({ subtree: true })) {
          if (slow) animation.playbackRate = .25;
          animation.play();
        }
      }, recording);
      await guide.waitFor({ state: 'hidden' });
      await page.waitForFunction(() => document.activeElement === document.querySelector('a[data-budget-source=hero]'));
    } finally {
      const video = page.video();
      await context.close();
      if (video) await video.saveAs(`${outputDir}/cierre-${viewport.width}.webm`);
    }
  }
  assert.deepEqual(problems, []);
}

export async function verifyBudgetGuide(browser, baseUrl, outputDir) {
  for (const [width, height] of sizes) {
    const viewport = { width, height };
    const context = await browser.newContext({
      viewport, hasTouch: width === 390, reducedMotion: 'reduce', colorScheme: width === 1024 ? 'dark' : 'light',
    });
    let contactRequests = 0;
    await context.route('https://wa.me/**', (route) => {
      contactRequests += 1;
      return route.fulfill({ body: 'WhatsApp simulado' });
    });
    const page = await context.newPage();
    await page.goto(baseUrl);
    const guide = dialogFor(page);
    const device = width === 390 ? 'mobile' : width === 1440 ? 'desktop' : null;
    for (const branch of branches) {
      const expected = await complete(page, guide, branch, outputDir, device);
      assert.equal(await guide.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
      if (width === 390 && branch.id === 'obras') {
        assert.equal(contactRequests, 0);
        const [popup] = await Promise.all([page.waitForEvent('popup'), send(guide).click()]);
        assert.equal(await popup.locator('body').innerText(), 'WhatsApp simulado');
        assert.equal(text(popup.url()), expected);
        await popup.close();
        assert.equal(contactRequests, 1);
      }
      if (width === 1440 && branch.id === 'obras') {
        await editFlow(page, guide);
      } else {
        await button(guide, 'Cerrar solicitud de presupuesto').click();
        await guide.waitFor({ state: 'hidden' });
      }
    }
    if (width === 390 || width === 1440) await contexts(page, guide, baseUrl, width);
    await context.close();
    console.log(`OK presupuesto adaptativo ${width}×${height}`);
  }
  for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    await motionAndVideo(browser, baseUrl, outputDir, viewport);
    console.log(`OK transiciones y cierre ${viewport.width}×${viewport.height}`);
  }

  await verifyBudgetTransitionEdges(browser, baseUrl, outputDir);

  const fallback = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await fallback.newPage();
  for (const path of ['/', '/servicios/reparacion-tableros-electricos-mendoza/', '/zona/chacras-de-coria/', '/404.html']) {
    await page.goto(new URL(path, baseUrl).href);
    const links = await page.locator('a[data-budget-source]:visible').all();
    assert.ok(links.length > 0);
    for (const link of links) {
      const href = await link.getAttribute('href');
      const origin = await link.getAttribute('data-budget-source');
      assert.equal(new URL(href).origin, 'https://wa.me');
      assert.match(text(href), new RegExp(`Origen web: ${origin}$`));
      assert.doesNotMatch(text(href), /__JM_SALUDO__|Recorrido: orientador/);
      assert.equal(await link.getAttribute('aria-haspopup'), null);
    }
    assert.equal(await page.locator('[data-service-guide]').isVisible(), false);
  }
  await fallback.close();
  console.log('OK presupuesto sin JavaScript');
}
