import { create } from 'zustand';
import { VerificationStatus, VerificationStatusType } from '../types';
import { verificationService } from '../services/verification.service';

const TERMINAL_STATUSES: VerificationStatusType[] = [
  'APPROVED',
  'REJECTED',
  'MANUAL_REVIEW',
];

interface VerificationState {
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;
  isPolling: boolean;

  fetchStatus: () => Promise<void>;
  clear: () => void;
  setPolling: (isPolling: boolean) => void;
  isTerminal: () => boolean;
}

export const useVerificationStore = create<VerificationState>()((set, get) => ({
  status: null,
  isLoading: false,
  error: null,
  isPolling: false,

  fetchStatus: async () => {
    // Don't set loading if polling (prevents UI flicker)
    if (!get().isPolling) {
      set({ isLoading: true, error: null });
    } else {
      set({ error: null });
    }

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

  clear: () => set({ status: null, isLoading: false, error: null, isPolling: false }),

  setPolling: (isPolling) => set({ isPolling }),

  isTerminal: () => {
    const status = get().status?.status;
    return status ? TERMINAL_STATUSES.includes(status) : false;
  },
}));
