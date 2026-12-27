import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize, requireOrganization, STAFF_ROLES } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { phone } from '../auth/auth.schema.js';
import * as ctrl from './queue.controller.js';

const router = Router();
const frontDesk = authorize('ADMIN', 'RECEPTIONIST');

const walkInSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  customerPhone: phone.or(z.literal('')).optional(),
  priority: z.boolean().default(false),
});
const statusSchema = z.object({
  status: z.enum(['SERVING', 'COMPLETED', 'NO_SHOW', 'CANCELLED']),
  notes: z.string().trim().max(1000).optional(),
});
const transferSchema = z.object({ serviceId: z.uuid(), notes: z.string().trim().max(1000).optional() });
const listSchema = z.object({
  serviceId: z.uuid().optional(),
  status: z.enum(['WAITING', 'CALLED', 'SERVING', 'COMPLETED', 'CANCELLED', 'NO_SHOW', 'TRANSFERRED']).optional(),
  q: z.string().trim().max(80).optional(),
});

router.use(authenticate, authorize(...STAFF_ROLES), requireOrganization);

router.get('/overview', ctrl.overview);
router.get('/tokens', validate(listSchema, 'query'), ctrl.tokens);
router.get('/:serviceId/manage', ctrl.manage);
router.post('/:serviceId/walk-in', frontDesk, validate(walkInSchema), ctrl.walkIn);
router.post('/:serviceId/call-next', ctrl.callNext);
router.post('/tokens/:tokenId/call', ctrl.callSpecific);
router.post('/tokens/:tokenId/recall', ctrl.recall);
router.patch('/tokens/:tokenId/status', validate(statusSchema), ctrl.updateStatus);
router.post('/tokens/:tokenId/transfer', validate(transferSchema), ctrl.transfer);
router.patch('/tokens/:tokenId/priority', frontDesk, validate(z.object({ priority: z.boolean() })), ctrl.setPriority);
router.patch('/tokens/:tokenId/notes', validate(z.object({ notes: z.string().trim().max(1000) })), ctrl.saveNotes);

export default router;
