/**
 * End-to-end checks of the catalogue, course and lesson pages.
 *
 * @packageDocumentation
 */
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/** A lesson with code, a table of contents and both neighbours. */
const LESSON = '/cursos/python/fundamentos/introduccion/condicionales';

test.describe('courses', () => {
  test('the catalogue lists one course per track', async ({ page }) => {
    await page.goto('/cursos');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cursos');
    await expect(page.getByRole('main').getByRole('listitem')).toHaveCount(6);
  });

  test('a learner goes from the catalogue to the first lesson', async ({ page }) => {
    await page.goto('/cursos');
    await page.getByRole('link', { name: /Fundamentos de Rust/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fundamentos de Rust');

    await page.getByRole('link', { name: 'Empezar el curso' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Hola, Rust');
    await expect(page.getByRole('navigation', { name: 'Ruta' })).toContainText(
      'Fundamentos de Rust',
    );
  });

  test('a lesson shows highlighted code and links its neighbours', async ({ page }) => {
    await page.goto(LESSON);

    await expect(page.locator('pre.shiki').first()).toBeVisible();
    await expect(page.getByRole('link', { name: /Anterior.*Variables y tipos/ })).toBeVisible();
    await page.getByRole('link', { name: /Siguiente.*Repaso de la introducción/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Repaso de la introducción');
  });

  test('a lesson code block can be copied', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are Chromium-only');
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(LESSON);
    await page.getByRole('button', { name: 'Copiar código' }).first().click();

    await expect(page.getByRole('status').filter({ hasText: 'Copiado' })).toBeVisible();
  });

  for (const path of ['/cursos', '/cursos/go/fundamentos', LESSON]) {
    for (const colorScheme of ['light', 'dark'] as const) {
      test(`${path} has no detectable accessibility violations (${colorScheme})`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
          .analyze();

        expect(results.violations).toEqual([]);
      });
    }
  }

  test('an unknown lesson is a 404', async ({ request }) => {
    const response = await request.get('/cursos/python/fundamentos/introduccion/no-existe');

    expect(response.status()).toBe(404);
  });
});
