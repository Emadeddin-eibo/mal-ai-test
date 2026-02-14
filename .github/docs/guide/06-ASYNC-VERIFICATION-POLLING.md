# Guide 6: Async Verification Processing + Polling

> **Milestone**: M3 — Advanced Feature  
> **Estimated Time**: ~8 min  
> **Commit Message**: `feat: async verification processing endpoint + mobile polling with cancellation`  
> **Depends On**: Guide 1 (verification status endpoint), Guide 3 (verification store + home screen)

---

## Goals

- Add **`POST /v1/verification/process`** endpoint that transitions verification status
- Implement a **simulated async delay** (status goes IN_PROGRESS → APPROVED/REJECTED/MANUAL_REVIEW after a short delay)
- Implement **mobile polling** on the Home screen with sensible intervals
- Add **polling cancellation** (stop on unmount, on status terminal state, on logout)
- Write API tests for status transitions
- **Completes Milestone 3** — all milestones done

---

## Pre-requisites

- Guide 1: In-memory store with verification statuses, GET /v1/verification/status
- Guide 3: Verification store + StatusCard on Home screen
- Guide 4: Auth middleware

---

## Decision Points (ASK BEFORE CODING)

> These must be answered before implementation begins.

1. **Process endpoint behavior**: Should `POST /v1/verification/process` immediately transition to a final status, or simulate a delay (e.g., 5 seconds) before transitioning? Recommend: **Immediate transition** on POST call (the polling on mobile simulates the "async waiting" experience; backend doesn't need real delay).
2. **Status transition logic**: Random outcome or deterministic? Recommend: Deterministic with optional override — default to `APPROVED`, but accept an optional `?outcome=REJECTED` query param for testing.
3. **Polling interval**: 3 seconds, 5 seconds, or exponential backoff? Recommend: **5-second fixed interval** — simple, clear, easy to test.
4. **Auto-process**: Should the backend auto-process submissions after a delay (using `setTimeout`), or only process when `POST /v1/verification/process` is called? Recommend: **Auto-process with setTimeout** (3–8 seconds random delay after submit) so the mobile polling has something to discover without manual API calls.

---

## Architecture Overview

```
apps/api/src/
├── routes/
│   ├── verification.routes.ts     # ENHANCED: add POST /v1/verification/process
│   └── onboarding.routes.ts       # ENHANCED: auto-trigger processing after submit
├── services/
│   └── verification.service.ts    # NEW: processing logic + delayed transition
└── __tests__/
    └── verification.test.ts       # NEW: status transition tests

apps/mobile/
├── src/
│   ├── hooks/
│   │   └── usePolling.ts          # NEW: generic polling hook
│   ├── stores/
│   │   └── verification.store.ts  # ENHANCED: polling support
│   └── components/
│       └── home/
│           └── StatusCard.tsx     # ENHANCED: show loading during poll
└── app/
    └── (app)/
        └── index.tsx              # ENHANCED: wire polling
```

---

## Step-by-Step Implementation

### Step 1: Verification Processing Service (Backend)

**`apps/api/src/services/verification.service.ts`:**

```typescript
import { store } from '../store/in-memory.store';
import { VerificationStatusType } from '../types';
import { logger } from '../utils/logger';

const PROCESSING_DELAY_MIN_MS = 3000;
const PROCESSING_DELAY_MAX_MS = 8000;

/**
 * Simulate async verification processing.
 * After a random delay, transitions status from IN_PROGRESS to a final state.
 */
export function scheduleVerificationProcessing(
  userId: string,
  forcedOutcome?: VerificationStatusType
) {
  const delay =
    PROCESSING_DELAY_MIN_MS +
    Math.random() * (PROCESSING_DELAY_MAX_MS - PROCESSING_DELAY_MIN_MS);

  logger.info({
    type: 'verification.processing.scheduled',
    userId,
    delayMs: Math.round(delay),
  });

  setTimeout(() => {
    processVerification(userId, forcedOutcome);
  }, delay);
}

/**
 * Immediately process a verification, transitioning to a final state.
 */
export function processVerification(
  userId: string,
  forcedOutcome?: VerificationStatusType
): VerificationStatusType {
  const current = store.verificationStatuses.get(userId);

  // Only process if currently IN_PROGRESS
  if (!current || current.status !== 'IN_PROGRESS') {
    logger.warn({
      type: 'verification.processing.skipped',
      userId,
      currentStatus: current?.status || 'NOT_FOUND',
      reason: 'Not in IN_PROGRESS state',
    });
    return current?.status || 'NOT_STARTED';
  }

  // Determine outcome
  const outcome = forcedOutcome || determineOutcome();

  const reasons = outcome === 'REJECTED'
    ? ['Document verification failed', 'Identity could not be confirmed']
    : outcome === 'MANUAL_REVIEW'
    ? ['Additional documentation required']
    : [];

  store.verificationStatuses.set(userId, {
    status: outcome,
    updatedAt: new Date().toISOString(),
    details: { reasons },
  });

  logger.info({
    type: 'verification.processing.completed',
    userId,
    outcome,
  });

  return outcome;
}

/**
 * Determine verification outcome.
 * Default distribution: 70% APPROVED, 15% MANUAL_REVIEW, 15% REJECTED
 */
function determineOutcome(): VerificationStatusType {
  const rand = Math.random();
  if (rand < 0.70) return 'APPROVED';
  if (rand < 0.85) return 'MANUAL_REVIEW';
  return 'REJECTED';
}
```

### Step 2: Enhanced Verification Routes

**`apps/api/src/routes/verification.routes.ts`:**

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/async-handler';
import { store } from '../store/in-memory.store';
import { processVerification, scheduleVerificationProcessing } from '../services/verification.service';
import { VerificationStatusType } from '../types';

const router = Router();

// GET /v1/verification/status
router.get(
  '/status',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const status = store.verificationStatuses.get(req.userId!);

    if (!status) {
      return res.json({
        status: 'NOT_STARTED',
        updatedAt: new Date().toISOString(),
        details: { reasons: [] },
      });
    }

    res.json(status);
  })
);

