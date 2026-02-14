# Guide 1: Project Scaffolding + Backend API

> **Milestone**: M1 — Core End-to-End Flow  
> **Estimated Time**: ~12 min  
> **Commit Message**: `feat: scaffold project + implement all backend API endpoints`

---

## Goals

- Initialize monorepo structure (`apps/api`, `apps/mobile`)
- Define **all shared TypeScript types** (User, Session, Onboarding, Verification, Errors)
- Implement **all 5 backend endpoints** with in-memory persistence
- Establish consistent error format from day one
- Write API tests for login + me success flow
- Leave project in a running state: `npm run dev` starts the API server

---

## Pre-requisites

- Node.js 18+ installed
- npm or yarn available
- No prior project code needed (fresh start)

---

## Decision Points (ASK BEFORE CODING)

> These must be answered before implementation begins.

1. **Port number**: Default to `3000` for the API server, or a different port?
2. **Token strategy**: Use simple UUID-based tokens (in-memory lookup) or JWT? UUID is simpler for M1, JWT can be added in M2 hardening.
3. **Session expiry duration**: Default `15 min` for access token, `7 days` for refresh token — acceptable?
4. **Onboarding submit behavior**: On successful submit, set verification status to `IN_PROGRESS` (will transition later in Guide 6) — agreed?

---

## Architecture Overview

```
apps/api/
├── src/
│   ├── index.ts                  # Express app entry point
│   ├── app.ts                    # Express app factory (for testing)
│   ├── routes/
│   │   ├── auth.routes.ts        # POST /v1/auth/login, POST /v1/auth/refresh
│   │   ├── user.routes.ts        # GET /v1/me
│   │   ├── onboarding.routes.ts  # POST /v1/onboarding/submit
│   │   └── verification.routes.ts # GET /v1/verification/status
│   ├── middleware/
│   │   └── error-handler.ts      # Global error handler
│   ├── store/
│   │   └── in-memory.store.ts    # In-memory data maps
│   ├── types/
│   │   └── index.ts              # All shared types
│   └── utils/
│       ├── errors.ts             # AppError class + error codes
│       ├── tokens.ts             # Token generation + validation
│       └── ids.ts                # ID generators (USR-xxx, SUB-xxx)
├── __tests__/
│   └── auth.test.ts              # Login + me success tests
├── tsconfig.json
├── package.json
└── jest.config.js
```

---

## Step-by-Step Implementation

### Step 1: Initialize Root + API Package

Create the root `package.json` with workspace scripts and `apps/api/package.json` with dependencies.

**Root `package.json`:**
```json
{
  "name": "ekyc-onboarding",
  "private": true,
  "scripts": {
    "api:dev": "cd apps/api && npm run dev",
    "api:test": "cd apps/api && npm test",
    "mobile:start": "cd apps/mobile && npx expo start"
  }
}
```

**`apps/api/package.json` dependencies:**
- `express`, `cors`, `uuid`
- `typescript`, `ts-node-dev`, `@types/express`, `@types/cors`, `@types/uuid`
- `jest`, `ts-jest`, `supertest`, `@types/jest`, `@types/supertest`

**`apps/api/tsconfig.json`:**
- `strict: true`, `esModuleInterop: true`, `outDir: ./dist`, `rootDir: ./src`

### Step 2: Define Shared Types

**`apps/api/src/types/index.ts`** — All types used across the API:

```typescript
// === User ===
export interface User {
  id: string;
  email: string;
  fullName: string;
  password: string; // stored in-memory only, never returned in responses
}

export type UserResponse = Omit<User, 'password'>;

// === Session ===
export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: string; // ISO 8601
  userId: string;
}

export interface SessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

// === Auth ===
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: UserResponse;
  session: SessionResponse;
}

export interface RefreshRequest {
  refreshToken: string;
}

// === Onboarding ===
export interface OnboardingProfile {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  nationality: string;
}

export interface OnboardingDocument {
  documentType: 'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE';
  documentNumber: string;
}

export interface OnboardingAddress {
  addressLine1: string;
  city: string;
  country: string;
}

export interface OnboardingConsents {
  termsAccepted: boolean;
}

export interface OnboardingDraft {
  profile: OnboardingProfile;
  document: OnboardingDocument;
  address: OnboardingAddress;
  consents: OnboardingConsents;
}

export interface SubmitOnboardingRequest {
  draft: OnboardingDraft;
}

export interface SubmitOnboardingResponse {
  submissionId: string;
  status: 'RECEIVED';
}

// === Verification ===
export type VerificationStatusType =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'APPROVED'
  | 'REJECTED'
  | 'MANUAL_REVIEW';

export interface VerificationStatus {
  status: VerificationStatusType;
  updatedAt: string;
  details: {
    reasons: string[];
  };
}

// === Errors ===
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'TOKEN_EXPIRED'
  | 'INVALID_REFRESH_TOKEN'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR';

export interface FieldErrors {
  [field: string]: string;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: {
      fieldErrors?: FieldErrors;
    };
  };
}
```

