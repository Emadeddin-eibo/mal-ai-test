// === User (no password on mobile side) ===
export interface User {
  id: string;
  email: string;
  fullName: string;
}

export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export type AuthStatus = 'logged_out' | 'logging_in' | 'logged_in' | 'refreshing' | 'expired';

export type ThemeMode = 'light' | 'dark';

// === Auth ===
export interface LoginResponse {
  user: User;
  session: Session;
}

export interface SessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

// === Onboarding ===
export interface OnboardingProfile {
  fullName: string;
  dateOfBirth: string;
  nationality: string;
}

export interface OnboardingDocument {
  documentType: 'PASSPORT' | 'NATIONAL_ID' | 'DRIVERS_LICENSE';
  documentNumber: string;
}

export interface OnboardingAddress {
  addressLine1: string;
  city: string;
  country: string;
}

export interface OnboardingConsents {
  termsAccepted: boolean;
}

export interface OnboardingDraft {
  profile: OnboardingProfile;
  document: OnboardingDocument;
  address: OnboardingAddress;
  consents: OnboardingConsents;
}

// === Verification ===
export type VerificationStatusType =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'APPROVED'
  | 'REJECTED'
  | 'MANUAL_REVIEW';

export interface VerificationStatus {
  status: VerificationStatusType;
  updatedAt: string;
  details: {
    reasons: string[];
  };
}

export type SubmissionStatus = 'idle' | 'submitting' | 'success' | 'error';

// === API Error ===
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: { fieldErrors?: Record<string, string> };
  };
}
