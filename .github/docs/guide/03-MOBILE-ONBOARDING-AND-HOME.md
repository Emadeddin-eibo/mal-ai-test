# Guide 3: Mobile Onboarding + Home — Core E2E Flow

> **Milestone**: M1 — Core End-to-End Flow  
> **Estimated Time**: ~12 min  
> **Commit Message**: `feat: onboarding flow, home screen with status, draft persistence`  
> **Depends On**: Guide 1 (API running), Guide 2 (auth, nav, theming, stores ready)

---

## Goals

- Implement the **full 5-step onboarding flow** (Profile → Document → Address → Consents → Review & Submit)
- Build the **Home screen** with real `/me` and `/verification/status` data
- Implement the **Onboarding Zustand store** with AsyncStorage persistence (draft + currentStep)
- Implement the **Verification Zustand store** with loading/error handling
- Wire **React Hook Form** per step with **global ↔ local state sync**
- Handle **submit flow**: loading → success/error, clear draft only on success
- Write mobile test: onboarding draft updates + step progression
- **Completes Milestone 1** — full E2E flow working

---

## Pre-requisites

- Guide 1: API runs, all endpoints responding
- Guide 2: Auth + theme stores, login, navigation, Axios, UI components

---

## Decision Points (ASK BEFORE CODING)

> These must be answered before implementation begins.

1. **Step navigation UX**: Should steps use a progress indicator (e.g., "Step 2 of 5" header bar with dots) or a simple "Step X" text? Recommend: minimal dot indicator at top + "Step X of 5" subtitle.
2. **Draft clearing on logout**: Spec says "draft should be preserved unless you intentionally clear it." Should we keep draft across logouts so the same email user can resume? Or clear on logout? Recommend: **preserve** (keyed by userId in storage).
3. **Review screen style**: Show all submitted data in a read-only summary card layout (label: value pairs), or an editable accordion? Recommend: read-only card sections with "Edit" links per section that navigate back to that step.
4. **Submit success UX**: After successful submit, navigate to Home automatically and show a success toast/banner, or show a success screen first? Recommend: brief success screen ("Submission received!") with "Go to Home" button.

---

## Architecture Overview

```
apps/mobile/
├── app/
│   └── (app)/
│       ├── index.tsx                    # Home (real data)
│       └── onboarding/
│           ├── _layout.tsx              # Onboarding stack + progress header
│           ├── index.tsx                # Redirects to current step
│           ├── profile.tsx              # Step 1: Profile
│           ├── document.tsx             # Step 2: Document
│           ├── address.tsx              # Step 3: Address
│           ├── consents.tsx             # Step 4: Consents
│           ├── review.tsx               # Step 5: Review & Submit
│           └── success.tsx              # Submission success screen
├── src/
│   ├── stores/
│   │   ├── onboarding.store.ts          # Full implementation (was skeleton)
│   │   └── verification.store.ts        # Full implementation (was skeleton)
│   ├── services/
│   │   ├── onboarding.service.ts        # Submit API call
│   │   └── verification.service.ts      # Get status API call
│   ├── components/
│   │   ├── onboarding/
│   │   │   ├── StepProgressBar.tsx      # Dot progress indicator
│   │   │   ├── StepContainer.tsx        # Shared step layout
│   │   │   └── ReviewSection.tsx        # Read-only section for review
│   │   └── home/
│   │       ├── StatusCard.tsx           # Verification status display
│   │       └── UserGreeting.tsx         # Welcome + user info
│   └── constants/
│       └── onboarding.ts               # Step config, labels, validation rules
└── __tests__/
    └── onboarding.store.test.ts         # Draft update + step progression test
```

---

## Step-by-Step Implementation

### Step 1: Onboarding Constants

**`apps/mobile/src/constants/onboarding.ts`:**