// POST /v1/verification/process
// Manually trigger processing (useful for testing)
// Optional query: ?outcome=APPROVED|REJECTED|MANUAL_REVIEW
router.post(
  '/process',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const outcome = req.query.outcome as VerificationStatusType | undefined;

    // Validate outcome if provided
    const validOutcomes: VerificationStatusType[] = ['APPROVED', 'REJECTED', 'MANUAL_REVIEW'];
    if (outcome && !validOutcomes.includes(outcome)) {
      return res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: `Invalid outcome. Must be one of: ${validOutcomes.join(', ')}`,
        },
      });
    }

    const finalStatus = processVerification(req.userId!, outcome);

    res.json({
      status: finalStatus,
      updatedAt: new Date().toISOString(),
      message: `Verification processed: ${finalStatus}`,
    });
  })
);

export default router;
```

### Step 3: Auto-Trigger Processing After Submit

**`apps/api/src/routes/onboarding.routes.ts`:**

Add auto-processing after successful submit:

```typescript
import { scheduleVerificationProcessing } from '../services/verification.service';

// Inside the POST /submit handler, AFTER setting status to IN_PROGRESS:

// ... existing validation + business logic ...

store.verificationStatuses.set(req.userId!, {
  status: 'IN_PROGRESS',
  updatedAt: new Date().toISOString(),
  details: { reasons: [] },
});

// Auto-schedule async processing (simulates real verification pipeline)
scheduleVerificationProcessing(req.userId!);

res.json({ submissionId, status: 'RECEIVED' });
```

### Step 4: Write Backend Verification Tests

**`apps/api/__tests__/verification.test.ts`:**

```typescript
import request from 'supertest';
import { createApp } from '../src/app';
import { store } from '../src/store/in-memory.store';

const app = createApp();

