import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { users } from '../store/in-memory.store';
import { AppError } from '../utils/errors';

const router = Router();

// GET /v1/me
router.get('/me', authMiddleware, (req, res) => {
  const user = users.get(req.userId!);
  if (!user) {
    throw AppError.notFound('User');
  }

  const { password, ...userResponse } = user;
  res.json(userResponse);
});

export default router;