```typescript
export const ONBOARDING_STEPS = [
  { key: 'profile', label: 'Profile', route: 'profile' },
  { key: 'document', label: 'Document', route: 'document' },
  { key: 'address', label: 'Address', route: 'address' },
  { key: 'consents', label: 'Consents', route: 'consents' },
  { key: 'review', label: 'Review', route: 'review' },
] as const;

export const TOTAL_STEPS = ONBOARDING_STEPS.length;

export const DOCUMENT_TYPES = [
  { label: 'Passport', value: 'PASSPORT' },
  { label: 'National ID', value: 'NATIONAL_ID' },
  { label: 'Driver\'s License', value: 'DRIVERS_LICENSE' },
] as const;

// Country list (minimal for now)
export const COUNTRIES = [
  { label: 'United States', value: 'US' },
  { label: 'United Kingdom', value: 'GB' },
  { label: 'France', value: 'FR' },
  { label: 'Germany', value: 'DE' },
  { label: 'Canada', value: 'CA' },
] as const;
```

### Step 2: API Services

**`apps/mobile/src/services/onboarding.service.ts`:**

```typescript
import { api } from './api';
import { OnboardingDraft, SubmitOnboardingResponse } from '../types';

export const onboardingService = {
  submit: async (draft: OnboardingDraft): Promise<SubmitOnboardingResponse> => {
    const { data } = await api.post('/v1/onboarding/submit', { draft });
    return data;
  },
};
```

**`apps/mobile/src/services/verification.service.ts`:**

```typescript
import { api } from './api';
import { VerificationStatus } from '../types';

export const verificationService = {
  getStatus: async (): Promise<VerificationStatus> => {
    const { data } = await api.get('/v1/verification/status');
    return data;
  },
};
```

### Step 3: Onboarding Store (Full Implementation)

**`apps/mobile/src/stores/onboarding.store.ts`:**

Replace the skeleton from Guide 2 with full implementation.

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingDraft, SubmissionStatus } from '../types';
import { onboardingService } from '../services/onboarding.service';

const EMPTY_DRAFT: OnboardingDraft = {
  profile: { fullName: '', dateOfBirth: '', nationality: '' },
  document: { documentType: 'PASSPORT', documentNumber: '' },
  address: { addressLine1: '', city: '', country: '' },
  consents: { termsAccepted: false },
};

interface OnboardingState {
  // State
  draft: OnboardingDraft;
  currentStep: number;
  submissionStatus: SubmissionStatus;
  submissionError: string | null;

  // Actions
  updateProfile: (data: Partial<OnboardingDraft['profile']>) => void;
  updateDocument: (data: Partial<OnboardingDraft['document']>) => void;
  updateAddress: (data: Partial<OnboardingDraft['address']>) => void;
  updateConsents: (data: Partial<OnboardingDraft['consents']>) => void;
  setStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  submit: () => Promise<void>;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      draft: { ...EMPTY_DRAFT },
      currentStep: 0,
      submissionStatus: 'idle',
      submissionError: null,

      updateProfile: (data) =>
        set((s) => ({
          draft: { ...s.draft, profile: { ...s.draft.profile, ...data } },
        })),

      updateDocument: (data) =>
        set((s) => ({
          draft: { ...s.draft, document: { ...s.draft.document, ...data } },
        })),

      updateAddress: (data) =>
        set((s) => ({
          draft: { ...s.draft, address: { ...s.draft.address, ...data } },
        })),

      updateConsents: (data) =>
        set((s) => ({
          draft: { ...s.draft, consents: { ...s.draft.consents, ...data } },
        })),

      setStep: (step) => set({ currentStep: step }),
      nextStep: () => set((s) => ({ currentStep: Math.min(s.currentStep + 1, 4) })),
      prevStep: () => set((s) => ({ currentStep: Math.max(s.currentStep - 1, 0) })),

      submit: async () => {
        set({ submissionStatus: 'submitting', submissionError: null });
        try {
          await onboardingService.submit(get().draft);
          set({
            submissionStatus: 'success',
            draft: { ...EMPTY_DRAFT },
            currentStep: 0,
          });
        } catch (error: any) {
          const message =
            error?.response?.data?.error?.message || 'Submission failed';
          set({ submissionStatus: 'error', submissionError: message });
          throw error; // re-throw so UI can handle field errors
        }
      },

