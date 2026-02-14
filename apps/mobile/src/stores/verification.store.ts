import { create } from 'zustand';
import { VerificationStatus } from '../types';

// Skeleton — full implementation in Guide 3
interface VerificationState {
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;

  fetchStatus: () => Promise<void>;
}

export const useVerificationStore = create<VerificationState>()((set) => ({
  status: null,
  isLoading: false,
  error: null,

  fetchStatus: async () => {
    // Implemented in Guide 3
  },
}));
