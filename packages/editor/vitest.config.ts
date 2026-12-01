/**
 * Vitest configuration for `@tuxtorials/editor`.
 *
 * Component tests run in jsdom with the jest-dom matchers; stylesheet tests
 * declare the node environment themselves.
 *
 * @packageDocumentation
 */
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
