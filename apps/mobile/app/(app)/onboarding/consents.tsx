import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { StepContainer } from '../../../src/components/onboarding/StepContainer';
import { StepProgressBar } from '../../../src/components/onboarding/StepProgressBar';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { OnboardingConsents } from '../../../src/types';

export default function ConsentsStep() {
  const { draft, updateConsents, nextStep, prevStep } = useOnboardingStore();
  const router = useRouter();
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingConsents>({
    defaultValues: draft.consents,
  });

  const onNext = handleSubmit((data) => {
    updateConsents(data);
    nextStep();
    router.push('/(app)/onboarding/review');
  });

  const onBack = () => {
    prevStep();
    router.back();
  };

  return (
    <StepContainer title="Terms & Conditions" onNext={onNext} onBack={onBack}>
      <StepProgressBar currentStep={3} totalSteps={5} />

      <Text
        style={[
          styles.termsText,
          { color: theme.colors.textSecondary, ...theme.typography.body },
        ]}
      >
        By proceeding, you agree to our Terms of Service and Privacy Policy.
        Your information will be used solely for identity verification purposes.
      </Text>

      <Controller
        control={control}
        name="termsAccepted"
        rules={{ validate: (v) => v === true || 'You must accept the terms' }}
        render={({ field: { onChange, value } }) => (
          <View>
            <View
              style={[
                styles.checkboxRow,
                {
                  backgroundColor: theme.colors.surface,
                  borderRadius: theme.borderRadius.sm,
                  borderColor: errors.termsAccepted
                    ? theme.colors.error
                    : theme.colors.border,
                },
              ]}
            >
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{
                  false: theme.colors.border,
                  true: theme.colors.primary,
                }}
              />
              <Text
                style={[
                  styles.checkboxLabel,
                  { color: theme.colors.text, ...theme.typography.body },
                ]}
              >
                I accept the Terms of Service
              </Text>
            </View>
            {errors.termsAccepted?.message && (
              <Text style={[styles.error, { color: theme.colors.error }]}>
                {errors.termsAccepted.message}
              </Text>
            )}
          </View>
        )}
      />
    </StepContainer>
  );
}

const styles = StyleSheet.create({
  termsText: {
    marginBottom: 24,
    lineHeight: 24,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    gap: 12,
  },
  checkboxLabel: {
    flex: 1,
  },
  error: {
    marginTop: 8,
    fontSize: 12,
  },
});
