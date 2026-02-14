import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { onboardingDraftSchema, zodToFieldErrors } from '../validation/onboarding.schema';
import { verificationStatuses } from '../store/in-memory.store';
import { generateSubmissionId } from '../utils/ids';
import { AppError } from '../utils/errors';
import { scheduleVerificationProcessing } from '../services/verification.service';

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
  verificationStatuses.set(req.userId!, {
    status: 'IN_PROGRESS',
    updatedAt: new Date().toISOString(),
    details: { reasons: [] },
  });

  // Auto-schedule async processing (simulates real verification pipeline)
  scheduleVerificationProcessing(req.userId!);

  res.status(201).json({ submissionId, status: 'RECEIVED' as const });
});

export default router;
