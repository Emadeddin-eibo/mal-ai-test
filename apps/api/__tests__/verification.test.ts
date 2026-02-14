import request from 'supertest';
import { createApp } from '../src/app';
import { verificationStatuses } from '../src/store/in-memory.store';

const app = createApp();

describe('Verification API', () => {
  let accessToken: string;
  const userId = 'USR-001';

  beforeEach(async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });
    accessToken = login.body.session.accessToken;

    // Clear verification status
    verificationStatuses.delete(userId);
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
      verificationStatuses.set(userId, {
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
      verificationStatuses.set(userId, {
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
      const res = await request(app).post('/v1/verification/process');

      expect(res.status).toBe(401);
    });
  });
});
