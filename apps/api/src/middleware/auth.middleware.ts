import { Request, Response, NextFunction } from 'express';
import { sessions } from '../store/in-memory.store';
import { AppError } from '../utils/errors';
import { isExpired } from '../utils/tokens';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  // 1. Extract Bearer token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or invalid authorization header');
  }

  const accessToken = authHeader.slice(7); // Remove "Bearer "

  // 2. Look up session
  const session = sessions.get(accessToken);
  if (!session) {
    throw AppError.unauthorized('Invalid access token');
  }

  // 3. Check expiry — return distinct error code for expired tokens
  if (isExpired(session.expiresAt)) {
    throw AppError.tokenExpired();
  }

  // 4. Attach userId to request for downstream handlers
  req.userId = session.userId;
  next();
}
