import { create } from 'zustand';
import { OnboardingDraft, SubmissionStatus } from '../types';

// Skeleton — full implementation in Guide 3
interface OnboardingState {
  draft: Partial<OnboardingDraft>;
  currentStep: number;
  submissionStatus: SubmissionStatus;

  updateDraft: <K extends keyof OnboardingDraft>(section: K, data: OnboardingDraft[K]) => void;
  setStep: (step: number) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()((set) => ({
  draft: {},
  currentStep: 0,
  submissionStatus: 'idle',

  updateDraft: (section, data) =>
    set((s) => ({ draft: { ...s.draft, [section]: data } })),
  setStep: (step) => set({ currentStep: step }),
  submit: async () => {
    // Implemented in Guide 3
  },
  reset: () => set({ draft: {}, currentStep: 0, submissionStatus: 'idle' }),
}));
