import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Session, AuthStatus } from '../types';
import { authService } from '../services/auth.service';
import { setTokenGetter } from '../services/api';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  session: Session | null;
  expiredMessage: string | null;
  _hasHydrated: boolean;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshSession: () => Promise<void>;
  setSession: (session: Session) => void;
  setStatus: (status: AuthStatus) => void;
  setExpired: (message?: string) => void;
  clearExpiredMessage: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
  status: 'logged_out',
  user: null,
  session: null,
  expiredMessage: null,
  _hasHydrated: false,

  login: async (email, password) => {
    set({ status: 'logging_in' });
    try {
      const response = await authService.login(email, password);
      set({
        status: 'logged_in',
        user: response.user,
        session: response.session,
        expiredMessage: null,
      });
    } catch (error) {
      set({ status: 'logged_out' });
      throw error; // let UI handle
    }
  },

  logout: () => {
    set({ status: 'logged_out', user: null, session: null, expiredMessage: null });
  },

  refreshSession: async () => {
    const { session } = get();
    if (!session?.refreshToken) {
      set({ status: 'expired', user: null, session: null, expiredMessage: 'Your session has expired. Please log in again.' });
      return;
    }

    set({ status: 'refreshing' });
    try {
      const newSession = await authService.refresh(session.refreshToken);
      set({ status: 'logged_in', session: newSession });
    } catch {
      set({
        status: 'expired',
        user: null,
        session: null,
        expiredMessage: 'Your session has expired. Please log in again.',
      });
    }
  },

  setSession: (session) => set({ session }),
  setStatus: (status) => set({ status }),

  setExpired: (message) => {
    set({
      status: 'expired',
      user: null,
      session: null,
      expiredMessage: message || 'Your session has expired. Please log in again.',
    });
  },

  clearExpiredMessage: () => set({ expiredMessage: null }),
    }),
    {
      name: 'ekyc-auth',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist user + session; status and expiredMessage are transient
      partialize: (state) => ({
        user: state.user,
        session: state.session,
      }),
      // On rehydrate: if we have a session, set status to logged_in
      onRehydrateStorage: () => (state) => {
        if (state?.session && state?.user) {
          useAuthStore.setState({ status: 'logged_in', _hasHydrated: true });
        } else {
          useAuthStore.setState({ _hasHydrated: true });
        }
      },
    }
  )
);

// Wire up token getter for Axios interceptor (avoids circular import)
setTokenGetter(() => useAuthStore.getState().session?.accessToken);
