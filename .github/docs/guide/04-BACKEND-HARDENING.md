# Guide 4: Backend Production Hardening

> **Milestone**: M2 — Production-Ready Essentials  
> **Estimated Time**: ~8 min  
> **Commit Message**: `feat: backend hardening — auth middleware, validation, logging, correlation IDs`  
> **Depends On**: Guide 1 (API endpoints exist)

---

## Goals

- Extract **auth middleware** (eliminates duplicated auth checks — resolves TD-002)
- Implement **centralized request validation** for submit with clear `fieldErrors` (resolves TD-003)
- Add **consistent error mapping** (400/401/500 with stable codes)
- Add **structured logging** with request IDs / correlation IDs (resolves TD-004)
- Ensure **no tokens or PII** in logs
- Write **API tests** for submit validation error shape + auth middleware
- Leave all existing endpoints working with improved quality

---

## Pre-requisites

- Guide 1: All 5 endpoints working
- In-memory store with seeded user

---

## Decision Points (ASK BEFORE CODING)

> These must be answered before implementation begins.

1. **Validation library**: Use a schema library like `zod` or `joi` for structured validation, or hand-rolled validation functions? Recommend: **Zod** — lightweight, TypeScript-native, great error mapping.
2. **Logging library**: Use `pino` (fast, JSON structured), `winston`, or simple `console.log` with a wrapper? Recommend: **pino** — minimal setup, JSON output, production-standard.
3. **Correlation ID header**: Use `X-Request-ID` (client-provided) or always generate server-side? Recommend: Accept `X-Request-ID` if provided, otherwise auto-generate with `uuid`.
4. **Token expiry check strictness**: Should auth middleware return `TOKEN_EXPIRED` (distinct from `UNAUTHORIZED`) so the mobile app knows to attempt refresh? Recommend: **Yes**, use `TOKEN_EXPIRED` for expired tokens, `UNAUTHORIZED` for missing/invalid tokens.

---

## Architecture Overview

```
apps/api/src/
├── middleware/
│   ├── auth.middleware.ts        # NEW: Bearer token extraction + validation
│   ├── error-handler.ts          # ENHANCED: better error mapping
│   ├── request-id.middleware.ts  # NEW: correlation ID injection
│   └── logger.middleware.ts      # NEW: request/response logging
├── validation/
│   └── onboarding.schema.ts     # NEW: Zod schema for submit
├── utils/
│   ├── errors.ts                 # ENHANCED: more error factories
│   ├── logger.ts                 # NEW: pino logger instance
│   ├── tokens.ts                 # unchanged
│   └── ids.ts                    # unchanged
├── routes/
│   ├── auth.routes.ts            # unchanged
│   ├── user.routes.ts            # REFACTORED: uses auth middleware
│   ├── onboarding.routes.ts      # REFACTORED: uses auth middleware + validation
│   └── verification.routes.ts    # REFACTORED: uses auth middleware
├── store/
│   └── in-memory.store.ts        # unchanged
├── types/
│   └── index.ts                  # ENHANCED: add Request augmentation
├── app.ts                        # ENHANCED: wire new middleware
└── index.ts                      # unchanged
```

---

## Step-by-Step Implementation

### Step 1: Install New Dependencies

```bash
cd apps/api
npm install zod pino pino-pretty
npm install --save-dev @types/pino
```

### Step 2: Logger Utility

**`apps/api/src/utils/logger.ts`:**

```typescript
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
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
```

### Step 3: Request ID Middleware

**`apps/api/src/middleware/request-id.middleware.ts`:**

```typescript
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
```

### Step 4: Logger Middleware

**`apps/api/src/middleware/logger.middleware.ts`:**

```typescript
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
```

### Step 5: Auth Middleware

**`apps/api/src/middleware/auth.middleware.ts`:**

Extract the duplicated auth check from route handlers into reusable middleware.

```typescript
import { Request, Response, NextFunction } from 'express';
import { store } from '../store/in-memory.store';
import { AppError } from '../utils/errors';
import { isExpired } from '../utils/tokens';

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // 1. Extract Bearer token
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or invalid authorization header');
  }

  const accessToken = authHeader.slice(7); // Remove "Bearer "

  // 2. Look up session
  const session = store.sessions.get(accessToken);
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
```

**Benefits over inline auth:**
- Single source of truth for auth logic
- Consistent error codes (`UNAUTHORIZED` vs `TOKEN_EXPIRED`)
- Route handlers focus purely on business logic
- Easy to test in isolation

