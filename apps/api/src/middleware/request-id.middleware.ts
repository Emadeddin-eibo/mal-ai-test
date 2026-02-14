import { v4 as uuid } from 'uuid';
import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      requestId: string;
    }
  }
}

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  // Accept client-provided ID or generate one
  const requestId = (req.headers['x-request-id'] as string) || uuid();
  req.requestId = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
}
