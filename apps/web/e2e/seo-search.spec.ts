/**
 * End-to-end checks of search and the SEO endpoints.
 *
 * @packageDocumentation
 */
import { expect, test } from '@playwright/test';

test.describe('search', () => {
  test('finds a lesson by its content and opens it', async ({ page }) => {
    await page.goto('/');
    // The shortcut works once the page has hydrated; retry until it does.
    await expect(async () => {
      await page.keyboard.press('Control+k');
      await expect(page.getByRole('dialog', { name: 'Buscar lecciones' })).toBeVisible({
        timeout: 500,
      });
    }).toPass();
    await page.getByRole('searchbox', { name: 'Buscar' }).fill('préstamo');
    await page.getByRole('link', { name: 'Préstamos', exact: true }).first().click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Préstamos');
  });
});

test.describe('seo', () => {
  test('the sitemap lists every lesson', async ({ request }) => {
    const body = await (await request.get('/sitemap.xml')).text();

    expect(body).toContain('/cursos/python/fundamentos/introduccion/hola-mundo</loc>');
    expect(body.match(/<url>/g)?.length).toBeGreaterThanOrEqual(2 + 6 + 6 + 20);
  });

  test('robots points at the sitemap and hides the API', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();

    expect(body).toContain('Disallow: /api/');
    expect(body).toMatch(/Sitemap: .*\/sitemap\.xml/);
  });

  test('llms.txt maps the catalogue', async ({ request }) => {
    const response = await request.get('/llms.txt');

    expect(response.headers()['content-type']).toContain('text/markdown');
    expect(await response.text()).toContain('### [Fundamentos de Python]');
  });

  test('course and lesson pages carry structured data', async ({ page }) => {
    await page.goto('/cursos/go/fundamentos');
    const course = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
    );
    expect(course['@type']).toBe('Course');

    await page.goto('/cursos/go/fundamentos/introduccion/hola-go');
    const trail = JSON.parse(
      (await page.locator('script[type="application/ld+json"]').textContent()) ?? '{}',
    );
    expect(trail['@type']).toBe('BreadcrumbList');
    expect(trail.itemListElement).toHaveLength(4);
  });
});
