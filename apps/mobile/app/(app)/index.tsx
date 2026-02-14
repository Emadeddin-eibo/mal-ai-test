import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/auth.store';
import { useVerificationStore } from '../../src/stores/verification.store';
import { useOnboardingStore } from '../../src/stores/onboarding.store';
import { usePolling } from '../../src/hooks/usePolling';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';
import { UserGreeting } from '../../src/components/home/UserGreeting';
import { StatusCard } from '../../src/components/home/StatusCard';

const POLL_INTERVAL_MS = 5000;

export default function HomeScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const { status, isLoading, error, fetchStatus, isTerminal, setPolling } =
    useVerificationStore();
  const { currentStep, draft } = useOnboardingStore();
  const router = useRouter();

  useEffect(() => {
    fetchStatus();
  }, []);

  // Poll when status is IN_PROGRESS
  const shouldPoll = status?.status === 'IN_PROGRESS';

  usePolling(fetchStatus, {
    interval: POLL_INTERVAL_MS,
    enabled: shouldPoll,
    shouldStop: isTerminal,
    onStart: () => setPolling(true),
    onStop: () => setPolling(false),
  });

  const hasInProgressDraft =
    currentStep > 0 || draft.profile.fullName !== '';

  const handleStartOnboarding = () => {
    router.push('/(app)/onboarding');
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <UserGreeting name={user?.fullName || 'User'} />

        {isLoading && !status ? (
          <ActivityIndicator
            color={theme.colors.primary}
            style={styles.loader}
          />
        ) : error ? (
          <View
            style={[
              styles.errorBanner,
              {
                backgroundColor: theme.colors.error + '15',
                borderRadius: theme.borderRadius.sm,
              },
            ]}
          >
            <Text style={[styles.errorText, { color: theme.colors.error }]}>
              {error}
            </Text>
            <Button
              title="Retry"
              onPress={fetchStatus}
              variant="secondary"
              style={styles.retryButton}
            />
          </View>
        ) : (
          <StatusCard
            status={status?.status || 'NOT_STARTED'}
            updatedAt={status?.updatedAt}
            reasons={status?.details?.reasons}
            isPolling={shouldPoll}
          />
        )}

        {/* Polling indicator */}
        {shouldPoll && (
          <View style={styles.pollingRow}>
            <ActivityIndicator size="small" color={theme.colors.primary} />
            <Text
              style={[
                styles.pollingText,
                { color: theme.colors.textSecondary, ...theme.typography.caption },
              ]}
            >
              Checking verification status...
            </Text>
          </View>
        )}

        {(status?.status === 'NOT_STARTED' || !status) && (
          <Button
            title={
              hasInProgressDraft ? 'Resume Verification' : 'Start Verification'
            }
            onPress={handleStartOnboarding}
            style={styles.ctaButton}
          />
        )}

        {status?.status === 'REJECTED' && (
          <Button
            title="Retry Verification"
            onPress={handleStartOnboarding}
            style={styles.ctaButton}
          />
        )}

        {status?.status === 'APPROVED' && (
          <View
            style={[
              styles.successBanner,
              {
                backgroundColor: theme.colors.primaryLight,
                borderRadius: theme.borderRadius.md,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.body,
                { color: theme.colors.success, textAlign: 'center' },
              ]}
            >
              Your identity has been verified successfully!
            </Text>
          </View>
        )}

        {status?.status === 'REJECTED' &&
          status.details.reasons.length > 0 && (
            <View
              style={[
                styles.reasonsCard,
                {
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.borderRadius.md,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.h3,
                  { color: theme.colors.text, marginBottom: 8 },
                ]}
              >
                Rejection Reasons:
              </Text>
              {status.details.reasons.map((reason, i) => (
                <Text
                  key={i}
                  style={[
                    theme.typography.body,
                    { color: theme.colors.textSecondary },
                  ]}
                >
                  • {reason}
                </Text>
              ))}
            </View>
          )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 32,
  },
  loader: {
    marginTop: 40,
  },
  errorBanner: {
    padding: 16,
    marginTop: 24,
    alignItems: 'center',
  },
  errorText: {
    fontSize: 14,
    marginBottom: 8,
  },
  retryButton: {
    marginTop: 4,
  },
  pollingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 8,
  },
  pollingText: {},
  ctaButton: {
    marginTop: 24,
  },
  successBanner: {
    marginTop: 24,
    padding: 16,
  },
  reasonsCard: {
    marginTop: 16,
    padding: 16,
  },
});
