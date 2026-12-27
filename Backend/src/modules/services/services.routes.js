import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize, requireOrganization, STAFF_ROLES } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import * as ctrl from './services.controller.js';

const router = Router();

const serviceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional(),
  prefix: z.string().trim().toUpperCase().regex(/^[A-Z]{1,3}$/, '1–3 letters'),
  avgServiceMinutes: z.coerce.number().int().min(1).max(240),
  isActive: z.boolean().optional(),
});

router.use(authenticate, authorize(...STAFF_ROLES), requireOrganization);
router.get('/', ctrl.list);
router.post('/', authorize('ADMIN'), validate(serviceSchema), ctrl.create);
router.patch('/:id', authorize('ADMIN'), validate(serviceSchema.partial()), ctrl.update);

export default router;
