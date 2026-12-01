/**
 * End-to-end checks of the exercise playground with the real in-browser
 * runners (TypeScript workers and self-hosted Pyodide).
 *
 * @packageDocumentation
 */
import { expect, test, type Page } from '@playwright/test';

/**
 * Replaces the editor content by typing, as a learner would.
 *
 * @param page - Current page.
 * @param name - Accessible name of the editor.
 * @param code - New code.
 */
async function typeCode(page: Page, name: string, code: string) {
  const editor = page.getByRole('textbox', { name });
  await editor.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}

test.describe('exercises', () => {
  test.beforeEach(async ({ page }) => {
    // Start each test with no saved code, but keep it across reloads.
    await page.addInitScript(() => {
      if (sessionStorage.getItem('tux-e2e-cleared')) return;
      localStorage.clear();
      sessionStorage.setItem('tux-e2e-cleared', '1');
    });
  });

  test('a TypeScript exercise runs in the browser and passes its tests', async ({ page }) => {
    await page.goto('/cursos/typescript/fundamentos/objetos/interfaces');
    await typeCode(
      page,
      'Código del ejercicio (TypeScript)',
      [
        'interface Leccion { titulo: string; minutos: number }',
        'const total = (ls: Leccion[]): number => ls.reduce((t, l) => t + l.minutos, 0);',
        "console.log(total([{ titulo: 'a', minutos: 6 }, { titulo: 'b', minutos: 8 }]));",
      ].join('\n'),
    );
    await page.getByRole('button', { name: 'Comprobar' }).click();

    await expect(page.getByText('1 de 1 tests superados.')).toBeVisible();
    await expect(page.getByText('Ejercicio completado.')).toBeVisible();
  });

  test('a Python exercise runs on Pyodide and explains a failing test', async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/cursos/python/fundamentos/introduccion/hola-mundo');
    await typeCode(page, 'Código del ejercicio (Python)', 'print("Hola")');
    await page.getByRole('button', { name: 'Comprobar' }).click();

    const results = page.getByRole('list', { name: 'Resultados de los tests' });
    await expect(results).toBeVisible({ timeout: 60_000 });
    await expect(results).toContainText('Hola, mundo');
    await expect(page.getByText('0 de 1 tests superados.')).toBeVisible();

    await typeCode(page, 'Código del ejercicio (Python)', 'print("Hola, mundo")');
    await page.getByRole('button', { name: 'Comprobar' }).click();
    await expect(page.getByText('Ejercicio completado.')).toBeVisible();
  });

  test('an endless TypeScript loop is stopped by the time limit', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/cursos/typescript/fundamentos/primeros-pasos/funciones-tipadas');
    await typeCode(page, 'Código del ejercicio (TypeScript)', 'while (true) {}');
    await page.getByRole('button', { name: 'Ejecutar' }).click();

    await expect(page.getByText(/tardó más de 10 s/)).toBeVisible({ timeout: 20_000 });
  });

  test('the learner code survives a reload', async ({ page }) => {
    await page.goto('/cursos/typescript/fundamentos/objetos/interfaces');
    await typeCode(page, 'Código del ejercicio (TypeScript)', 'console.log("guardado")');
    await page.reload();

    await expect(
      page.getByRole('textbox', { name: 'Código del ejercicio (TypeScript)' }),
    ).toContainText('console.log("guardado")');
  });
});
