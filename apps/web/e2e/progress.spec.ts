/**
 * End-to-end checks of enrolment, lesson completion and the dashboard
 * (needs Postgres with the content index synced).
 *
 * @packageDocumentation
 */
import { expect, test } from '@playwright/test';

import { signUp } from './helpers';

test.describe('progress', () => {
  test('the dashboard asks anonymous visitors to sign in first', async ({ page }) => {
    await page.goto('/panel');

    await expect(page).toHaveURL(/\/entrar\?siguiente=%2Fpanel/);
  });

  test('a learner enrols, completes lessons and sees progress on the dashboard', async ({
    page,
  }) => {
    await signUp(page);
    await expect(page.getByText('Todavía no te has inscrito en ningún curso.')).toBeVisible();

    await page.goto('/cursos/typescript/fundamentos');
    await page.getByRole('button', { name: 'Inscribirme' }).click();
    await expect(page.getByText('0 de 4 lecciones completadas.')).toBeVisible();

    await page.goto('/cursos/typescript/fundamentos/primeros-pasos/que-es-typescript');
    await page.getByRole('button', { name: 'Marcar como completada' }).click();
    await expect(page.getByText('Lección completada')).toBeVisible();

    await page.goto('/cursos/typescript/fundamentos/objetos/interfaces');
    const editor = page.getByRole('textbox', { name: 'Código del ejercicio (TypeScript)' });
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Delete');
    await page.keyboard.insertText('console.log(14)');
    await page.getByRole('button', { name: 'Comprobar' }).click();
    await expect(page.getByText('Lección completada')).toBeVisible();

    await page.goto('/panel');
    await expect(
      page.getByRole('progressbar', { name: 'Progreso en Fundamentos de TypeScript' }),
    ).toHaveAttribute('aria-valuenow', '50');
    await expect(page.getByRole('link', { name: 'Continuar: Tipos básicos' })).toBeVisible();
  });
});
