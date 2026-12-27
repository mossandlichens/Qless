import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import * as ctrl from './notifications.controller.js';

const router = Router();

router.use(authenticate);
router.get('/', ctrl.list);
router.get('/stream', ctrl.stream);
router.patch('/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);

export default router;
