import { defineConfig, devices } from '@playwright/test';

// End-to-end tests run against a running Qless (API + frontend) with demo data seeded.
//   Local:      npm run test:e2e                       (uses http://localhost:5173)
//   Production: E2E_BASE_URL=https://… npm run test:smoke
export default defineConfig({
  testDir: './e2e',
  testIgnore: ['**/screenshots.spec.js', '**/demo.spec.js'],
  // Tests share one seeded database, so run them one at a time.
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    colorScheme: 'light',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, grep: /@mobile/ },
  ],
});
