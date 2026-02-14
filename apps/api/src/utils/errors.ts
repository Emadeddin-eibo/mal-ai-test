import { ErrorCode, FieldErrors } from '../types';

export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly statusCode: number,
    public readonly fieldErrors?: FieldErrors
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function invalidCredentials(): AppError {
  return new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
}

export function unauthorized(): AppError {
  return new AppError('UNAUTHORIZED', 'Authentication required', 401);
}

export function tokenExpired(): AppError {
  return new AppError('TOKEN_EXPIRED', 'Access token has expired', 401);
}

export function invalidRefreshToken(): AppError {
  return new AppError('INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
}

export function validationError(fieldErrors: FieldErrors): AppError {
  return new AppError('VALIDATION_ERROR', 'Validation failed', 400, fieldErrors);
}

export function notFound(resource: string): AppError {
  return new AppError('NOT_FOUND', `${resource} not found`, 404);
}

export function internalError(): AppError {
  return new AppError('INTERNAL_ERROR', 'An unexpected error occurred', 500);
}
