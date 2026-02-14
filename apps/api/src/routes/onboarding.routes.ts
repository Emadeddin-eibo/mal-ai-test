import { Router, Request, Response, NextFunction } from 'express';
import { SubmitOnboardingRequest, FieldErrors } from '../types';
import { sessions, users, verificationStatuses } from '../store/in-memory.store';
import { verifyAccessToken } from '../utils/tokens';
import { unauthorized, tokenExpired, validationError } from '../utils/errors';
import { generateSubmissionId } from '../utils/ids';

const router = Router();

// POST /v1/onboarding/submit
router.post('/submit', (req: Request, res: Response, next: NextFunction) => {
  try {
    // Auth check
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw unauthorized();
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);
    if (!payload) {
      throw tokenExpired();
    }

    const session = sessions.get(token);
    if (!session) {
      throw unauthorized();
    }

    const user = users.get(session.userId);
    if (!user) {
      throw unauthorized();
    }

    // Validate draft body
    const { draft } = req.body as SubmitOnboardingRequest;
    const fieldErrors: FieldErrors = {};

    if (!draft) {
      fieldErrors.draft = 'Draft is required';
    } else {
      // Profile validation
      if (!draft.profile?.fullName) fieldErrors['profile.fullName'] = 'Full name is required';
      if (!draft.profile?.dateOfBirth) fieldErrors['profile.dateOfBirth'] = 'Date of birth is required';
      if (!draft.profile?.nationality) fieldErrors['profile.nationality'] = 'Nationality is required';

      // Document validation
      if (!draft.document?.documentType) fieldErrors['document.documentType'] = 'Document type is required';
      if (!draft.document?.documentNumber) fieldErrors['document.documentNumber'] = 'Document number is required';

      // Address validation
      if (!draft.address?.addressLine1) fieldErrors['address.addressLine1'] = 'Address line 1 is required';
      if (!draft.address?.city) fieldErrors['address.city'] = 'City is required';
      if (!draft.address?.country) fieldErrors['address.country'] = 'Country is required';

      // Consents validation
      if (!draft.consents?.termsAccepted) fieldErrors['consents.termsAccepted'] = 'Terms must be accepted';
    }

    if (Object.keys(fieldErrors).length > 0) {
      throw validationError(fieldErrors);
    }

    // Generate submission
    const submissionId = generateSubmissionId();

    // Set verification status to IN_PROGRESS
    verificationStatuses.set(session.userId, {
      status: 'IN_PROGRESS',
      updatedAt: new Date().toISOString(),
      details: { reasons: [] },
    });

    res.status(201).json({
      submissionId,
      status: 'RECEIVED' as const,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