### Step 3: Error Utilities

**`apps/api/src/utils/errors.ts`:**

```typescript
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
```

Provide factory functions:
- `invalidCredentials()` → 401
- `unauthorized()` → 401
- `tokenExpired()` → 401
- `validationError(fieldErrors)` → 400
- `notFound(resource)` → 404
- `internalError()` → 500

### Step 4: In-Memory Store

**`apps/api/src/store/in-memory.store.ts`:**

Use `Map<string, T>` for:
- `users: Map<string, User>` — seed with one test user
- `sessions: Map<string, Session>` — keyed by accessToken
- `refreshTokens: Map<string, string>` — refreshToken → accessToken mapping
- `verificationStatuses: Map<string, VerificationStatus>` — keyed by userId

**Seed data:**
```typescript
// Pre-seed one user for testing
const seedUser: User = {
  id: 'USR-001',
  email: 'jane.doe@example.com',
  fullName: 'Jane Doe',
  password: 'password123',
};
```

### Step 5: Token Utilities

**`apps/api/src/utils/tokens.ts`:**
- `generateAccessToken()` → `"access_" + uuid()`
- `generateRefreshToken()` → `"refresh_" + uuid()`
- `getExpiresAt(minutes: number)` → ISO string, `minutes` from now
- `isExpired(expiresAt: string)` → boolean

### Step 6: ID Generators

**`apps/api/src/utils/ids.ts`:**
- `generateUserId()` → `"USR-" + counter.toString().padStart(3, '0')`
- `generateSubmissionId()` → `"SUB-" + counter.toString().padStart(3, '0')`

### Step 7: Implement Routes

#### 7a. Auth Routes (`auth.routes.ts`)

**POST `/v1/auth/login`:**
1. Validate email + password present
2. Find user by email
3. Compare password (plain text for now — no bcrypt in M1)
4. Create session (access + refresh tokens)
5. Store session in memory
6. Return `{ user, session }`
7. On failure → `INVALID_CREDENTIALS`

**POST `/v1/auth/refresh`:**
1. Validate refreshToken present
2. Look up refreshToken → find associated session
3. If not found or expired → `INVALID_REFRESH_TOKEN`
4. Generate new tokens, new expiry
5. Replace old session
6. Return new `{ session }`

#### 7b. User Routes (`user.routes.ts`)

**GET `/v1/me`:**
1. Extract Bearer token from Authorization header
2. Look up session by accessToken
3. If not found → `UNAUTHORIZED`
4. If expired → `TOKEN_EXPIRED`
5. Look up user by session.userId
6. Return user (without password)

#### 7c. Onboarding Routes (`onboarding.routes.ts`)

**POST `/v1/onboarding/submit`:**
1. Auth check (same as /me)
2. Validate draft body — check all required fields:
   - `profile.fullName`, `profile.dateOfBirth`, `profile.nationality`
   - `document.documentType`, `document.documentNumber`
   - `address.addressLine1`, `address.city`, `address.country`
   - `consents.termsAccepted` must be `true`
3. If invalid → `VALIDATION_ERROR` with `fieldErrors`
4. Generate submissionId
5. Set verification status to `IN_PROGRESS` for this user
6. Return `{ submissionId, status: 'RECEIVED' }`

#### 7d. Verification Routes (`verification.routes.ts`)

**GET `/v1/verification/status`:**
1. Auth check
2. Look up verification status by userId
3. If not found → return `{ status: 'NOT_STARTED', updatedAt: now, details: { reasons: [] } }`
4. Return stored status

### Step 8: Error Handler Middleware

**`apps/api/src/middleware/error-handler.ts`:**

```typescript
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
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

### Step 9: App Factory + Entry Point

**`apps/api/src/app.ts`** (for testing):
```typescript
export function createApp() {
  const app = express();
  app.use(express.json());
  app.use(cors());
  app.use('/v1/auth', authRoutes);
  app.use('/v1', userRoutes);
  app.use('/v1/onboarding', onboardingRoutes);
  app.use('/v1/verification', verificationRoutes);
  app.use(errorHandler);
  return app;
}
```

**`apps/api/src/index.ts`:**
```typescript
const app = createApp();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API running on port ${PORT}`));
```

