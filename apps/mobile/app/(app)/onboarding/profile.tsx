import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { StepContainer } from '../../../src/components/onboarding/StepContainer';
import { StepProgressBar } from '../../../src/components/onboarding/StepProgressBar';
import { TextInput } from '../../../src/components/ui/TextInput';
import { OnboardingProfile } from '../../../src/types';

export default function ProfileStep() {
  const { draft, updateProfile, nextStep } = useOnboardingStore();
  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingProfile>({
    defaultValues: draft.profile,
  });

  const onNext = handleSubmit((data) => {
    updateProfile(data);
    nextStep();
    router.push('/(app)/onboarding/document');
  });

  return (
    <StepContainer title="Personal Information" onNext={onNext}>
      <StepProgressBar currentStep={0} totalSteps={5} />

      <Controller
        control={control}
        name="fullName"
        rules={{ required: 'Full name is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Full Name"
            value={value}
            onChangeText={onChange}
            error={errors.fullName?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="dateOfBirth"
        rules={{ required: 'Date of birth is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Date of Birth"
            placeholder="YYYY-MM-DD"
            value={value}
            onChangeText={onChange}
            error={errors.dateOfBirth?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="nationality"
        rules={{ required: 'Nationality is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Nationality"
            placeholder="e.g., US"
            value={value}
            onChangeText={onChange}
            error={errors.nationality?.message}
          />
        )}
      />
    </StepContainer>
  );
}
