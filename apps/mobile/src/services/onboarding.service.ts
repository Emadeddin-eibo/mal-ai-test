import { api } from './api';
import { OnboardingDraft } from '../types';

export interface SubmitOnboardingResponse {
  submissionId: string;
  status: 'RECEIVED';
}

export const onboardingService = {
  submit: async (draft: OnboardingDraft): Promise<SubmitOnboardingResponse> => {
    const { data } = await api.post<SubmitOnboardingResponse>('/v1/onboarding/submit', { draft });
    return data;
  },
};
