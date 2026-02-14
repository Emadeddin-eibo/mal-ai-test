import React from 'react';
import { View, Text, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { StepContainer } from '../../../src/components/onboarding/StepContainer';
import { StepProgressBar } from '../../../src/components/onboarding/StepProgressBar';
import { ReviewSection } from '../../../src/components/onboarding/ReviewSection';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { ONBOARDING_STEPS } from '../../../src/constants/onboarding';

export default function ReviewStep() {
  const { draft, submit, submissionStatus, submissionError, setStep } =
    useOnboardingStore();
  const router = useRouter();
  const theme = useTheme();

  const handleSubmit = async () => {
    try {
      await submit();
      router.replace('/(app)/onboarding/success');
    } catch (error: any) {
      const fieldErrors = error?.response?.data?.error?.details?.fieldErrors;
      if (fieldErrors) {
        Alert.alert(
          'Validation Error',
          Object.values(fieldErrors).join('\n')
        );
      }
    }
  };

  const handleEdit = (stepIndex: number) => {
    setStep(stepIndex);
    const route = ONBOARDING_STEPS[stepIndex].route;
    router.push(`/(app)/onboarding/${route}` as any);
  };

  return (
    <StepContainer
      title="Review Your Information"
      onNext={handleSubmit}
      nextLabel="Submit"
      isLoading={submissionStatus === 'submitting'}
      onBack={() => {
        setStep(3);
        router.back();
      }}
    >
      <StepProgressBar currentStep={4} totalSteps={5} />

      {submissionError && (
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
            {submissionError}
          </Text>
        </View>
      )}

      <ReviewSection
        title="Profile"
        fields={[
          { label: 'Full Name', value: draft.profile.fullName },
          { label: 'Date of Birth', value: draft.profile.dateOfBirth },
          { label: 'Nationality', value: draft.profile.nationality },
        ]}
        onEdit={() => handleEdit(0)}
      />

      <ReviewSection
        title="Document"
        fields={[
          { label: 'Type', value: draft.document.documentType },
          { label: 'Number', value: draft.document.documentNumber },
        ]}
        onEdit={() => handleEdit(1)}
      />

      <ReviewSection
        title="Address"
        fields={[
          { label: 'Address', value: draft.address.addressLine1 },
          { label: 'City', value: draft.address.city },
          { label: 'Country', value: draft.address.country },
        ]}
        onEdit={() => handleEdit(2)}
      />

      <ReviewSection
        title="Consents"
        fields={[
          {
            label: 'Terms Accepted',
            value: draft.consents.termsAccepted ? 'Yes' : 'No',
          },
        ]}
        onEdit={() => handleEdit(3)}
      />
    </StepContainer>
  );
}

const styles = StyleSheet.create({
  errorBanner: {
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
