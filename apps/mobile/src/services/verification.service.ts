import { api } from './api';
import { VerificationStatus } from '../types';

export const verificationService = {
  getStatus: async (): Promise<VerificationStatus> => {
    const { data } = await api.get<VerificationStatus>('/v1/verification/status');
    return data;
  },
};
