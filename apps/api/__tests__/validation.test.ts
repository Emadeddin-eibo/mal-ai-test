import request from 'supertest';
import { createApp } from '../src/app';
import { resetStore } from '../src/store/in-memory.store';

const app = createApp();

beforeEach(() => {
  resetStore();
});

describe('Submit Validation', () => {
  let accessToken: string;

  beforeEach(async () => {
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
    // Zod reports missing sub-objects at the parent level
    expect(res.body.error.details.fieldErrors['profile']).toBeDefined();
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
    // Use bracket notation — keys contain literal dots
    expect(errors['document.documentType']).toBeDefined();
    expect(errors['document.documentNumber']).toBeDefined();
    expect(errors['address.addressLine1']).toBeDefined();
    expect(errors['consents.termsAccepted']).toBeDefined();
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

    expect(res.status).toBe(201);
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
