import pino from 'pino';

export const logger = pino({
  level: process.env.NODE_ENV === 'test' ? 'silent' : (process.env.LOG_LEVEL || 'info'),
  transport:
    process.env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
  // Redact sensitive fields — never log tokens or passwords
  redact: {
    paths: [
      'req.headers.authorization',
      'body.password',
      'body.refreshToken',
      'session.accessToken',
      'session.refreshToken',
    ],
    censor: '[REDACTED]',
  },
});