### Step 10: Write API Tests

**`apps/api/__tests__/auth.test.ts`:**

```typescript
describe('Auth API', () => {
  describe('POST /v1/auth/login', () => {
    it('should return user and session on valid credentials', async () => {
      const res = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'jane.doe@example.com', password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.user).toMatchObject({
        id: 'USR-001',
        email: 'jane.doe@example.com',
        fullName: 'Jane Doe',
      });
      expect(res.body.user).not.toHaveProperty('password');
      expect(res.body.session).toHaveProperty('accessToken');
      expect(res.body.session).toHaveProperty('refreshToken');
      expect(res.body.session).toHaveProperty('expiresAt');
    });

    it('should return 401 on invalid credentials', async () => {
      const res = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'jane.doe@example.com', password: 'wrong' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });

  describe('GET /v1/me', () => {
    it('should return current user with valid token', async () => {
      // Login first to get token
      const login = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'jane.doe@example.com', password: 'password123' });

      const res = await request(app)
        .get('/v1/me')
        .set('Authorization', `Bearer ${login.body.session.accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: 'USR-001',
        email: 'jane.doe@example.com',
      });
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/v1/me');
      expect(res.status).toBe(401);
    });
  });
});
```

### Step 11: Scaffold Empty Mobile App (Placeholder)

Create minimal `apps/mobile/` structure so the monorepo is complete:
- Run `npx create-expo-app apps/mobile --template blank-typescript`
- Or manually create `package.json`, `app.json`, `App.tsx`
- **No mobile implementation in this guide** — just the scaffold

### Step 12: Verify & Run

```bash
# Install API deps
cd apps/api && npm install

# Run API
npm run dev
# → API running on port 3000

# Run tests
npm test
# → All tests pass

# Manual smoke test
curl -X POST http://localhost:3000/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jane.doe@example.com","password":"password123"}'
```

---

## Files Created in This Guide

| File | Purpose |
|------|---------|
| `package.json` (root) | Workspace scripts |
| `apps/api/package.json` | API dependencies |
| `apps/api/tsconfig.json` | TypeScript config |
| `apps/api/jest.config.js` | Jest config |
| `apps/api/src/index.ts` | Entry point |
| `apps/api/src/app.ts` | App factory |
| `apps/api/src/types/index.ts` | All shared types |
| `apps/api/src/utils/errors.ts` | AppError + factories |
| `apps/api/src/utils/tokens.ts` | Token generation |
| `apps/api/src/utils/ids.ts` | ID generators |
| `apps/api/src/store/in-memory.store.ts` | In-memory data |
| `apps/api/src/routes/auth.routes.ts` | Login + refresh |
| `apps/api/src/routes/user.routes.ts` | GET /me |
| `apps/api/src/routes/onboarding.routes.ts` | Submit onboarding |
| `apps/api/src/routes/verification.routes.ts` | Get status |
| `apps/api/src/middleware/error-handler.ts` | Error handler |
| `apps/api/__tests__/auth.test.ts` | Auth tests |
| `apps/mobile/` | Empty Expo scaffold |

---

## Tech Debt Introduced

| ID | Debt | Priority | Notes |
|----|------|----------|-------|
| TD-001 | Plain-text password comparison | Low | Acceptable for in-memory dev; no bcrypt needed |
| TD-002 | No auth middleware extraction | Medium | Auth check duplicated in routes; extract in Guide 4 |
| TD-003 | Basic validation only | Medium | Full centralized validation comes in Guide 4 |
| TD-004 | No request logging | Low | Structured logging added in Guide 4 |

---

## Completion Checklist

- [ ] Root `package.json` with workspace scripts exists
- [ ] `apps/api/` initialized with TypeScript + Express
- [ ] All types defined in `apps/api/src/types/index.ts`
- [ ] Error utilities with `AppError` class and factory functions
- [ ] In-memory store with seeded test user
- [ ] Token + ID generation utilities
- [ ] `POST /v1/auth/login` — returns user + session
- [ ] `POST /v1/auth/refresh` — returns new session
- [ ] `GET /v1/me` — returns current user
- [ ] `POST /v1/onboarding/submit` — validates + accepts draft
- [ ] `GET /v1/verification/status` — returns status
- [ ] Global error handler returns consistent error format
- [ ] API tests pass: `npm test` in `apps/api/`
- [ ] `apps/mobile/` scaffold exists (empty Expo project)
- [ ] API starts without errors: `npm run dev`
- [ ] No `password` field leaked in any response
- [ ] Error responses never contain stack traces
