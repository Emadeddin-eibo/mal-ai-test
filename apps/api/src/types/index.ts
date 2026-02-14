// === User ===
export interface User {
  id: string;
  email: string;
  fullName: string;
  password: string; // stored in-memory only, never returned in responses
}

export type UserResponse = Omit<User, 'password'>;

// === Session ===
export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: string; // ISO 8601
  userId: string;
}

export interface SessionResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

// === Auth ===
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: UserResponse;
  session: SessionResponse;
}

export interface RefreshRequest {
  refreshToken: string;
}

// === Onboarding ===
export interface OnboardingProfile {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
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

export interface SubmitOnboardingRequest {
  draft: OnboardingDraft;
}

export interface SubmitOnboardingResponse {
  submissionId: string;
  status: 'RECEIVED';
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

// === Errors ===
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'TOKEN_EXPIRED'
  | 'INVALID_REFRESH_TOKEN'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR';

export interface FieldErrors {
  [field: string]: string;
}

export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details?: {
      fieldErrors?: FieldErrors;
    };
  };
}
