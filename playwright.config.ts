import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests for the store. Read-only: they never submit checkout,
 * registration, reviews or admin forms, because the app talks to the live
 * Supabase database.
 *
 * Runs against a production build on port 3001:
 *   npm run build && npx playwright test
 * Point at another site with BASE_URL, e.g. BASE_URL=https://spiritoffitness.shop
 */
const PORT = 3001;
const baseURL = process.env.BASE_URL ?? `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : 4,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    locale: 'ar-SA',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx next start -p ${PORT}`,
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      },
});
