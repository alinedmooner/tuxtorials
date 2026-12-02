/**
 * End-to-end checks of server-graded quizzes and hidden tests.
 *
 * @packageDocumentation
 */
import { expect, test } from '@playwright/test';

import { choose, signUp } from './helpers';

test.describe('server grading', () => {
  test('the quiz answers never reach the browser', async ({ page }) => {
    const response = await page.goto('/cursos/python/fundamentos/introduccion/repaso');
    const html = (await response?.text()) ?? '';

    expect(html).toContain('¿Qué tipo tiene el valor True?');
    expect(html).not.toContain('La sangría forma parte de la sintaxis.');
  });

  test('a learner passes the quiz and the lesson completes', async ({ page }) => {
    await signUp(page);
    await page.goto('/cursos/python/fundamentos/introduccion/repaso');
    await choose(page, /print/, '22');
    await choose(page, /True/, 'bool');
    await choose(page, /bloques/, 'Con llaves');
    await page.getByRole('button', { name: 'Comprobar respuestas' }).click();

    await expect(page.getByText('2 de 3 correctas · 67 %. Cuestionario aprobado.')).toBeVisible();
    await expect(page.getByText('La sangría forma parte de la sintaxis.')).toBeVisible();
    await expect(page.getByText('Lección completada')).toBeVisible();
  });

  test('hidden tests catch extra output in a sandbox exercise', async ({ page }) => {
    test.setTimeout(120_000);
    await signUp(page);
    await page.goto('/cursos/go/fundamentos/introduccion/slices');
    const editor = page.getByRole('textbox', { name: 'Código del ejercicio (Go)' });
    await editor.click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.press('Delete');
    await page.keyboard.insertText(
      'package main\n\nimport "fmt"\n\nfunc main() {\n\tfmt.Println("pares: [2 4 6]")\n}',
    );
    await page.getByRole('button', { name: 'Comprobar' }).click();

    await expect(page.getByText('1 de 2 tests superados.')).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText('Lección completada')).toBeHidden();
  });
});
