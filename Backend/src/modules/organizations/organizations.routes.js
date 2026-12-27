import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize, requireOrganization, STAFF_ROLES } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { phone } from '../auth/auth.schema.js';
import * as ctrl from './organizations.controller.js';

const router = Router();
const industry = z.enum(['HEALTHCARE', 'SALON', 'SERVICE_CENTER', 'BANK', 'GOVERNMENT', 'OTHER']);

const listSchema = z.object({ industry: industry.optional(), q: z.string().trim().max(80).optional() });
const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  industry: industry.optional(),
  address: z.string().trim().max(200).optional(),
  phone: phone.or(z.literal('')).optional(),
  email: z.email().or(z.literal('')).optional(),
});

router.get('/', validate(listSchema, 'query'), ctrl.listPublic);
router.get('/mine', authenticate, authorize(...STAFF_ROLES), requireOrganization, ctrl.getMine);
router.patch('/mine', authenticate, authorize('ADMIN'), requireOrganization, validate(updateSchema), ctrl.updateMine);

export default router;
