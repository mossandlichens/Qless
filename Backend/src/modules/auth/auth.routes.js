import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate.js';
import { authenticate } from '../../middleware/auth.js';
import { registerSchema, loginSchema, demoLoginSchema, profileSchema, changePasswordSchema } from './auth.schema.js';
import * as ctrl from './auth.controller.js';
import { isProd } from '../../config/env.js';

const router = Router();
// Strict in production; looser locally so repeated end-to-end runs don't lock out the test accounts.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: isProd ? 100 : 1000, standardHeaders: true, legacyHeaders: false });

router.post('/register', authLimiter, validate(registerSchema), ctrl.register);
router.post('/login', authLimiter, validate(loginSchema), ctrl.login);
router.get('/demo', ctrl.demoStatus);
router.post('/demo', authLimiter, validate(demoLoginSchema), ctrl.demoLogin);
router.post('/refresh', ctrl.refresh);
router.post('/logout', ctrl.logout);
router.get('/me', authenticate, ctrl.me);
router.patch('/me', authenticate, validate(profileSchema), ctrl.updateProfile);
router.post('/change-password', authenticate, authLimiter, validate(changePasswordSchema), ctrl.changePassword);

export default router;
