import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize, requireOrganization } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { password, phone } from '../auth/auth.schema.js';
import * as ctrl from './staff.controller.js';

const router = Router();
const staffRole = z.enum(['ADMIN', 'RECEPTIONIST', 'PROVIDER']);

const base = {
  name: z.string().trim().min(2).max(80),
  phone: phone.or(z.literal('')).optional(),
  role: staffRole,
  title: z.string().trim().max(80).optional(),
  room: z.string().trim().max(40).optional(),
  serviceId: z.uuid().nullable().optional(),
};
const createSchema = z.object({ ...base, email: z.email().toLowerCase(), password });
// No password here: each person changes their own from their profile.
const updateSchema = z.object({ ...base, isActive: z.boolean() }).partial();
const listSchema = z.object({ role: staffRole.optional(), q: z.string().trim().max(80).optional() });

router.use(authenticate, authorize('ADMIN'), requireOrganization);
router.get('/', validate(listSchema, 'query'), ctrl.list);
router.post('/', validate(createSchema), ctrl.create);
router.patch('/:id', validate(updateSchema), ctrl.update);

export default router;
