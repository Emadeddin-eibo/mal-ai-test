import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Modal } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../src/stores/onboarding.store';
import { StepContainer } from '../../../src/components/onboarding/StepContainer';
import { StepProgressBar } from '../../../src/components/onboarding/StepProgressBar';
import { TextInput } from '../../../src/components/ui/TextInput';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { COUNTRIES } from '../../../src/constants/onboarding';
import { OnboardingAddress } from '../../../src/types';

export default function AddressStep() {
  const { draft, updateAddress, nextStep, prevStep } = useOnboardingStore();
  const router = useRouter();
  const theme = useTheme();
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OnboardingAddress>({
    defaultValues: draft.address,
  });

  const onNext = handleSubmit((data) => {
    updateAddress(data);
    nextStep();
    router.push('/(app)/onboarding/consents');
  });

  const onBack = () => {
    prevStep();
    router.back();
  };

  return (
    <StepContainer title="Address" onNext={onNext} onBack={onBack}>
      <StepProgressBar currentStep={2} totalSteps={5} />

      <Controller
        control={control}
        name="addressLine1"
        rules={{ required: 'Address is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="Address Line 1"
            value={value}
            onChangeText={onChange}
            error={errors.addressLine1?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="city"
        rules={{ required: 'City is required' }}
        render={({ field: { onChange, value } }) => (
          <TextInput
            label="City"
            value={value}
            onChangeText={onChange}
            error={errors.city?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="country"
        rules={{ required: 'Country is required' }}
        render={({ field: { onChange, value } }) => (
          <View>
            <Text
              style={[
                styles.label,
                { color: theme.colors.textSecondary, ...theme.typography.caption },
              ]}
            >
              Country
            </Text>
            <TouchableOpacity
              style={[
                styles.pickerButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: errors.country
                    ? theme.colors.error
                    : theme.colors.border,
                  borderRadius: theme.borderRadius.sm,
                },
              ]}
              onPress={() => setShowCountryPicker(true)}
            >
              <Text
                style={{
                  color: value
                    ? theme.colors.text
                    : theme.colors.textSecondary,
                  fontSize: 16,
                }}
              >
                {value
                  ? COUNTRIES.find((c) => c.value === value)?.label || value
                  : 'Select a country'}
              </Text>
            </TouchableOpacity>
            {errors.country?.message && (
              <Text style={[styles.error, { color: theme.colors.error }]}>
                {errors.country.message}
              </Text>
            )}

            <Modal visible={showCountryPicker} animationType="slide" transparent>
              <View style={styles.modalOverlay}>
                <View
                  style={[
                    styles.modalContent,
                    {
                      backgroundColor: theme.colors.background,
                      borderRadius: theme.borderRadius.lg,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modalTitle,
                      { color: theme.colors.text, ...theme.typography.h3 },
                    ]}
                  >
                    Select Country
                  </Text>
                  <FlatList
                    data={COUNTRIES}
                    keyExtractor={(item) => item.value}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={[
                          styles.countryRow,
                          {
                            borderBottomColor: theme.colors.border,
                          },
                        ]}
                        onPress={() => {
                          onChange(item.value);
                          setShowCountryPicker(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.countryText,
                            {
                              color:
                                value === item.value
                                  ? theme.colors.primary
                                  : theme.colors.text,
                              fontWeight: value === item.value ? '600' : '400',
                            },
                          ]}
                        >
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    )}
                  />
                  <TouchableOpacity
                    style={[
                      styles.cancelButton,
                      { backgroundColor: theme.colors.surface },
                    ]}
                    onPress={() => setShowCountryPicker(false)}
                  >
                    <Text style={{ color: theme.colors.primary, fontWeight: '600' }}>
                      Cancel
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </View>
        )}
      />
    </StepContainer>
  );
}

const styles = StyleSheet.create({
  label: {
    marginBottom: 6,
  },
  pickerButton: {
    height: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    justifyContent: 'center',
    marginBottom: 16,
  },
  error: {
    marginTop: -12,
    marginBottom: 16,
    fontSize: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '60%',
    padding: 20,
  },
  modalTitle: {
    marginBottom: 16,
    textAlign: 'center',
  },
  countryRow: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  countryText: {
    fontSize: 16,
  },
  cancelButton: {
    marginTop: 12,
    padding: 14,
    alignItems: 'center',
    borderRadius: 8,
  },
});
