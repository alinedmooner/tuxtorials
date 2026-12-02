/**
 * Shared end-to-end helpers.
 *
 * @packageDocumentation
 */
import { expect, type Page } from '@playwright/test';

/**
 * Creates a fresh account and leaves the browser signed in on the dashboard.
 * Each call presents a different client IP (TEST-NET-3 range), like a real
 * new visitor, so parallel tests do not share the per-IP sign-up limit.
 *
 * @param page - Current page.
 * @param name - Display name.
 * @returns The email of the new account.
 */
export async function signUp(page: Page, name = 'Ada'): Promise<string> {
  const ip = `203.0.113.${10 + Math.floor(Math.random() * 240)}`;
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': ip });
  const email = `e2e-${Date.now()}-${Math.round(Math.random() * 1e6)}@tux.test`;
  await page.goto('/registro');
  await page.getByLabel('Nombre').fill(name);
  await page.getByLabel('Correo').fill(email);
  await page.getByLabel('Contraseña').fill('una-clave-larga');
  await page.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(`Hola, ${name}.`);
  return email;
}

/**
 * Picks an option of a quiz question by clicking its label, as a person would.
 *
 * @param page - Current page.
 * @param question - Part of the question text.
 * @param option - Exact option text.
 */
export async function choose(page: Page, question: RegExp, option: string) {
  await page.getByRole('group', { name: question }).getByText(option, { exact: true }).click();
}
