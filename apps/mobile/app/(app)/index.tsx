import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/auth.store';
import { useVerificationStore } from '../../src/stores/verification.store';
import { useOnboardingStore } from '../../src/stores/onboarding.store';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';
import { UserGreeting } from '../../src/components/home/UserGreeting';
import { StatusCard } from '../../src/components/home/StatusCard';

export default function HomeScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const { status, isLoading, error, fetchStatus } = useVerificationStore();
  const { currentStep, draft } = useOnboardingStore();
  const router = useRouter();

  useEffect(() => {
    fetchStatus();
  }, []);

  const hasInProgressDraft =
    currentStep > 0 || draft.profile.fullName !== '';

  const handleStartOnboarding = () => {
    router.push('/(app)/onboarding');
  };

  return (
    <ScreenContainer>
      <View style={styles.content}>
        <UserGreeting name={user?.fullName || 'User'} />

        {isLoading ? (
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
          />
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
  ctaButton: {
    marginTop: 24,
  },
});