      reset: () =>
        set({
          draft: { ...EMPTY_DRAFT },
          currentStep: 0,
          submissionStatus: 'idle',
          submissionError: null,
        }),
    }),
    {
      name: 'onboarding-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        draft: state.draft,
        currentStep: state.currentStep,
      }),
      // Only persist draft + currentStep, not submission state
    }
  )
);
```

**Key design decisions:**
- Draft persisted to AsyncStorage → survives restart, theme change, navigation
- `submissionStatus` not persisted → always starts as `idle`
- Draft cleared **only on successful submit** (per spec)
- Draft preserved on logout (persisted independently of auth state)
- Each section updater merges partial data → granular updates from forms

### Step 4: Verification Store (Full Implementation)

**`apps/mobile/src/stores/verification.store.ts`:**

```typescript
import { create } from 'zustand';
import { VerificationStatus } from '../types';
import { verificationService } from '../services/verification.service';

interface VerificationState {
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;

  fetchStatus: () => Promise<void>;
  clear: () => void;
}

export const useVerificationStore = create<VerificationState>()((set) => ({
  status: null,
  isLoading: false,
  error: null,

  fetchStatus: async () => {
    set({ isLoading: true, error: null });
    try {
      const status = await verificationService.getStatus();
      set({ status, isLoading: false });
    } catch (error: any) {
      set({
        error: error?.response?.data?.error?.message || 'Failed to fetch status',
        isLoading: false,
      });
    }
  },

  clear: () => set({ status: null, isLoading: false, error: null }),
}));
```

### Step 5: Onboarding Components

#### 5a. Step Progress Bar

**`apps/mobile/src/components/onboarding/StepProgressBar.tsx`:**

```typescript
// Horizontal dot indicator
// Props: currentStep: number, totalSteps: number
// Renders: row of dots, active dot highlighted with primary color
// Below dots: "Step {current + 1} of {total}" text
// Themed colors from useTheme()

interface StepProgressBarProps {
  currentStep: number;
  totalSteps: number;
}

export function StepProgressBar({ currentStep, totalSteps }: StepProgressBarProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.dots}>
        {Array.from({ length: totalSteps }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                backgroundColor:
                  i <= currentStep ? theme.colors.primary : theme.colors.border,
              },
            ]}
          />
        ))}
      </View>
      <Text style={{ color: theme.colors.textSecondary, ...theme.typography.caption }}>
        Step {currentStep + 1} of {totalSteps}
      </Text>
    </View>
  );
}
```

#### 5b. Step Container

**`apps/mobile/src/components/onboarding/StepContainer.tsx`:**

```typescript
// Wraps each onboarding step screen
// Props: title, subtitle, children, onNext, onBack, nextLabel, isLoading
// Layout: title at top, scrollable content, buttons at bottom

interface StepContainerProps {
  title: string;
  children: React.ReactNode;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  isLoading?: boolean;
  isNextDisabled?: boolean;
}
```

#### 5c. Review Section

**`apps/mobile/src/components/onboarding/ReviewSection.tsx`:**

```typescript
// Read-only card displaying a section of the draft
// Props: title, fields (label-value pairs), onEdit callback
// Renders: card with section title, field rows, "Edit" link

interface ReviewSectionProps {
  title: string;
  fields: { label: string; value: string }[];
  onEdit: () => void;
}
```

### Step 6: Home Screen Components

#### 6a. Status Card

**`apps/mobile/src/components/home/StatusCard.tsx`:**

```typescript
// Displays verification status in a themed card
// Status-specific: color, icon, label
// NOT_STARTED → gray, "Start your verification"
// IN_PROGRESS → blue/primary, "Under review"
// APPROVED → green, "Verified"
// REJECTED → red, "Verification failed"
// MANUAL_REVIEW → amber, "Under manual review"

