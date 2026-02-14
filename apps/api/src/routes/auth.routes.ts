import { Router, Request, Response, NextFunction } from 'express';
import { LoginRequest, RefreshRequest, UserResponse, SessionResponse } from '../types';
import { findUserByEmail, sessions, refreshTokens } from '../store/in-memory.store';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/tokens';
import { invalidCredentials, invalidRefreshToken, validationError } from '../utils/errors';

const router = Router();

// POST /v1/auth/login
router.post('/login', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body as LoginRequest;

    // Validate required fields
    const fieldErrors: Record<string, string> = {};
    if (!email) fieldErrors.email = 'Email is required';
    if (!password) fieldErrors.password = 'Password is required';
    if (Object.keys(fieldErrors).length > 0) {
      throw validationError(fieldErrors);
    }

    // Find user
    const user = findUserByEmail(email);
    if (!user || user.password !== password) {
      throw invalidCredentials();
    }

    // Generate tokens
    const access = generateAccessToken(user.id);
    const refresh = generateRefreshToken(user.id);

    // Store session
    sessions.set(access.token, {
      accessToken: access.token,
      refreshToken: refresh.token,
      expiresAt: access.expiresAt,
      userId: user.id,
    });
    refreshTokens.set(refresh.token, access.token);

    // Build response (omit password)
    const userResponse: UserResponse = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
    };
    const sessionResponse: SessionResponse = {
      accessToken: access.token,
      refreshToken: refresh.token,
      expiresAt: access.expiresAt,
    };

    res.json({ user: userResponse, session: sessionResponse });
  } catch (err) {
    next(err);
  }
});

// POST /v1/auth/refresh
router.post('/refresh', (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken: refreshTokenValue } = req.body as RefreshRequest;

    if (!refreshTokenValue) {
      throw validationError({ refreshToken: 'Refresh token is required' });
    }

    // Verify the JWT refresh token
    const payload = verifyRefreshToken(refreshTokenValue);
    if (!payload) {
      throw invalidRefreshToken();
    }

    // Check if refresh token is tracked
    const oldAccessToken = refreshTokens.get(refreshTokenValue);
    if (!oldAccessToken) {
      throw invalidRefreshToken();
    }

    // Clean up old tokens
    sessions.delete(oldAccessToken);
    refreshTokens.delete(refreshTokenValue);

    // Generate new tokens
    const newAccess = generateAccessToken(payload.userId);
    const newRefresh = generateRefreshToken(payload.userId);

    // Store new session
    sessions.set(newAccess.token, {
      accessToken: newAccess.token,
      refreshToken: newRefresh.token,
      expiresAt: newAccess.expiresAt,
      userId: payload.userId,
    });
    refreshTokens.set(newRefresh.token, newAccess.token);

    const sessionResponse: SessionResponse = {
      accessToken: newAccess.token,
      refreshToken: newRefresh.token,
      expiresAt: newAccess.expiresAt,
    };

    res.json({ session: sessionResponse });
  } catch (err) {
    next(err);
  }
});

export default router;
