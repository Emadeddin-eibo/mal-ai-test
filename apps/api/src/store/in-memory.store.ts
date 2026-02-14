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
const seedUsers: User[] = [
  {
    id: 'USR-001',
    email: 'jane.doe@example.com',
    fullName: 'Jane Doe',
    password: 'password123',
  },
  {
    id: 'USR-002',
    email: 'emad@mail.com',
    fullName: 'Emad',
    password: 'password123',
  },
];

for (const user of seedUsers) {
  users.set(user.id, user);
}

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
  for (const user of seedUsers) {
    users.set(user.id, user);
  }
}
