/**
 * End-to-end checks of registration, sign-in and sign-out (needs Postgres).
 *
 * @packageDocumentation
 */
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * A unique email per run, so the suite can run repeatedly.
 *
 * @param prefix - Distinguishes tests.
 * @returns The address.
 */
const uniqueEmail = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e6)}@tux.test`;

test.describe('auth', () => {
  test('a visitor creates an account, signs out and signs back in', async ({ page }) => {
    const email = uniqueEmail('alta');
    await page.goto('/registro');
    await page.getByLabel('Nombre').fill('Ada Lovelace');
    await page.getByLabel('Correo').fill(email);
    await page.getByLabel('Contraseña').fill('una-clave-larga');
    await page.getByRole('button', { name: 'Crear cuenta' }).click();

    await expect(page.getByRole('banner').getByRole('link', { name: 'Mi panel' })).toBeVisible();
    await page.getByRole('banner').getByRole('button', { name: 'Salir' }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Entrar' })).toBeVisible();

    await page.goto('/entrar');
    await page.getByLabel('Correo').fill(email);
    await page.getByLabel('Contraseña').fill('una-clave-larga');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByRole('banner').getByRole('link', { name: 'Mi panel' })).toBeVisible();
  });

  test('a wrong password gets a neutral message', async ({ page }) => {
    await page.goto('/entrar');
    await page.getByLabel('Correo').fill(uniqueEmail('nadie'));
    await page.getByLabel('Contraseña').fill('una-clave-larga');
    await page.getByRole('button', { name: 'Entrar' }).click();

    await expect(page.getByRole('main').getByRole('alert')).toHaveText(
      'Correo o contraseña incorrectos.',
    );
  });

  for (const path of ['/entrar', '/registro']) {
    test(`${path} has no detectable accessibility violations`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }
});
