/**
 * Vitest configuration for the web app: unit tests of components and
 * libraries in jsdom. End-to-end specs live in `e2e/` and run with Playwright.
 *
 * @packageDocumentation
 */
import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Next's tsconfig keeps JSX as-is ("preserve") for its own compiler; tests
  // need it transformed.
  oxc: { jsx: { runtime: 'automatic' } },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', '.next/**', 'e2e/**'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
