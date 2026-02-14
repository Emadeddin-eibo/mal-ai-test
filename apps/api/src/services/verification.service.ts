import { verificationStatuses } from '../store/in-memory.store';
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
  const current = verificationStatuses.get(userId);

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

  const outcome = forcedOutcome || determineOutcome();

  const reasons =
    outcome === 'REJECTED'
      ? ['Document verification failed', 'Identity could not be confirmed']
      : outcome === 'MANUAL_REVIEW'
        ? ['Additional documentation required']
        : [];

  verificationStatuses.set(userId, {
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
 * Distribution: 70% APPROVED, 15% MANUAL_REVIEW, 15% REJECTED
 */
function determineOutcome(): VerificationStatusType {
  const rand = Math.random();
  if (rand < 0.7) return 'APPROVED';
  if (rand < 0.85) return 'MANUAL_REVIEW';
  return 'REJECTED';
}
