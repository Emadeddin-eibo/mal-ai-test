import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

// Secret keys — fine for dev/in-memory usage
const ACCESS_SECRET = 'ekyc-access-secret-dev';
const REFRESH_SECRET = 'ekyc-refresh-secret-dev';

const ACCESS_TOKEN_EXPIRY_MINUTES = 5;
const REFRESH_TOKEN_EXPIRY_DAYS = 1;

export interface JwtPayload {
  userId: string;
  type: 'access' | 'refresh';
  jti: string; // unique token id for revocation
}

export function generateAccessToken(userId: string): { token: string; expiresAt: string; jti: string } {
  const jti = uuidv4();
  const expiresAt = getExpiresAt(ACCESS_TOKEN_EXPIRY_MINUTES);
  const token = jwt.sign(
    { userId, type: 'access', jti } as JwtPayload,
    ACCESS_SECRET,
    { expiresIn: `${ACCESS_TOKEN_EXPIRY_MINUTES}m` }
  );
  return { token, expiresAt, jti };
}

export function generateRefreshToken(userId: string): { token: string; jti: string } {
  const jti = uuidv4();
  const token = jwt.sign(
    { userId, type: 'refresh', jti } as JwtPayload,
    REFRESH_SECRET,
    { expiresIn: `${REFRESH_TOKEN_EXPIRY_DAYS}d` }
  );
  return { token, jti };
}

export function verifyAccessToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, ACCESS_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, REFRESH_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

export function getExpiresAt(minutes: number): string {
  return new Date(Date.now() + minutes * 60 * 1000).toISOString();
}

export function isExpired(expiresAt: string): boolean {
  return new Date(expiresAt).getTime() < Date.now();
}
