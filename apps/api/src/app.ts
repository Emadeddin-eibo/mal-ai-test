import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import onboardingRoutes from './routes/onboarding.routes';
import verificationRoutes from './routes/verification.routes';
import { errorHandler } from './middleware/error-handler';

export function createApp() {
  const app = express();

  app.use(express.json());
  app.use(cors());

  // Routes
  app.use('/v1/auth', authRoutes);
  app.use('/v1', userRoutes);
  app.use('/v1/onboarding', onboardingRoutes);
  app.use('/v1/verification', verificationRoutes);

  // Global error handler (must be after routes)
  app.use(errorHandler);

  return app;
}
