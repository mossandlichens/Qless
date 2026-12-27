import { defineConfig } from '@playwright/test';

// Separate config so README screenshots never run as part of the test suite.
export default defineConfig({
  testDir: './e2e',
  testMatch: 'screenshots.spec.js',
  workers: 1,
  timeout: 120_000,
  reporter: [['list']],
  use: { baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:5173', colorScheme: 'light' },
});
