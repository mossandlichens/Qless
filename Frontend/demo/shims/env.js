// Replaces Backend/src/config/env.js for the in-browser demo.
export const env = {
  NODE_ENV: 'development',
  JWT_ACCESS_SECRET: 'demo-access-secret',
  JWT_REFRESH_SECRET: 'demo-refresh-secret',
  JWT_ACCESS_EXPIRES_IN: '15m',
  REFRESH_TOKEN_DAYS: 7,
  SIMULATE: true,
  SIMULATE_INTERVAL_MS: 4000,
};
export const isProd = false;
export const demoLoginEnabled = true;
