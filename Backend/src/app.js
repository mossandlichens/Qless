import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { env, isProd } from './config/env.js';
import { notFound, errorHandler } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import organizationsRoutes from './modules/organizations/organizations.routes.js';
import servicesRoutes from './modules/services/services.routes.js';
import staffRoutes from './modules/staff/staff.routes.js';
import tokensRoutes from './modules/tokens/tokens.routes.js';
import queueRoutes from './modules/queue/queue.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import publicRoutes from './modules/public/public.routes.js';

export const app = express();

app.set('trust proxy', 1);
// Defaults, minus upgrade-insecure-requests so plain-HTTP trials still load assets.
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
if (!isProd) app.use(morgan('dev', { skip: (req) => req.path.endsWith('/stream') }));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/organizations', organizationsRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/tokens', tokensRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/public', publicRoutes);

// Single-container mode: the API also serves the built frontend (STATIC_DIR),
// so one Docker image is the whole app. Unknown non-API paths get index.html.
if (env.STATIC_DIR) {
  app.use(
    express.static(env.STATIC_DIR, {
      index: false,
      setHeaders: (res, file) => {
        if (file.includes(`${path.sep}assets${path.sep}`)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      },
    }),
  );
  app.get(/^\/(?!api\/).*/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(env.STATIC_DIR, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);
