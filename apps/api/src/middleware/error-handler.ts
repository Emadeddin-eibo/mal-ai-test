import { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  // Log all errors with request context
  logger.error({
    requestId: req.requestId,
    error: {
      name: err.name,
      message: err.message,
      code: err instanceof AppError ? err.code : 'INTERNAL_ERROR',
    },
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.fieldErrors && { details: { fieldErrors: err.fieldErrors } }),
      },
    });
    return;
  }

  // Unknown error — don't leak internals
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
};
