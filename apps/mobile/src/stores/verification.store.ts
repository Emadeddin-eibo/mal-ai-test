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
