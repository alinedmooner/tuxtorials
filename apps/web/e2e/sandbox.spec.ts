/**
 * End-to-end checks of server execution in the Docker sandbox (needs Docker,
 * Postgres and SANDBOX_ENABLED=true).
 *
 * @packageDocumentation
 */
import { expect, test, type Page } from '@playwright/test';

import { signUp } from './helpers';

/** The Go exercise used by the checks. */
const LESSON = '/cursos/go/fundamentos/introduccion/slices';

/**
 * Replaces the editor content.
 *
 * @param page - Current page.
 * @param code - New code.
 */
async function typeCode(page: Page, code: string) {
  await page.getByRole('textbox', { name: 'Código del ejercicio (Go)' }).click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.press('Delete');
  await page.keyboard.insertText(code);
}

test.describe('sandbox', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.clear());
  });

  test('anonymous visitors are asked to sign in before running server code', async ({ page }) => {
    await page.goto(LESSON);
    await page.getByRole('button', { name: 'Ejecutar' }).click();

    await expect(page.getByText('Inicia sesión para ejecutar este ejercicio.')).toBeVisible();
  });

  test('a learner runs and passes a Go exercise in the sandbox', async ({ page }) => {
    test.setTimeout(120_000);
    await signUp(page, 'Rob');

    await page.goto(LESSON);
    await typeCode(
      page,
      [
        'package main',
        '',
        'import "fmt"',
        '',
        'func pares(numeros []int) []int {',
        '\tvar r []int',
        '\tfor _, n := range numeros {',
        '\t\tif n%2 == 0 {',
        '\t\t\tr = append(r, n)',
        '\t\t}',
        '\t}',
        '\treturn r',
        '}',
        '',
        'func main() {',
        '\tfmt.Println(pares([]int{1, 2, 3, 4, 5, 6}))',
        '}',
      ].join('\n'),
    );
    await page.getByRole('button', { name: 'Comprobar' }).click();

    await expect(page.getByText('2 de 2 tests superados.')).toBeVisible({ timeout: 90_000 });
    await expect(page.getByText('Lección completada')).toBeVisible();
  });
});
