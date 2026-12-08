import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { verifyBudgetGuide } from './budget_guide_qa.mjs';

const baseUrl = process.env.BASE_URL ?? 'http://localhost:8080';
const outputDir = process.env.OUTPUT_DIR ?? '/output';

const captures = [
  { name: 'home-mobile-390.png', path: '/', viewport: { width: 390, height: 844 } },
  { name: 'home-tablet-768.png', path: '/', viewport: { width: 768, height: 1024 } },
  { name: 'home-desktop-1440.png', path: '/', viewport: { width: 1440, height: 1000 } },
  {
    name: 'service-desktop-1440.png',
    path: '/servicios/electricidad-para-obras-y-refacciones-mendoza/',
    viewport: { width: 1440, height: 1000 },
  },
];

const browser = await chromium.launch({ headless: true });

try {
  for (const capture of captures) {
    const context = await browser.newContext({
      viewport: capture.viewport,
      colorScheme: 'light',
      reducedMotion: 'reduce',
      locale: 'es-AR',
    });
    const page = await context.newPage();

    await page.goto(new URL(capture.path, baseUrl).toString(), {
      waitUntil: 'networkidle',
      timeout: 30_000,
    });

    if (capture.path === '/') {
      assert.equal(await page.getByText('5 años de experiencia', { exact: true }).count(), 1);
      const trust = page.locator('#credenciales');
      assert.equal(await trust.getByText('Presupuesto previo', { exact: true }).count(), 1);
      assert.equal(await trust.getByRole('link', { name: 'Trabajos reales', exact: true }).getAttribute('href'), '#trabajos');
      assert.equal(await page.getByText('Instalaciones eléctricas para obras nuevas, ampliaciones y reformas.', { exact: true }).count(), 1);
      assert.equal(await page.locator('[data-service-guide]').isVisible(), false);
      const faqSchema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())
        ['@graph'].find((node) => node['@type'] === 'FAQPage');
      const visibleQuestions = await page.locator('#faq summary').allTextContents();
      assert.deepEqual(visibleQuestions.map((question) => question.trim()), faqSchema.mainEntity.map((item) => item.name));
      const primaryCta = page.locator('.hero-with-header-offset').getByRole('link', { name: 'Pedir presupuesto', exact: true });
      const ctaBox = await primaryCta.boundingBox();
      assert.ok(ctaBox && ctaBox.y >= 0 && ctaBox.y + ctaBox.height <= capture.viewport.height,
        'La solicitud por WhatsApp debe quedar visible en la primera pantalla');
      const message = new URL(await primaryCta.getAttribute('href')).searchParams.get('text');
      assert.match(message ?? '', /Origen web: hero$/);

      if (capture.viewport.width >= 1280) {
        const header = page.locator('[data-site-header]');
        const brand = await header.locator('a[href="/"]').boundingBox();
        const nav = await header.getByRole('navigation').boundingBox();
        assert.ok(brand && nav && brand.x + brand.width <= nav.x, 'La marca y la navegación no deben superponerse');
      }

      if (capture.viewport.width >= 768 && capture.viewport.width < 1024) {
        const menuButton = page.getByRole('button', { name: 'Abrir menú' });
        await menuButton.focus();
        await page.keyboard.press('Enter');
        const dialog = page.getByRole('dialog', { name: 'Menú de navegación' });
        await dialog.getByRole('button', { name: 'Cerrar menú' }).waitFor({ state: 'visible' });
        await page.keyboard.press('Escape');
        await dialog.waitFor({ state: 'hidden' });
        assert.ok(await menuButton.evaluate((button) => document.activeElement === button),
          'El foco debe regresar al disparador del menú');
      }
    }

    await page.evaluate(async () => {
      document.querySelectorAll('.animate-on-scroll').forEach((element) => {
        element.classList.add('is-visible');
      });

      const maxScroll = document.documentElement.scrollHeight;
      for (let position = 0; position < maxScroll; position += 600) {
        window.scrollTo(0, position);
        await new Promise((resolve) => window.setTimeout(resolve, 70));
      }
      window.scrollTo(0, 0);

      const visibleImages = Array.from(document.images).filter((image) => {
        const style = window.getComputedStyle(image);
        return image.offsetParent !== null && style.visibility !== 'hidden' && style.display !== 'none';
      });

      const imageSettled = Promise.all(
        visibleImages.map((image) => {
          if (image.complete) return Promise.resolve();
          return new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
          });
        }),
      );

      await Promise.race([
        imageSettled,
        new Promise((resolve) => window.setTimeout(resolve, 4_000)),
      ]);
    });

    await page.waitForTimeout(400);
    await page.screenshot({ path: `${outputDir}/${capture.name}`, fullPage: true });

    await context.close();
  }
  await verifyBudgetGuide(browser, baseUrl, outputDir);
} finally {
  await browser.close();
}
