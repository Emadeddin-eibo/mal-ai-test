import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../stores/auth.store';
import { isTokenExpired } from '../utils/session';

/**
 * Client-side session guard. Checks auth status and token expiry.
 * Redirects to login if:
 * - Not logged in
 * - Session expired (triggers refresh attempt first)
 * - Status is 'expired'
 */
export function useSessionGuard() {
  const { status, session, refreshSession } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    // If status is already expired → redirect to login
    if (status === 'expired' || status === 'logged_out') {
      router.replace('/(auth)/login');
      return;
    }

    // If logged in, proactively check token expiry
    if (status === 'logged_in' && session) {
      if (isTokenExpired(session.expiresAt)) {
        // Token expired client-side — attempt refresh
        refreshSession();
      }
    }
  }, [status, session]);

  return { isReady: status === 'logged_in' };
}