describe('Verification API', () => {
  let accessToken: string;
  const userId = 'USR-001';

  beforeEach(async () => {
    // Login to get token
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });
    accessToken = login.body.session.accessToken;

    // Clear verification status
    store.verificationStatuses.delete(userId);
  });

  describe('GET /v1/verification/status', () => {
    it('should return NOT_STARTED when no submission exists', async () => {
      const res = await request(app)
        .get('/v1/verification/status')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('NOT_STARTED');
      expect(res.body.details.reasons).toEqual([]);
    });

    it('should return IN_PROGRESS after submission', async () => {
      // Submit onboarding
      await request(app)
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

      const res = await request(app)
        .get('/v1/verification/status')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('IN_PROGRESS');
    });
  });

  describe('POST /v1/verification/process', () => {
    beforeEach(() => {
      // Set up IN_PROGRESS status
      store.verificationStatuses.set(userId, {
        status: 'IN_PROGRESS',
        updatedAt: new Date().toISOString(),
        details: { reasons: [] },
      });
    });

    it('should transition IN_PROGRESS to APPROVED', async () => {
      const res = await request(app)
        .post('/v1/verification/process?outcome=APPROVED')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('APPROVED');

      // Verify persisted
      const statusRes = await request(app)
        .get('/v1/verification/status')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(statusRes.body.status).toBe('APPROVED');
    });

    it('should transition IN_PROGRESS to REJECTED with reasons', async () => {
      const res = await request(app)
        .post('/v1/verification/process?outcome=REJECTED')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('REJECTED');

      const statusRes = await request(app)
        .get('/v1/verification/status')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(statusRes.body.status).toBe('REJECTED');
      expect(statusRes.body.details.reasons.length).toBeGreaterThan(0);
    });

    it('should transition IN_PROGRESS to MANUAL_REVIEW', async () => {
      const res = await request(app)
        .post('/v1/verification/process?outcome=MANUAL_REVIEW')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('MANUAL_REVIEW');
    });

    it('should not process if status is not IN_PROGRESS', async () => {
      // Set to APPROVED first
      store.verificationStatuses.set(userId, {
        status: 'APPROVED',
        updatedAt: new Date().toISOString(),
        details: { reasons: [] },
      });

      const res = await request(app)
        .post('/v1/verification/process?outcome=REJECTED')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('APPROVED'); // unchanged
    });

    it('should reject invalid outcome parameter', async () => {
      const res = await request(app)
        .post('/v1/verification/process?outcome=INVALID')
        .set('Authorization', `Bearer ${accessToken}`);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/v1/verification/process');

      expect(res.status).toBe(401);
    });
  });
});
```

### Step 5: Generic Polling Hook (Mobile)

**`apps/mobile/src/hooks/usePolling.ts`:**

```typescript
import { useEffect, useRef, useCallback } from 'react';

interface UsePollingOptions {
  /** Polling interval in milliseconds */
  interval: number;
  /** Whether polling is active */
  enabled: boolean;
  /** Stop condition — return true to stop polling */
  shouldStop?: () => boolean;
  /** Callback when polling starts */
  onStart?: () => void;
  /** Callback when polling stops */
  onStop?: () => void;
}

/**
 * Generic polling hook.
 * - Polls at fixed intervals
 * - Cancels on unmount
 * - Stops when `shouldStop()` returns true or `enabled` becomes false
 */
export function usePolling(
  pollFn: () => Promise<void>,
  options: UsePollingOptions
) {
  const { interval, enabled, shouldStop, onStart, onStop } = options;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPollingRef = useRef(false);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      isPollingRef.current = false;
      onStop?.();
    }
  }, [onStop]);

  const startPolling = useCallback(() => {
    if (isPollingRef.current) return; // already polling

    isPollingRef.current = true;
    onStart?.();

    // Fire immediately, then at intervals
    pollFn();

    intervalRef.current = setInterval(async () => {
      await pollFn();

      // Check if we should stop
      if (shouldStop?.()) {
        stopPolling();
      }
    }, interval);
  }, [pollFn, interval, shouldStop, stopPolling, onStart]);

  useEffect(() => {
    if (enabled) {
      startPolling();
    } else {
      stopPolling();
    }

    // Cleanup on unmount
    return () => {
      stopPolling();
    };
  }, [enabled, startPolling, stopPolling]);

  return { stopPolling, isPolling: isPollingRef.current };
}
```

### Step 6: Enhanced Verification Store

**`apps/mobile/src/stores/verification.store.ts`:**

```typescript
import { create } from 'zustand';
import { VerificationStatus, VerificationStatusType } from '../types';
import { verificationService } from '../services/verification.service';

// Terminal statuses that stop polling
const TERMINAL_STATUSES: VerificationStatusType[] = [
  'APPROVED',
  'REJECTED',
  'MANUAL_REVIEW',
];

interface VerificationState {
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;
  isPolling: boolean;

  fetchStatus: () => Promise<void>;
  clear: () => void;
  setPolling: (isPolling: boolean) => void;
  isTerminal: () => boolean;
}

export const useVerificationStore = create<VerificationState>()((set, get) => ({
  status: null,
  isLoading: false,
  error: null,
  isPolling: false,

  fetchStatus: async () => {
    // Don't set loading if polling (prevents UI flicker)
    if (!get().isPolling) {
      set({ isLoading: true });
    }
    set({ error: null });

    try {
      const status = await verificationService.getStatus();
      set({ status, isLoading: false });
    } catch (error: any) {
      set({
        error: error?.response?.data?.error?.message || 'Failed to fetch status',
        isLoading: false,
      });
    }
  },

  clear: () => set({ status: null, isLoading: false, error: null, isPolling: false }),

  setPolling: (isPolling) => set({ isPolling }),

  isTerminal: () => {
    const status = get().status?.status;
    return status ? TERMINAL_STATUSES.includes(status) : false;
  },
}));
```

### Step 7: Enhanced Home Screen with Polling

**`apps/mobile/app/(app)/index.tsx`:**

```typescript
import { useEffect, useCallback } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/auth.store';
import { useVerificationStore } from '../../src/stores/verification.store';
import { useOnboardingStore } from '../../src/stores/onboarding.store';
import { usePolling } from '../../src/hooks/usePolling';
import { useTheme } from '../../src/theme/ThemeProvider';
import { UserGreeting } from '../../src/components/home/UserGreeting';
import { StatusCard } from '../../src/components/home/StatusCard';
import { Button } from '../../src/components/ui/Button';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';

