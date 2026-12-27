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
app.use(helmet());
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

app.use(notFound);
app.use(errorHandler);
