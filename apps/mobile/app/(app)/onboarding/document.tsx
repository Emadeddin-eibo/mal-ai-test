import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { StepContainer } from '../../../src/components/onboarding/StepContainer';
import { StepProgressBar } from '../../../src/components/onboarding/StepProgressBar';
import { TextInput } from '../../../src/components/ui/TextInput';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { DOCUMENT_TYPES } from '../../../src/constants/onboarding';
import { OnboardingDocument } from '../../../src/types';

export default function DocumentStep() {
  const { draft, updateDocument, nextStep, prevStep } = useOnboardingStore();
  const router = useRouter();
  const theme = useTheme();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingDocument>({
    defaultValues: draft.document,
  });

  const onNext = handleSubmit((data) => {
    updateDocument(data);
    nextStep();
    router.push('/(app)/onboarding/address');
  });

  const onBack = () => {
    prevStep();
    router.back();
  };

  return (
    <StepContainer title="Document Information" onNext={onNext} onBack={onBack}>
      <StepProgressBar currentStep={1} totalSteps={5} />

      <Controller
        control={control}
        name="documentType"
        rules={{ required: 'Document type is required' }}
        render={({ field: { onChange, value } }) => (
          <View style={styles.pickerContainer}>
            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, ...theme.typography.caption },
              ]}
            >
              Document Type
            </Text>
            <View style={styles.options}>
              {DOCUMENT_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.value}
                  style={[
                    styles.option,
                    {
                      backgroundColor:
                        value === type.value
                          ? theme.colors.primaryLight
                          : theme.colors.surface,
                      borderColor:
                        value === type.value
                          ? theme.colors.primary
                          : theme.colors.border,
                      borderRadius: theme.borderRadius.sm,
                    },
                  ]}
                  onPress={() => onChange(type.value)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      {
                        color:
                          value === type.value
                            ? theme.colors.primary
                            : theme.colors.text,
                      },
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.documentType?.message && (
              <Text style={[styles.error, { color: theme.colors.error }]}>
                {errors.documentType.message}
              </Text>
            )}
          </View>
        )}
      />

      <Controller
        control={control}
        name="documentNumber"
        rules={{ required: 'Document number is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Document Number"
            value={value}
            onChangeText={onChange}
            error={errors.documentNumber?.message}
          />
        )}
      />
    </StepContainer>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
  },
  options: {
    gap: 8,
  },
  option: {
    padding: 14,
    borderWidth: 1.5,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
  },
  error: {
    marginTop: 4,
    fontSize: 12,
  },
});
