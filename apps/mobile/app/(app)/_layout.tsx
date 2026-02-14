import { Stack, Redirect, useRouter } from 'expo-router';
import { TouchableOpacity, ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../src/stores/auth.store';
import { useTheme } from '../../src/theme/ThemeProvider';
import { useSessionGuard } from '../../src/hooks/useSessionGuard';

export default function AppLayout() {
  const { status, _hasHydrated } = useAuthStore();
  const { isReady } = useSessionGuard();
  const theme = useTheme();
  const router = useRouter();

  // Wait for AsyncStorage rehydration before making routing decisions
  if (!_hasHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  // Redirect unauthenticated users
  if (status === 'logged_out' || status === 'expired') {
    return <Redirect href="/(auth)/login" />;
  }

  // Show loading during refresh
  if (status === 'refreshing') {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.colors.background },
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: 'Home',
          headerRight: () => (
            <TouchableOpacity onPress={() => router.push('/(app)/settings')}>
              <Ionicons name="settings-outline" size={22} color={theme.colors.text} />
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
    </Stack>
  );
}
