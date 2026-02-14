import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { ScreenContainer } from '../../../src/components/ui/ScreenContainer';
import { Button } from '../../../src/components/ui/Button';

export default function SuccessScreen() {
  const theme = useTheme();
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.center}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: theme.colors.success },
          ]}
        >
          <Text style={styles.checkmark}>✓</Text>
        </View>

        <Text
          style={[
            styles.title,
            { color: theme.colors.text, ...theme.typography.h2 },
          ]}
        >
          Submission Received!
        </Text>

        <Text
          style={[
            styles.description,
            { color: theme.colors.textSecondary, ...theme.typography.body },
          ]}
        >
          Your onboarding submission is being reviewed. You can check the status
          on your home screen.
        </Text>

        <Button
          title="Go to Home"
          onPress={() => router.replace('/(app)')}
          style={styles.button}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '700',
  },
  title: {
    marginTop: 24,
    textAlign: 'center',
  },
  description: {
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 24,
  },
  button: {
    marginTop: 32,
    width: '100%',
  },
});
