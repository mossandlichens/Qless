import { Router } from 'express';
import { z } from 'zod';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import * as ctrl from './tokens.controller.js';

const router = Router();
const bookSchema = z.object({ serviceId: z.uuid() });

router.use(authenticate);
router.post('/', authorize('CUSTOMER'), validate(bookSchema), ctrl.book);
router.get('/me', ctrl.listMine);
router.get('/:id', ctrl.getOne);
router.patch('/:id/cancel', ctrl.cancel);

export default router;
