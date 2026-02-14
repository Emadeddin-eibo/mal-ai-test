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
          throw error;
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
    }
  )
);
