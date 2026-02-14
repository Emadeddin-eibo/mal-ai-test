import request from 'supertest';
import { createApp } from '../src/app';
import { resetStore } from '../src/store/in-memory.store';

const app = createApp();

beforeEach(() => {
  resetStore();
});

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

    it('should return 400 on missing fields', async () => {
      const res = await request(app)
        .post('/v1/auth/login')
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(res.body.error.details.fieldErrors).toHaveProperty('email');
      expect(res.body.error.details.fieldErrors).toHaveProperty('password');
    });
  });

  describe('POST /v1/auth/refresh', () => {
    it('should return new session on valid refresh token', async () => {
      // Login first
      const login = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'jane.doe@example.com', password: 'password123' });

      const res = await request(app)
        .post('/v1/auth/refresh')
        .send({ refreshToken: login.body.session.refreshToken });

      expect(res.status).toBe(200);
      expect(res.body.session).toHaveProperty('accessToken');
      expect(res.body.session).toHaveProperty('refreshToken');
      expect(res.body.session.accessToken).not.toBe(login.body.session.accessToken);
    });

    it('should return 401 on invalid refresh token', async () => {
      const res = await request(app)
        .post('/v1/auth/refresh')
        .send({ refreshToken: 'invalid-token' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_REFRESH_TOKEN');
    });
  });

  describe('GET /v1/me', () => {
    it('should return current user with valid token', async () => {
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
        fullName: 'Jane Doe',
      });
      expect(res.body).not.toHaveProperty('password');
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/v1/me');
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    });
  });
});

describe('Onboarding API', () => {
  const validDraft = {
    draft: {
      profile: {
        fullName: 'Jane Doe',
        dateOfBirth: '1990-01-15',
        nationality: 'US',
      },
      document: {
        documentType: 'PASSPORT',
        documentNumber: 'X12345678',
      },
      address: {
        addressLine1: '123 Main St',
        city: 'New York',
        country: 'US',
      },
      consents: {
        termsAccepted: true,
      },
    },
  };

  it('should submit onboarding successfully', async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${login.body.session.accessToken}`)
      .send(validDraft);

    expect(res.status).toBe(201);
    expect(res.body.submissionId).toMatch(/^SUB-/);
    expect(res.body.status).toBe('RECEIVED');
  });

  it('should return validation errors on invalid draft', async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${login.body.session.accessToken}`)
      .send({ draft: {} });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.fieldErrors['profile.fullName']).toBeDefined();
  });
});

describe('Verification API', () => {
  it('should return NOT_STARTED when no submission', async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    const res = await request(app)
      .get('/v1/verification/status')
      .set('Authorization', `Bearer ${login.body.session.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('NOT_STARTED');
  });

  it('should return IN_PROGRESS after onboarding submit', async () => {
    const login = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    // Submit onboarding first
    await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${login.body.session.accessToken}`)
      .send({
        draft: {
          profile: { fullName: 'Jane Doe', dateOfBirth: '1990-01-15', nationality: 'US' },
          document: { documentType: 'PASSPORT', documentNumber: 'X12345678' },
          address: { addressLine1: '123 Main St', city: 'New York', country: 'US' },
          consents: { termsAccepted: true },
        },
      });

    const res = await request(app)
      .get('/v1/verification/status')
      .set('Authorization', `Bearer ${login.body.session.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('IN_PROGRESS');
  });
});
