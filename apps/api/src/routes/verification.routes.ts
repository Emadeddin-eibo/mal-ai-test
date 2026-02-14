import { Router, Request, Response, NextFunction } from 'express';
import { sessions, users, verificationStatuses } from '../store/in-memory.store';
import { verifyAccessToken } from '../utils/tokens';
import { unauthorized, tokenExpired } from '../utils/errors';

const router = Router();

// GET /v1/verification/status
router.get('/status', (req: Request, res: Response, next: NextFunction) => {
  try {
    // Auth check
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw unauthorized();
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);
    if (!payload) {
      throw tokenExpired();
    }

    const session = sessions.get(token);
    if (!session) {
      throw unauthorized();
    }

    const user = users.get(session.userId);
    if (!user) {
      throw unauthorized();
    }

    // Look up verification status
    const status = verificationStatuses.get(session.userId);

    if (!status) {
      // Not started yet
      res.json({
        status: 'NOT_STARTED',
        updatedAt: new Date().toISOString(),
        details: { reasons: [] },
      });
      return;
    }

    res.json(status);
  } catch (err) {
    next(err);
  }
});

export default router;
