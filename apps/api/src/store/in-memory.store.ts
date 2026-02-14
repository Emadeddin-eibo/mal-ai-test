import { User, Session, VerificationStatus } from '../types';

// === Users ===
export const users = new Map<string, User>();

// === Sessions (keyed by accessToken) ===
export const sessions = new Map<string, Session>();

// === Refresh tokens → accessToken mapping ===
export const refreshTokens = new Map<string, string>();

// === Verification statuses (keyed by userId) ===
export const verificationStatuses = new Map<string, VerificationStatus>();

// === Seed data ===
const seedUser: User = {
  id: 'USR-001',
  email: 'jane.doe@example.com',
  fullName: 'Jane Doe',
  password: 'password123',
};

users.set(seedUser.id, seedUser);

// === Helper: find user by email ===
export function findUserByEmail(email: string): User | undefined {
  for (const user of users.values()) {
    if (user.email === email) return user;
  }
  return undefined;
}

// === Reset store (for tests) ===
export function resetStore(): void {
  users.clear();
  sessions.clear();
  refreshTokens.clear();
  verificationStatuses.clear();

  // Re-seed
  users.set(seedUser.id, seedUser);
}