const POLL_INTERVAL_MS = 5000; // 5 seconds

export default function HomeScreen() {
  const { user } = useAuthStore();
  const { status, isLoading, error, fetchStatus, isTerminal, setPolling } =
    useVerificationStore();
  const { currentStep, draft } = useOnboardingStore();
  const theme = useTheme();
  const router = useRouter();

  // Fetch on mount
  useEffect(() => {
    fetchStatus();
  }, []);

  // Poll when status is IN_PROGRESS
  const shouldPoll = status?.status === 'IN_PROGRESS';

  const { stopPolling } = usePolling(fetchStatus, {
    interval: POLL_INTERVAL_MS,
    enabled: shouldPoll,
    shouldStop: isTerminal,
    onStart: () => setPolling(true),
    onStop: () => setPolling(false),
  });

  const hasInProgressDraft = currentStep > 0 || draft.profile.fullName !== '';

  const handleStartOnboarding = () => {
    router.push('/(app)/onboarding');
  };

  return (
    <ScreenContainer>
      <UserGreeting name={user?.fullName || 'User'} />

      {/* Verification Status */}
      {isLoading && !status ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : error ? (
        <View style={{ padding: 16 }}>
          <Text style={{ color: theme.colors.error }}>{error}</Text>
          <Button title="Retry" variant="secondary" onPress={fetchStatus} />
        </View>
      ) : (
        <StatusCard
          status={status?.status || 'NOT_STARTED'}
          updatedAt={status?.updatedAt}
          reasons={status?.details?.reasons}
          isPolling={shouldPoll}
        />
      )}

      {/* Polling indicator */}
      {shouldPoll && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 }}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={[theme.typography.caption, { color: theme.colors.textSecondary }]}>
            Checking verification status...
          </Text>
        </View>
      )}

      {/* Onboarding CTA */}
      {(status?.status === 'NOT_STARTED' || !status?.status) && (
        <Button
          title={hasInProgressDraft ? 'Resume Verification' : 'Start Verification'}
          onPress={handleStartOnboarding}
          style={{ marginTop: 24 }}
        />
      )}

      {status?.status === 'REJECTED' && (
        <Button
          title="Retry Verification"
          onPress={handleStartOnboarding}
          style={{ marginTop: 24 }}
        />
      )}

      {/* Success state */}
      {status?.status === 'APPROVED' && (
        <View style={{ marginTop: 24, padding: 16, backgroundColor: theme.colors.primaryLight, borderRadius: 12 }}>
          <Text style={[theme.typography.body, { color: theme.colors.success, textAlign: 'center' }]}>
            Your identity has been verified successfully!
          </Text>
        </View>
      )}

      {/* Rejection reasons */}
      {status?.status === 'REJECTED' && status.details.reasons.length > 0 && (
        <View style={{ marginTop: 16, padding: 16, backgroundColor: theme.colors.surface, borderRadius: 12 }}>
          <Text style={[theme.typography.h3, { color: theme.colors.text, marginBottom: 8 }]}>
            Rejection Reasons:
          </Text>
          {status.details.reasons.map((reason, i) => (
            <Text key={i} style={[theme.typography.body, { color: theme.colors.textSecondary }]}>
              • {reason}
            </Text>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
```

### Step 8: Enhanced StatusCard

**`apps/mobile/src/components/home/StatusCard.tsx`:**

Add `isPolling` prop and pulse animation:

```typescript
interface StatusCardProps {
  status: VerificationStatusType;
  updatedAt?: string;
  reasons?: string[];
  isPolling?: boolean;
}

export function StatusCard({ status, updatedAt, reasons, isPolling }: StatusCardProps) {
  const theme = useTheme();
  const config = STATUS_CONFIG[status];

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      {/* Status badge */}
      <View style={[styles.badge, { backgroundColor: theme.colors[config.color] + '20' }]}>
        <Text style={[styles.badgeText, { color: theme.colors[config.color] }]}>
          {config.label}
        </Text>
      </View>

      {/* Description */}
      <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 8 }]}>
        {config.description}
      </Text>

      {/* Last updated */}
      {updatedAt && (
        <Text style={[theme.typography.small, { color: theme.colors.textSecondary, marginTop: 8 }]}>
          Updated: {new Date(updatedAt).toLocaleString()}
        </Text>
      )}
    </View>
  );
}
```

### Step 9: Verify & Run

```bash
# Run API tests
cd apps/api && npm test
# Expected: 18 tests pass (12 existing + 6 new verification tests)

# Run mobile tests
cd apps/mobile && npm test
# Expected: 20 tests pass (unchanged from Guide 5)

# Manual E2E flow:
# 1. Login → Home → "Not Started"
# 2. Complete onboarding → Submit → Success → Go to Home
# 3. Home shows "Under Review" (IN_PROGRESS) + polling indicator
# 4. Wait 3-8 seconds → status auto-updates to APPROVED/REJECTED/MANUAL_REVIEW
# 5. Polling stops automatically when terminal status reached
# 6. If REJECTED → shows reasons + "Retry Verification" button

# Test manual process endpoint:
curl -X POST "http://localhost:3000/v1/verification/process?outcome=APPROVED" \
  -H "Authorization: Bearer <token>"

# Test polling cancellation:
# Navigate away from Home during polling → polling should stop
# Navigate back → polling should restart if still IN_PROGRESS
```

---

## Files Created / Modified in This Guide

| File | Action | Purpose |
|------|--------|---------|
| `apps/api/src/services/verification.service.ts` | Create | Processing logic + simulated delay |
| `apps/api/src/routes/verification.routes.ts` | Modify | Add POST /process endpoint |
| `apps/api/src/routes/onboarding.routes.ts` | Modify | Auto-schedule processing after submit |
| `apps/api/__tests__/verification.test.ts` | Create | 6 status transition tests |
| `apps/mobile/src/hooks/usePolling.ts` | Create | Generic polling hook |
| `apps/mobile/src/stores/verification.store.ts` | Modify | Polling state + isTerminal check |
| `apps/mobile/src/components/home/StatusCard.tsx` | Modify | Polling indicator + reasons display |
| `apps/mobile/app/(app)/index.tsx` | Modify | Wire polling with usePolling hook |

---

## Polling Flow Diagram

```
Home Screen Mounts
  │
  ├─ fetchStatus()
  │   └─ Status = NOT_STARTED → show "Start Verification" button
  │   └─ Status = IN_PROGRESS → START POLLING
  │   └─ Status = APPROVED/REJECTED/MANUAL_REVIEW → show final state
  │
  └─ POLLING ACTIVE (every 5s)
      │
      ├─ fetchStatus()
      │   └─ Still IN_PROGRESS → continue polling
      │   └─ Terminal status → STOP POLLING → show result
      │
      ├─ User navigates away → STOP POLLING (cleanup on unmount)
      │
      └─ User logs out → STOP POLLING (store cleared)
```

---

## Tech Debt Introduced

| ID | Debt | Priority | Notes |
|----|------|----------|-------|
| TD-019 | Fixed polling interval (no exponential backoff) | Low | 5s is fine for demo scope |
| TD-020 | Auto-processing uses setTimeout (lost on server restart) | Low | Acceptable for in-memory store |
| TD-021 | Random outcome distribution not configurable | Low | Override via query param available |

---

## Completion Checklist

- [ ] `POST /v1/verification/process` endpoint implemented
- [ ] Process transitions only from `IN_PROGRESS` state
- [ ] Process accepts optional `?outcome=` query parameter
- [ ] Process returns appropriate reasons for REJECTED/MANUAL_REVIEW
- [ ] Process rejects invalid outcome values with 400
- [ ] Process requires authentication
- [ ] Auto-processing triggered after onboarding submit (3-8s delay)
- [ ] Verification service determines outcome (70% APPROVED, 15% MANUAL_REVIEW, 15% REJECTED)
- [ ] `usePolling` hook: polls at fixed interval, cancels on unmount
- [ ] `usePolling` hook: stops when `shouldStop()` returns true
- [ ] Home screen: starts polling when status is `IN_PROGRESS`
- [ ] Home screen: stops polling on terminal status
- [ ] Home screen: shows polling indicator during active polling
- [ ] StatusCard: displays status-appropriate colors and messages
- [ ] Home screen: shows rejection reasons if REJECTED
- [ ] Home screen: shows success message if APPROVED
- [ ] No polling UI flicker (loading state suppressed during polls)
- [ ] API tests pass: 6 new verification tests
- [ ] All API tests pass: 18 total
- [ ] All mobile tests pass: 20 total
- [ ] Full E2E: submit → IN_PROGRESS → polls → APPROVED/REJECTED → stops
