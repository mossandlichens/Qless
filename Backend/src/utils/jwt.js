import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Only the user id travels in the token; role and organization are loaded
// fresh on every request so admin changes take effect immediately.
export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN });

export const verifyAccessToken = (token) => jwt.verify(token, env.JWT_ACCESS_SECRET);

// Refresh tokens are opaque random strings; only their hash is stored.
export const generateRefreshToken = () => crypto.randomBytes(48).toString('hex');

export const hashToken = (token) =>
  crypto.createHmac('sha256', env.JWT_REFRESH_SECRET).update(token).digest('hex');
