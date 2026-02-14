import { useAuthStore } from '../src/stores/auth.store';

// Mock auth service
jest.mock('../src/services/auth.service', () => ({
  authService: {
    login: jest.fn(),
    refresh: jest.fn(),
    getMe: jest.fn(),
  },
}));

const { authService } = require('../src/services/auth.service');

describe('Auth Store — State Transitions', () => {
  beforeEach(() => {
    // Reset store to initial state
    useAuthStore.setState({
      status: 'logged_out',
      user: null,
      session: null,
      expiredMessage: null,
    });
    jest.clearAllMocks();
  });

  describe('Login Flow', () => {
    it('should transition: logged_out → logging_in → logged_in on success', async () => {
      const mockResponse = {
        user: { id: 'USR-001', email: 'jane@example.com', fullName: 'Jane Doe' },
        session: { accessToken: 'access_123', refreshToken: 'refresh_456', expiresAt: '2026-12-31T00:00:00Z' },
      };
      authService.login.mockResolvedValueOnce(mockResponse);

      const loginPromise = useAuthStore.getState().login('jane@example.com', 'password123');

      // During login
      expect(useAuthStore.getState().status).toBe('logging_in');

      await loginPromise;

      // After login
      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_in');
      expect(state.user).toEqual(mockResponse.user);
      expect(state.session).toEqual(mockResponse.session);
    });

    it('should transition: logged_out → logging_in → logged_out on failure', async () => {
      authService.login.mockRejectedValueOnce(new Error('Invalid credentials'));

      await expect(
        useAuthStore.getState().login('jane@example.com', 'wrong')
      ).rejects.toThrow();

      expect(useAuthStore.getState().status).toBe('logged_out');
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  describe('Logout', () => {
    it('should transition: logged_in → logged_out and clear user/session', () => {
      // Set up logged-in state
      useAuthStore.setState({
        status: 'logged_in',
        user: { id: 'USR-001', email: 'test@test.com', fullName: 'Test' },
        session: { accessToken: 'a', refreshToken: 'r', expiresAt: '2026-12-31T00:00:00Z' },
      });

      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_out');
      expect(state.user).toBeNull();
      expect(state.session).toBeNull();
    });
  });

  describe('Session Refresh', () => {
    it('should transition: logged_in → refreshing → logged_in with new session', async () => {
      const oldSession = { accessToken: 'old_access', refreshToken: 'old_refresh', expiresAt: '2026-01-01T00:00:00Z' };
      const newSession = { accessToken: 'new_access', refreshToken: 'new_refresh', expiresAt: '2026-12-31T00:00:00Z' };

      useAuthStore.setState({
        status: 'logged_in',
        user: { id: 'USR-001', email: 'test@test.com', fullName: 'Test' },
        session: oldSession,
      });

      authService.refresh.mockResolvedValueOnce(newSession);

      const refreshPromise = useAuthStore.getState().refreshSession();

      // During refresh
      expect(useAuthStore.getState().status).toBe('refreshing');

      await refreshPromise;

      // After refresh
      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_in');
      expect(state.session).toEqual(newSession);
    });

    it('should transition: refreshing → expired on refresh failure', async () => {
      useAuthStore.setState({
        status: 'logged_in',
        user: { id: 'USR-001', email: 'test@test.com', fullName: 'Test' },
        session: { accessToken: 'old', refreshToken: 'bad_refresh', expiresAt: '2026-01-01T00:00:00Z' },
      });

      authService.refresh.mockRejectedValueOnce(new Error('Invalid refresh token'));

      await useAuthStore.getState().refreshSession();

      const state = useAuthStore.getState();
      expect(state.status).toBe('expired');
      expect(state.user).toBeNull();
      expect(state.session).toBeNull();
      expect(state.expiredMessage).toBe('Your session has expired. Please log in again.');
    });
  });

  describe('Set Expired', () => {
    it('should set status to expired with a message', () => {
      useAuthStore.setState({
        status: 'logged_in',
        user: { id: 'USR-001', email: 'test@test.com', fullName: 'Test' },
        session: { accessToken: 'a', refreshToken: 'r', expiresAt: '2026-12-31T00:00:00Z' },
      });

      useAuthStore.getState().setExpired('Session timed out');

      const state = useAuthStore.getState();
      expect(state.status).toBe('expired');
      expect(state.user).toBeNull();
      expect(state.session).toBeNull();
      expect(state.expiredMessage).toBe('Session timed out');
    });
  });

  describe('Clear Expired Message', () => {
    it('should clear the expired message', () => {
      useAuthStore.setState({ expiredMessage: 'Session expired' });

      useAuthStore.getState().clearExpiredMessage();

      expect(useAuthStore.getState().expiredMessage).toBeNull();
    });
  });
});
