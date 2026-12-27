import { Router } from 'express';
import { getPublicBoard } from '../queue/queue.service.js';
import { openStream } from '../notifications/notifications.hub.js';

// Unauthenticated endpoints for waiting-room display screens (TV boards).
// They expose ticket codes and rooms only.
const router = Router();

router.get('/display/:organizationId', async (req, res) => res.json(await getPublicBoard(req.params.organizationId)));

router.get('/display/:organizationId/stream', async (req, res) => {
  await getPublicBoard(req.params.organizationId); // 404s for unknown organizations
  openStream(req, res, [`org:${req.params.organizationId}`]);
});

export default router;