### Step 6: Zod Validation Schema for Submit

**`apps/api/src/validation/onboarding.schema.ts`:**

```typescript
import { z } from 'zod';

export const onboardingDraftSchema = z.object({
  draft: z.object({
    profile: z.object({
      fullName: z.string().min(1, 'Full name is required').max(100),
      dateOfBirth: z
        .string()
        .min(1, 'Date of birth is required')
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD format'),
      nationality: z
        .string()
        .min(1, 'Nationality is required')
        .max(2, 'Use 2-letter country code'),
    }),
    document: z.object({
      documentType: z.enum(['PASSPORT', 'NATIONAL_ID', 'DRIVERS_LICENSE'], {
        errorMap: () => ({ message: 'Invalid document type' }),
      }),
      documentNumber: z.string().min(1, 'Document number is required').max(20),
    }),
    address: z.object({
      addressLine1: z.string().min(1, 'Address is required').max(200),
      city: z.string().min(1, 'City is required').max(100),
      country: z.string().min(1, 'Country is required').max(2, 'Use 2-letter country code'),
    }),
    consents: z.object({
      termsAccepted: z.literal(true, {
        errorMap: () => ({ message: 'Terms must be accepted' }),
      }),
    }),
  }),
});

/**
 * Convert Zod errors to our stable fieldErrors format.
 * e.g., { "profile.fullName": "Full name is required" }
 */
export function zodToFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    // Path like ["draft", "profile", "fullName"] → "profile.fullName"
    const path = issue.path.slice(1).join('.'); // skip "draft" prefix
    fieldErrors[path] = issue.message;
  }
  return fieldErrors;
}
```

### Step 7: Refactor Route Handlers

#### 7a. User Routes — Use Auth Middleware

**`apps/api/src/routes/user.routes.ts`:**

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { store } from '../store/in-memory.store';

const router = Router();

// GET /v1/me
router.get('/me', authMiddleware, (req, res) => {
  const user = store.users.get(req.userId!);
  if (!user) {
    throw AppError.notFound('User');
  }

  const { password, ...userResponse } = user;
  res.json(userResponse);
});

export default router;
```

#### 7b. Onboarding Routes — Use Auth Middleware + Zod Validation

**`apps/api/src/routes/onboarding.routes.ts`:**

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { onboardingDraftSchema, zodToFieldErrors } from '../validation/onboarding.schema';
import { store } from '../store/in-memory.store';
import { generateSubmissionId } from '../utils/ids';
import { AppError } from '../utils/errors';

const router = Router();

// POST /v1/onboarding/submit
router.post('/submit', authMiddleware, (req, res) => {
  // Validate with Zod
  const result = onboardingDraftSchema.safeParse(req.body);

  if (!result.success) {
    const fieldErrors = zodToFieldErrors(result.error);
    throw AppError.validationError(fieldErrors);
  }

  // Business logic
  const submissionId = generateSubmissionId();
  store.verificationStatuses.set(req.userId!, {
    status: 'IN_PROGRESS',
    updatedAt: new Date().toISOString(),
    details: { reasons: [] },
  });

  res.json({ submissionId, status: 'RECEIVED' });
});

export default router;
```

#### 7c. Verification Routes — Use Auth Middleware

**`apps/api/src/routes/verification.routes.ts`:**

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { store } from '../store/in-memory.store';

const router = Router();

// GET /v1/verification/status
router.get('/status', authMiddleware, (req, res) => {
  const status = store.verificationStatuses.get(req.userId!);

  if (!status) {
    return res.json({
      status: 'NOT_STARTED',
      updatedAt: new Date().toISOString(),
      details: { reasons: [] },
    });
  }

  res.json(status);
});

