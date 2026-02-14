import React from 'react';
import { View, Text, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { Button } from '../ui/Button';

interface StepContainerProps {
  title: string;
  children: React.ReactNode;
  onNext: () => void;
  onBack?: () => void;
  nextLabel?: string;
  isLoading?: boolean;
  isNextDisabled?: boolean;
}

export function StepContainer({
  title,
  children,
  onNext,
  onBack,
  nextLabel = 'Next',
  isLoading = false,
  isNextDisabled = false,
}: StepContainerProps) {
  const theme = useTheme();

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text
          style={[
            styles.title,
            { color: theme.colors.text, ...theme.typography.h2 },
          ]}
        >
          {title}
        </Text>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>

        <View style={styles.buttons}>
          {onBack && (
            <Button
              title="Back"
              onPress={onBack}
              variant="secondary"
              style={styles.backButton}
            />
          )}
          <Button
            title={nextLabel}
            onPress={onNext}
            loading={isLoading}
            disabled={isNextDisabled}
            style={onBack ? styles.nextButtonWithBack : styles.nextButtonFull}
          />
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  title: {
    marginBottom: 16,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
  },
  backButton: {
    flex: 1,
  },
  nextButtonWithBack: {
    flex: 2,
  },
  nextButtonFull: {
    flex: 1,
  },
});
