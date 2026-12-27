import { Router } from 'express';
import { authenticate, authorize, requireOrganization } from '../../middleware/auth.js';
import * as analytics from './analytics.service.js';

const router = Router();

router.get('/overview', authenticate, authorize('ADMIN', 'RECEPTIONIST'), requireOrganization, async (req, res) =>
  res.json(await analytics.overview(req.user.organizationId)),
);

export default router;
