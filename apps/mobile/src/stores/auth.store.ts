import { create } from 'zustand';
import { User, Session, AuthStatus } from '../types';
import { authService } from '../services/auth.service';
import { setTokenGetter } from '../services/api';

interface AuthState {
  status: AuthStatus;
  user: User | null;
  session: Session | null;

  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setSession: (session: Session) => void;
  setStatus: (status: AuthStatus) => void;
  setExpired: () => void;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  status: 'logged_out',
  user: null,
  session: null,

  login: async (email, password) => {
    set({ status: 'logging_in' });
    try {
      const response = await authService.login(email, password);
      set({
        status: 'logged_in',
        user: response.user,
        session: response.session,
      });
    } catch (error) {
      set({ status: 'logged_out' });
      throw error; // let UI handle
    }
  },

  logout: () => {
    set({ status: 'logged_out', user: null, session: null });
  },

  setSession: (session) => set({ session }),
  setStatus: (status) => set({ status }),
  setExpired: () => set({ status: 'expired', session: null }),
}));

// Wire up token getter for Axios interceptor (avoids circular import)
setTokenGetter(() => useAuthStore.getState().session?.accessToken);
