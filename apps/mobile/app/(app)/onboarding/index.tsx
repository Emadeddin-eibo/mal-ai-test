import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';

export default function OnboardingIndex() {
  const theme = useTheme();

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Onboarding</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Coming in Guide 3
        </Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
    marginTop: 8,
  },
});
