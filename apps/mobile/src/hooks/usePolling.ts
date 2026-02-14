import { useEffect, useRef, useCallback } from 'react';

interface UsePollingOptions {
  /** Polling interval in milliseconds */
  interval: number;
  /** Whether polling is active */
  enabled: boolean;
  /** Stop condition — return true to stop polling */
  shouldStop?: () => boolean;
  /** Callback when polling starts */
  onStart?: () => void;
  /** Callback when polling stops */
  onStop?: () => void;
}

/**
 * Generic polling hook.
 * - Polls at fixed intervals
 * - Cancels on unmount
 * - Stops when shouldStop() returns true or enabled becomes false
 */
export function usePolling(
  pollFn: () => Promise<void>,
  options: UsePollingOptions
) {
  const { interval, enabled, shouldStop, onStart, onStop } = options;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPollingRef = useRef(false);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      isPollingRef.current = false;
      onStop?.();
    }
  }, [onStop]);

  const startPolling = useCallback(() => {
    if (isPollingRef.current) return;

    isPollingRef.current = true;
    onStart?.();

    // Fire immediately, then at intervals
    pollFn();

    intervalRef.current = setInterval(async () => {
      await pollFn();

      if (shouldStop?.()) {
        stopPolling();
      }
    }, interval);
  }, [pollFn, interval, shouldStop, stopPolling, onStart]);

  useEffect(() => {
    if (enabled) {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      stopPolling();
    };
  }, [enabled, startPolling, stopPolling]);

  return { stopPolling, isPolling: isPollingRef.current };
}