export default router;
```

### Step 8: Enhanced Error Handler

**`apps/api/src/middleware/error-handler.ts`:**

```typescript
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
    return res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.fieldErrors && { details: { fieldErrors: err.fieldErrors } }),
      },
    });
  }

  // Unknown error — don't leak internals
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    },
  });
};
```

### Step 9: Enhanced Error Factories

**`apps/api/src/utils/errors.ts`:**

Add static factory methods to AppError:

```typescript
export class AppError extends Error {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    public readonly statusCode: number,
    public readonly fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = 'AppError';
  }

  static invalidCredentials(): AppError {
    return new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  static unauthorized(message = 'Unauthorized'): AppError {
    return new AppError('UNAUTHORIZED', message, 401);
  }

  static tokenExpired(): AppError {
    return new AppError('TOKEN_EXPIRED', 'Access token has expired', 401);
  }

  static invalidRefreshToken(): AppError {
    return new AppError('INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
  }

  static validationError(fieldErrors: Record<string, string>): AppError {
    return new AppError('VALIDATION_ERROR', 'Invalid input', 400, fieldErrors);
  }

  static notFound(resource: string): AppError {
    return new AppError('NOT_FOUND', `${resource} not found`, 404);
  }

  static internalError(): AppError {
    return new AppError('INTERNAL_ERROR', 'An unexpected error occurred', 500);
  }
}
```

### Step 10: Wire Middleware in App Factory

**`apps/api/src/app.ts`:**

```typescript
import express from 'express';
import cors from 'cors';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { loggerMiddleware } from './middleware/logger.middleware';
import { errorHandler } from './middleware/error-handler';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import onboardingRoutes from './routes/onboarding.routes';
import verificationRoutes from './routes/verification.routes';

export function createApp() {
  const app = express();

  // Global middleware (order matters)
  app.use(express.json());
  app.use(cors());
  app.use(requestIdMiddleware);       // 1. Assign request ID
  app.use(loggerMiddleware);          // 2. Log requests with ID

  // Routes
  app.use('/v1/auth', authRoutes);
  app.use('/v1', userRoutes);
  app.use('/v1/onboarding', onboardingRoutes);
  app.use('/v1/verification', verificationRoutes);

  // Error handler (must be last)
  app.use(errorHandler);

  return app;
}
```

### Step 11: Wrap Route Handlers for Async Error Catching

Express doesn't catch async errors by default. Add a helper:

**`apps/api/src/utils/async-handler.ts`:**

```typescript
import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps an async route handler to catch errors and forward to error middleware.
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
```

Use in routes: `router.post('/submit', authMiddleware, asyncHandler(async (req, res) => { ... }));`

### Step 12: Write API Tests

**`apps/api/__tests__/validation.test.ts`:**

```typescript
import request from 'supertest';
import { createApp } from '../src/app';

const app = createApp();

describe('Submit Validation', () => {
  let accessToken: string;

  beforeAll(async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });
    accessToken = login.body.session.accessToken;
  });

  it('should return 400 with fieldErrors for empty draft', async () => {
    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ draft: {} });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toHaveProperty('fieldErrors');
    expect(res.body.error.details.fieldErrors).toHaveProperty('profile.fullName');
  });

  it('should return fieldErrors for partial draft (missing document)', async () => {
    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        draft: {
          profile: { fullName: 'Jane', dateOfBirth: '1990-05-15', nationality: 'US' },
          document: { documentType: 'INVALID_TYPE', documentNumber: '' },
          address: { addressLine1: '', city: '', country: '' },
          consents: { termsAccepted: false },
        },
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const errors = res.body.error.details.fieldErrors;
    expect(errors).toHaveProperty('document.documentType');
    expect(errors).toHaveProperty('document.documentNumber');
    expect(errors).toHaveProperty('address.addressLine1');
    expect(errors).toHaveProperty('consents.termsAccepted');
  });

  it('should return fieldErrors for invalid date format', async () => {
    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        draft: {
          profile: { fullName: 'Jane', dateOfBirth: 'not-a-date', nationality: 'US' },
          document: { documentType: 'PASSPORT', documentNumber: 'P123' },
          address: { addressLine1: '123 St', city: 'NYC', country: 'US' },
          consents: { termsAccepted: true },
        },
      });

    expect(res.status).toBe(400);
    expect(res.body.error.details.fieldErrors['profile.dateOfBirth']).toContain('YYYY-MM-DD');
  });

  it('should accept valid complete draft', async () => {
    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        draft: {
          profile: { fullName: 'Jane Doe', dateOfBirth: '1990-05-15', nationality: 'US' },
          document: { documentType: 'PASSPORT', documentNumber: 'P12345678' },
          address: { addressLine1: '123 Main St', city: 'Springfield', country: 'US' },
          consents: { termsAccepted: true },
        },
      });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('submissionId');
    expect(res.body.status).toBe('RECEIVED');
  });
});

