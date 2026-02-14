import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export function loggerMiddleware(req: Request, res: Response, next: NextFunction) {
  const start = Date.now();

  // Log incoming request (no body — may contain PII)
  logger.info({
    type: 'request',
    requestId: req.requestId,
    method: req.method,
    url: req.url,
  });

  // Log response on finish
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      type: 'response',
      requestId: req.requestId,
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
}
