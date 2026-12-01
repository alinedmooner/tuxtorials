/**
 * Playwright configuration: end-to-end specs against the production build.
 *
 * @packageDocumentation
 */
import { defineConfig, devices } from '@playwright/test';

/** Port of the server under test, away from the dev server's 3000. */
const PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env['CI']),
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  // Each project gets its own client IP so the auth rate limiter (per IP)
  // treats them as different visitors, as real ones would be.
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        extraHTTPHeaders: { 'x-forwarded-for': '203.0.113.1' },
      },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], extraHTTPHeaders: { 'x-forwarded-for': '203.0.113.2' } },
    },
  ],
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env['CI'],
    // Better Auth checks the request origin against its base URL.
    env: { BETTER_AUTH_URL: `http://localhost:${PORT}` },
    timeout: 120_000,
  },
});