describe('Auth Middleware', () => {
  it('should return UNAUTHORIZED for missing token', async () => {
    const res = await request(app).get('/v1/me');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should return UNAUTHORIZED for invalid token', async () => {
    const res = await request(app)
      .get('/v1/me')
      .set('Authorization', 'Bearer invalid_token_xyz');

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('should attach X-Request-ID to response', async () => {
    const res = await request(app).get('/v1/me');

    expect(res.headers['x-request-id']).toBeDefined();
  });

  it('should echo client-provided X-Request-ID', async () => {
    const customId = 'my-custom-request-id-123';
    const res = await request(app)
      .get('/v1/me')
      .set('X-Request-ID', customId);

    expect(res.headers['x-request-id']).toBe(customId);
  });
});
```

### Step 13: Verify & Run

```bash
cd apps/api

# Run all tests
npm test

# Expected results:
# auth.test.ts       → 4 tests pass (from Guide 1)
# validation.test.ts → 8 tests pass (new)
# Total: 12 tests passing

# Manual smoke test — validation errors
curl -X POST http://localhost:3000/v1/onboarding/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"draft":{}}'
# → 400 with fieldErrors

# Check correlation ID
curl -v http://localhost:3000/v1/me
# → X-Request-ID header in response

# Check logs — should NOT contain tokens
npm run dev
# → pino pretty logs, no authorization header values
```

---

## Files Created / Modified in This Guide

| File | Action | Purpose |
|------|--------|---------|
| `apps/api/src/middleware/auth.middleware.ts` | Create | Bearer token extraction + validation |
| `apps/api/src/middleware/request-id.middleware.ts` | Create | Correlation ID injection |
| `apps/api/src/middleware/logger.middleware.ts` | Create | Request/response logging |
| `apps/api/src/middleware/error-handler.ts` | Modify | Enhanced with logger + request context |
| `apps/api/src/validation/onboarding.schema.ts` | Create | Zod schema + fieldErrors mapper |
| `apps/api/src/utils/logger.ts` | Create | Pino logger with redaction |
| `apps/api/src/utils/errors.ts` | Modify | Static factory methods |
| `apps/api/src/utils/async-handler.ts` | Create | Async error wrapper |
| `apps/api/src/routes/user.routes.ts` | Modify | Uses auth middleware |
| `apps/api/src/routes/onboarding.routes.ts` | Modify | Uses auth middleware + Zod validation |
| `apps/api/src/routes/verification.routes.ts` | Modify | Uses auth middleware |
| `apps/api/src/app.ts` | Modify | Wire requestId + logger middleware |
| `apps/api/__tests__/validation.test.ts` | Create | 8 tests (validation + auth middleware) |

---

## Debt Resolved in This Guide

| ID | Debt | Status |
|----|------|--------|
| TD-002 | Auth check duplicated in route handlers | **Resolved** — extracted to `auth.middleware.ts` |
| TD-003 | Basic validation only (no centralized schema) | **Resolved** — Zod schema with `fieldErrors` |
| TD-004 | No request logging | **Resolved** — pino structured logging + correlation IDs |

## Tech Debt Introduced

| ID | Debt | Priority | Notes |
|----|------|----------|-------|
| TD-013 | Route handlers don't use `asyncHandler` consistently yet | Low | Should wrap all for safety |
| TD-014 | No rate limiting | Low | Out of scope for this project |
| TD-015 | Logger disabled in test environment (noisy) | Low | Could add test-specific config |

---

## Completion Checklist

- [ ] `zod` and `pino` installed
- [ ] Auth middleware extracts Bearer token, validates session, checks expiry
- [ ] Auth middleware returns `UNAUTHORIZED` for missing/invalid tokens
- [ ] Auth middleware returns `TOKEN_EXPIRED` for expired tokens (distinct code)
- [ ] Auth middleware attaches `userId` to request
- [ ] All protected routes (`/me`, `/submit`, `/status`) use `authMiddleware`
- [ ] No auth logic duplicated in route handlers
- [ ] Zod schema validates all onboarding draft fields
- [ ] `zodToFieldErrors()` produces stable `fieldErrors` format (e.g., `"profile.fullName": "Required"`)
- [ ] Invalid submit returns 400 with `VALIDATION_ERROR` + `fieldErrors`
- [ ] Valid submit returns 200 with `submissionId` + `status`
- [ ] Request ID middleware assigns UUID or echoes client's `X-Request-ID`
- [ ] Logger middleware logs request + response with `requestId`, method, URL, status, duration
- [ ] No tokens, passwords, or PII in logs (redaction configured)
- [ ] Error handler logs errors with `requestId` context
- [ ] Error responses never contain stack traces
- [ ] All existing tests still pass
- [ ] New validation tests pass (8 tests)
- [ ] Total API tests: 12 passing
