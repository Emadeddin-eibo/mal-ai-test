import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { verificationStatuses } from '../store/in-memory.store';

const router = Router();

// GET /v1/verification/status
router.get('/status', authMiddleware, (req, res) => {
  const status = verificationStatuses.get(req.userId!);

  if (!status) {
    res.json({
      status: 'NOT_STARTED',
      updatedAt: new Date().toISOString(),
      details: { reasons: [] },
    });
    return;
  }

  res.json(status);
});

export default router;
