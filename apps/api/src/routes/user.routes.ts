import { Router, Request, Response, NextFunction } from 'express';
import { UserResponse } from '../types';
import { sessions } from '../store/in-memory.store';
import { users } from '../store/in-memory.store';
import { verifyAccessToken } from '../utils/tokens';
import { unauthorized, tokenExpired } from '../utils/errors';

const router = Router();

// GET /v1/me
router.get('/me', (req: Request, res: Response, next: NextFunction) => {
  try {
    // Extract Bearer token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw unauthorized();
    }

    const token = authHeader.slice(7);

    // Verify JWT
    const payload = verifyAccessToken(token);
    if (!payload) {
      throw tokenExpired();
    }

    // Check session exists (allows revocation)
    const session = sessions.get(token);
    if (!session) {
      throw unauthorized();
    }

    // Get user
    const user = users.get(session.userId);
    if (!user) {
      throw unauthorized();
    }

    // Return user without password
    const userResponse: UserResponse = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    };

    res.json(userResponse);
  } catch (err) {
    next(err);
  }
});

export default router;
