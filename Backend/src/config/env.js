import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  JWT_ACCESS_SECRET: z.string().min(16),
  JWT_REFRESH_SECRET: z.string().min(16),
  JWT_ACCESS_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_DAYS: z.coerce.number().default(7),
  // Refresh cookie is Secure (HTTPS-only) in production by default; set false only for plain-HTTP trials.
  COOKIE_SECURE: z.stringbool().optional(),
  // Folder with the built frontend; set in the single-container image.
  STATIC_DIR: z.string().optional(),
  // One-click "Try the demo" sign-in. On by default locally, off in production unless set to true.
  DEMO_LOGIN: z.stringbool().optional(),
  SIMULATE: z.stringbool().default(false),
  SIMULATE_INTERVAL_MS: z.coerce.number().min(1000).default(4000),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment variables:', z.treeifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
export const demoLoginEnabled = env.DEMO_LOGIN ?? !isProd;