const STATUS_CONFIG: Record<VerificationStatusType, StatusDisplay> = {
  NOT_STARTED: { label: 'Not Started', color: 'textSecondary', description: 'Start your verification to get approved' },
  IN_PROGRESS: { label: 'Under Review', color: 'primary', description: 'Your submission is being processed' },
  APPROVED: { label: 'Verified', color: 'success', description: 'Your identity has been verified' },
  REJECTED: { label: 'Rejected', color: 'error', description: 'Your verification was not approved' },
  MANUAL_REVIEW: { label: 'Manual Review', color: 'primary', description: 'Your submission needs manual review' },
};
```

#### 6b. User Greeting

**`apps/mobile/src/components/home/UserGreeting.tsx`:**

```typescript
// Shows "Welcome back," + user's full name
// Clean, large typography
// Reads from auth store
```

### Step 7: Onboarding Layout + Navigation

**`apps/mobile/app/(app)/onboarding/_layout.tsx`:**

```typescript
export default function OnboardingLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="document" options={{ title: 'Document' }} />
      <Stack.Screen name="address" options={{ title: 'Address' }} />
      <Stack.Screen name="consents" options={{ title: 'Consents' }} />
      <Stack.Screen name="review" options={{ title: 'Review' }} />
      <Stack.Screen name="success" options={{ headerShown: false }} />
    </Stack>
  );
}
```

**`apps/mobile/app/(app)/onboarding/index.tsx`:**

```typescript
// Redirect to current step based on store
export default function OnboardingIndex() {
  const { currentStep } = useOnboardingStore();
  const stepRoute = ONBOARDING_STEPS[currentStep].route;

  return <Redirect href={`/(app)/onboarding/${stepRoute}`} />;
}
```

### Step 8: Step 1 — Profile Screen

**`apps/mobile/app/(app)/onboarding/profile.tsx`:**

```typescript
export default function ProfileStep() {
  const { draft, updateProfile, nextStep } = useOnboardingStore();
  const theme = useTheme();

  const { control, handleSubmit, formState: { errors } } = useForm({
    defaultValues: draft.profile,
  });

  const onNext = handleSubmit((data) => {
    updateProfile(data);  // sync local → global
    nextStep();
    router.push('/(app)/onboarding/document');
  });

  return (
    <StepContainer title="Personal Information" onNext={onNext}>
      <StepProgressBar currentStep={0} totalSteps={5} />

      <Controller
        control={control}
        name="fullName"
        rules={{ required: 'Full name is required' }}
        render={({ field }) => (
          <TextInput
            label="Full Name"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.fullName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="dateOfBirth"
        rules={{ required: 'Date of birth is required' }}
        render={({ field }) => (
          <TextInput
            label="Date of Birth"
            placeholder="YYYY-MM-DD"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.dateOfBirth?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="nationality"
        rules={{ required: 'Nationality is required' }}
        render={({ field }) => (
          <TextInput
            label="Nationality"
            placeholder="e.g., US"
            value={field.value}
            onChangeText={field.onChange}
            error={errors.nationality?.message}
          />
        )}
      />
    </StepContainer>
  );
}
```

**Global ↔ Local sync pattern** (used in all step screens):
1. `defaultValues` populated from Zustand store (`draft.profile`)
2. On form submit (Next), data written to Zustand store (`updateProfile(data)`)
3. Zustand persist middleware auto-saves to AsyncStorage
4. If user navigates back, `defaultValues` re-reads from store → data preserved

### Step 9: Step 2 — Document Screen

**`apps/mobile/app/(app)/onboarding/document.tsx`:**

```typescript
// Same pattern as Profile:
// - useForm with defaultValues from draft.document
// - Controller for documentType (picker/select from DOCUMENT_TYPES)
// - Controller for documentNumber (text input)
// - onNext → updateDocument(data) + nextStep() + router.push('address')
// - onBack → prevStep() + router.back()
// - StepProgressBar currentStep={1}
```

**Fields:**
- Document Type: picker/dropdown with PASSPORT, NATIONAL_ID, DRIVERS_LICENSE
- Document Number: text input

### Step 10: Step 3 — Address Screen

**`apps/mobile/app/(app)/onboarding/address.tsx`:**

```typescript
// Same pattern:
// - Fields: addressLine1, city, country (picker from COUNTRIES)
// - onNext → updateAddress(data) + nextStep() + router.push('consents')
// - StepProgressBar currentStep={2}
```

**Fields:**
- Address Line 1: text input
- City: text input
- Country: picker/dropdown from COUNTRIES list

### Step 11: Step 4 — Consents Screen

**`apps/mobile/app/(app)/onboarding/consents.tsx`:**

```typescript
export default function ConsentsStep() {
  const { draft, updateConsents, nextStep, prevStep } = useOnboardingStore();

  const { control, handleSubmit } = useForm({
    defaultValues: draft.consents,
  });

  const onNext = handleSubmit((data) => {
    updateConsents(data);
    nextStep();
    router.push('/(app)/onboarding/review');
  });

  return (
    <StepContainer title="Terms & Conditions" onNext={onNext} onBack={() => { prevStep(); router.back(); }}>
      <StepProgressBar currentStep={3} totalSteps={5} />

      {/* Terms text / summary */}
      <Text style={...}>
        By proceeding, you agree to our Terms of Service and Privacy Policy.
        Your information will be used solely for identity verification purposes.
      </Text>

      <Controller
        control={control}
        name="termsAccepted"
        rules={{ validate: (v) => v === true || 'You must accept the terms' }}
        render={({ field }) => (
          <View style={styles.checkboxRow}>
            <Switch value={field.value} onValueChange={field.onChange} />
            <Text>I accept the Terms of Service</Text>
          </View>
        )}
      />
    </StepContainer>
  );
}
```

### Step 12: Step 5 — Review & Submit Screen

**`apps/mobile/app/(app)/onboarding/review.tsx`:**

```typescript
export default function ReviewStep() {
  const { draft, submit, submissionStatus, submissionError, setStep } = useOnboardingStore();
  const theme = useTheme();

  const handleSubmit = async () => {
    try {
      await submit();
      router.replace('/(app)/onboarding/success');
    } catch (error: any) {
      // If field errors, show alert with details
      const fieldErrors = error?.response?.data?.error?.details?.fieldErrors;
      if (fieldErrors) {
        Alert.alert('Validation Error', Object.values(fieldErrors).join('\n'));
      }
    }
  };

  const handleEdit = (stepIndex: number) => {
    setStep(stepIndex);
    const route = ONBOARDING_STEPS[stepIndex].route;
    router.push(`/(app)/onboarding/${route}`);
  };

  return (
    <StepContainer
      title="Review Your Information"
      onNext={handleSubmit}
      nextLabel="Submit"
      isLoading={submissionStatus === 'submitting'}
      onBack={() => { setStep(3); router.back(); }}
    >
      <StepProgressBar currentStep={4} totalSteps={5} />

      {submissionError && (
        <ErrorBanner message={submissionError} />
      )}

      <ReviewSection
        title="Profile"
        fields={[
          { label: 'Full Name', value: draft.profile.fullName },
          { label: 'Date of Birth', value: draft.profile.dateOfBirth },
          { label: 'Nationality', value: draft.profile.nationality },
        ]}
        onEdit={() => handleEdit(0)}
      />

      <ReviewSection
        title="Document"
        fields={[
          { label: 'Type', value: draft.document.documentType },
          { label: 'Number', value: draft.document.documentNumber },
        ]}
        onEdit={() => handleEdit(1)}
      />

      <ReviewSection
        title="Address"
        fields={[
          { label: 'Address', value: draft.address.addressLine1 },
          { label: 'City', value: draft.address.city },
          { label: 'Country', value: draft.address.country },
        ]}
        onEdit={() => handleEdit(2)}
      />

      <ReviewSection
        title="Consents"
        fields={[
          { label: 'Terms Accepted', value: draft.consents.termsAccepted ? 'Yes' : 'No' },
        ]}
        onEdit={() => handleEdit(3)}
      />
    </StepContainer>
  );
}
```

### Step 13: Success Screen

**`apps/mobile/app/(app)/onboarding/success.tsx`:**

```typescript
export default function SuccessScreen() {
  const theme = useTheme();

  return (
    <ScreenContainer style={styles.center}>
      {/* Success icon (checkmark circle) */}
      <View style={[styles.iconCircle, { backgroundColor: theme.colors.success }]}>
        <Text style={styles.checkmark}>✓</Text>
      </View>

      <Text style={[theme.typography.h2, { color: theme.colors.text, marginTop: 24 }]}>
        Submission Received!
      </Text>

      <Text style={[theme.typography.body, { color: theme.colors.textSecondary, marginTop: 8, textAlign: 'center' }]}>
        Your onboarding submission is being reviewed. You can check the status on your home screen.
      </Text>

      <Button
        title="Go to Home"
        onPress={() => router.replace('/(app)')}
        style={{ marginTop: 32 }}
      />
    </ScreenContainer>
  );
}
```

### Step 14: Home Screen (Full Implementation)

**`apps/mobile/app/(app)/index.tsx`:**

Replace the placeholder from Guide 2.

```typescript
export default function HomeScreen() {
  const { user } = useAuthStore();
  const { status, isLoading, error, fetchStatus } = useVerificationStore();
  const { currentStep, draft } = useOnboardingStore();
  const theme = useTheme();

  // Fetch verification status on mount
  useEffect(() => {
    fetchStatus();
  }, []);

  const hasInProgressDraft = currentStep > 0 || draft.profile.fullName !== '';

  const handleStartOnboarding = () => {
    router.push('/(app)/onboarding');
  };

  return (
    <ScreenContainer>
      <UserGreeting name={user?.fullName || 'User'} />

      {/* Verification Status Card */}
      {isLoading ? (
        <ActivityIndicator color={theme.colors.primary} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={fetchStatus} />
      ) : (
        <StatusCard status={status?.status || 'NOT_STARTED'} updatedAt={status?.updatedAt} />
      )}

      {/* Onboarding CTA */}
      {(status?.status === 'NOT_STARTED' || !status) && (
        <Button
          title={hasInProgressDraft ? 'Resume Verification' : 'Start Verification'}
          onPress={handleStartOnboarding}
          style={{ marginTop: 24 }}
        />
      )}

      {status?.status === 'REJECTED' && (
        <Button
          title="Retry Verification"
          onPress={handleStartOnboarding}
          style={{ marginTop: 24 }}
        />
      )}
    </ScreenContainer>
  );
}
```

### Step 15: Write Mobile Test

**`apps/mobile/__tests__/onboarding.store.test.ts`:**

```typescript
import { useOnboardingStore } from '../src/stores/onboarding.store';

// Mock AsyncStorage for persist middleware
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
  removeItem: jest.fn(() => Promise.resolve()),
}));

describe('Onboarding Store', () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
  });

  describe('Draft Updates', () => {
    it('should update profile data in draft', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '1990-05-15' });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('Jane Doe');
      expect(updated.draft.profile.dateOfBirth).toBe('1990-05-15');
    });

    it('should partially update without losing other fields', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '1990-05-15', nationality: 'US' });
      store.updateProfile({ fullName: 'Jane Smith' });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('Jane Smith');
      expect(updated.draft.profile.dateOfBirth).toBe('1990-05-15'); // preserved
      expect(updated.draft.profile.nationality).toBe('US'); // preserved
    });

    it('should update document, address, and consents independently', () => {
      const store = useOnboardingStore.getState();

      store.updateDocument({ documentType: 'PASSPORT', documentNumber: 'P123' });
      store.updateAddress({ addressLine1: '123 Main St', city: 'Springfield', country: 'US' });
      store.updateConsents({ termsAccepted: true });

      const updated = useOnboardingStore.getState();
      expect(updated.draft.document.documentNumber).toBe('P123');
      expect(updated.draft.address.city).toBe('Springfield');
      expect(updated.draft.consents.termsAccepted).toBe(true);
    });
  });

  describe('Step Progression', () => {
    it('should start at step 0', () => {
      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should advance step with nextStep()', () => {
      const store = useOnboardingStore.getState();

      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(1);

      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(2);
    });

    it('should not exceed max step (4)', () => {
      const store = useOnboardingStore.getState();

      for (let i = 0; i < 10; i++) store.nextStep();

      expect(useOnboardingStore.getState().currentStep).toBe(4);
    });

    it('should go back with prevStep()', () => {
      const store = useOnboardingStore.getState();

      store.setStep(3);
      store.prevStep();

      expect(useOnboardingStore.getState().currentStep).toBe(2);
    });

    it('should not go below step 0', () => {
      const store = useOnboardingStore.getState();

      store.prevStep();
      store.prevStep();

      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should jump to specific step with setStep()', () => {
      useOnboardingStore.getState().setStep(3);
      expect(useOnboardingStore.getState().currentStep).toBe(3);
    });
  });

  describe('Reset', () => {
    it('should reset draft and step to initial state', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe' });
      store.setStep(3);
      store.reset();

      const updated = useOnboardingStore.getState();
      expect(updated.draft.profile.fullName).toBe('');
      expect(updated.currentStep).toBe(0);
      expect(updated.submissionStatus).toBe('idle');
    });
  });

  describe('Submission', () => {
    it('should set status to submitting during submit', async () => {
      // Mock the service
      jest.spyOn(require('../src/services/onboarding.service').onboardingService, 'submit')
        .mockResolvedValueOnce({ submissionId: 'SUB-001', status: 'RECEIVED' });

      const store = useOnboardingStore.getState();
      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '1990-05-15', nationality: 'US' });

      const submitPromise = store.submit();

      // During submit
      expect(useOnboardingStore.getState().submissionStatus).toBe('submitting');

      await submitPromise;

      // After submit
      const updated = useOnboardingStore.getState();
      expect(updated.submissionStatus).toBe('success');
      expect(updated.draft.profile.fullName).toBe(''); // draft cleared
      expect(updated.currentStep).toBe(0); // step reset
    });

    it('should preserve draft on submission failure', async () => {
      jest.spyOn(require('../src/services/onboarding.service').onboardingService, 'submit')
        .mockRejectedValueOnce({
          response: { data: { error: { message: 'Validation failed' } } },
        });

      const store = useOnboardingStore.getState();
      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '1990-05-15', nationality: 'US' });

      try {
        await store.submit();
      } catch {}

      const updated = useOnboardingStore.getState();
      expect(updated.submissionStatus).toBe('error');
      expect(updated.submissionError).toBe('Validation failed');
      expect(updated.draft.profile.fullName).toBe('Jane Doe'); // draft preserved!
    });
  });
});
```

### Step 16: Verify & Run

```bash
# Start API
cd apps/api && npm run dev

