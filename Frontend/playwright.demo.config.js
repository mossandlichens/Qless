import { defineConfig, devices } from '@playwright/test';

// Checks the GitHub Pages demo build (backend running in the browser).
//   npm run test:demo   builds dist-demo and serves it at http://localhost:5175/Qless/
export default defineConfig({
  testDir: './e2e',
  testMatch: ['demo.spec.js'],
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5175/Qless/',
    trace: 'retain-on-failure',
    colorScheme: 'light',
    ...devices['Desktop Chrome'],
    viewport: { width: 1366, height: 900 },
  },
  webServer: {
    command: 'npm run build:demo && npx vite preview --mode demo --port 5175 --strictPort',
    url: 'http://localhost:5175/Qless/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
