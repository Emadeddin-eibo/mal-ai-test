import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/auth.store';
import { useTheme } from '../../src/theme/ThemeProvider';
import { ScreenContainer } from '../../src/components/ui/ScreenContainer';
import { Button } from '../../src/components/ui/Button';

export default function HomeScreen() {
  const theme = useTheme();
  const user = useAuthStore((s) => s.user);
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.content}>
        {/* Welcome */}
        <Text style={[styles.welcome, { color: theme.colors.textSecondary }]}>Welcome back,</Text>
        <Text style={[styles.name, { color: theme.colors.text }]}>{user?.fullName}</Text>

        {/* Status Card (placeholder — real data in Guide 3) */}
        <View
          style={[
            styles.statusCard,
            {
              backgroundColor: theme.colors.surface,
              borderRadius: theme.borderRadius.lg,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.statusLabel, { color: theme.colors.textSecondary }]}>
            Verification Status
          </Text>
          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: theme.colors.textSecondary }]} />
            <Text style={[styles.statusText, { color: theme.colors.text }]}>Not Started</Text>
          </View>
        </View>

        {/* Action */}
        <Button
          title="Start Verification"
          onPress={() => router.push('/(app)/onboarding')}
          style={{ marginTop: theme.spacing.lg }}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 32,
  },
  welcome: {
    fontSize: 16,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    marginTop: 4,
  },
  statusCard: {
    padding: 20,
    marginTop: 32,
    borderWidth: 1,
  },
  statusLabel: {
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 17,
    fontWeight: '600',
  },
});