# Start mobile
cd apps/mobile && npx expo start

# Verify E2E flow:
# 1. Login → Home shows "Welcome, Jane Doe" + status "Not Started"
# 2. Tap "Start Verification" → lands on Step 1 (Profile)
# 3. Fill profile → Next → Step 2 (Document) → fill → Next → ...
# 4. Complete all 4 data steps → Review screen shows all data
# 5. Tap Edit on a section → goes back to that step → data preserved
# 6. Submit → loading spinner → success screen
# 7. "Go to Home" → Home shows status "Under Review" (IN_PROGRESS)
# 8. Toggle theme during onboarding → draft not lost
# 9. Navigate away mid-onboarding and come back → "Resume Verification" → picks up at last step
# 10. Kill app mid-onboarding, reopen → draft persisted

# Run tests
cd apps/mobile && npm test
# → All onboarding store tests pass
```

---

## Files Created / Modified in This Guide

| File | Action | Purpose |
|------|--------|---------|
| `apps/mobile/src/constants/onboarding.ts` | Create | Step config, document types, countries |
| `apps/mobile/src/services/onboarding.service.ts` | Create | Submit API call |
| `apps/mobile/src/services/verification.service.ts` | Create | Get status API call |
| `apps/mobile/src/stores/onboarding.store.ts` | **Replace** | Full store with persist |
| `apps/mobile/src/stores/verification.store.ts` | **Replace** | Full store with fetch |
| `apps/mobile/src/components/onboarding/StepProgressBar.tsx` | Create | Dot progress indicator |
| `apps/mobile/src/components/onboarding/StepContainer.tsx` | Create | Step layout wrapper |
| `apps/mobile/src/components/onboarding/ReviewSection.tsx` | Create | Read-only review card |
| `apps/mobile/src/components/home/StatusCard.tsx` | Create | Verification status card |
| `apps/mobile/src/components/home/UserGreeting.tsx` | Create | Welcome text |
| `apps/mobile/app/(app)/onboarding/_layout.tsx` | **Replace** | Onboarding stack nav |
| `apps/mobile/app/(app)/onboarding/index.tsx` | Create | Redirect to current step |
| `apps/mobile/app/(app)/onboarding/profile.tsx` | Create | Step 1: Profile |
| `apps/mobile/app/(app)/onboarding/document.tsx` | Create | Step 2: Document |
| `apps/mobile/app/(app)/onboarding/address.tsx` | Create | Step 3: Address |
| `apps/mobile/app/(app)/onboarding/consents.tsx` | Create | Step 4: Consents |
| `apps/mobile/app/(app)/onboarding/review.tsx` | Create | Step 5: Review & Submit |
| `apps/mobile/app/(app)/onboarding/success.tsx` | Create | Success screen |
| `apps/mobile/app/(app)/index.tsx` | **Replace** | Home with real data |
| `apps/mobile/__tests__/onboarding.store.test.ts` | Create | 10 store tests |

---

## Synchronization Guarantees (Per Spec)

| Scenario | Behavior | How |
|----------|----------|-----|
| Theme change mid-onboarding | Draft preserved | Zustand stores are independent; theme change doesn't affect onboarding store |
| Navigate between steps | Draft preserved | `defaultValues` reads from Zustand; data saved on Next |
| App restart | Draft + step preserved | Zustand persist → AsyncStorage |
| Session expiry / logout | Draft preserved | Onboarding store persisted independently of auth state |
| Successful submit | Draft cleared | `submit()` resets draft + step on success |
| Failed submit | Draft preserved | `submit()` only resets on success path |

---

## Tech Debt Introduced

| ID | Debt | Priority | Notes |
|----|------|----------|-------|
| TD-010 | No client-side date picker (DOB is raw text input) | Low | Could add `@react-native-community/datetimepicker` later |
| TD-011 | Country/nationality use basic text input or minimal picker | Low | Could add searchable picker later |
| TD-012 | No field-level server errors mapped back to form fields | Medium | Backend errors shown as alert; field mapping in Guide 5 |

---

## Completion Checklist

- [ ] Onboarding constants defined (steps, document types, countries)
- [ ] Onboarding service calls `POST /v1/onboarding/submit`
- [ ] Verification service calls `GET /v1/verification/status`
- [ ] Onboarding store: full implementation with persist
- [ ] Verification store: full implementation with loading/error
- [ ] StepProgressBar: renders dots + step label
- [ ] StepContainer: wraps step screens with Next/Back buttons
- [ ] ReviewSection: read-only card with Edit link
- [ ] StatusCard: displays verification status with color coding
- [ ] UserGreeting: shows user's name
- [ ] Step 1 (Profile): form with fullName, DOB, nationality
- [ ] Step 2 (Document): form with documentType picker, documentNumber
- [ ] Step 3 (Address): form with addressLine1, city, country
- [ ] Step 4 (Consents): terms text + acceptance switch
- [ ] Step 5 (Review): read-only summary, Edit links, Submit button
- [ ] Success screen: confirmation message + Go to Home button
- [ ] Home screen: shows user name, verification status, onboarding CTA
- [ ] Data syncs correctly: local form ↔ global store ↔ AsyncStorage
- [ ] Draft persists across: theme change, navigation, app restart
- [ ] Draft preserved on logout and on submission failure
- [ ] Draft cleared only on successful submission
- [ ] Loading + error states for submit and status fetch
- [ ] Mobile tests pass: `npm test` in `apps/mobile/`
- [ ] Full E2E flow works: login → home → onboarding → submit → status → home
