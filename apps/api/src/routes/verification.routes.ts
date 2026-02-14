import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/async-handler';
import { verificationStatuses } from '../store/in-memory.store';
import { processVerification } from '../services/verification.service';
import { VerificationStatusType } from '../types';

const router = Router();

// GET /v1/verification/status
router.get(
  '/status',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const status = verificationStatuses.get(req.userId!);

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
// Manually trigger processing. Optional query: ?outcome=APPROVED|REJECTED|MANUAL_REVIEW
router.post(
  '/process',
  authMiddleware,
  asyncHandler(async (req, res) => {
    const outcome = req.query.outcome as VerificationStatusType | undefined;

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
