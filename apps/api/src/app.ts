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
