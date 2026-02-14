import { Stack } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';

export default function OnboardingLayout() {
  const theme = useTheme();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.background },
        headerTintColor: theme.colors.text,
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="document" options={{ title: 'Document' }} />
      <Stack.Screen name="address" options={{ title: 'Address' }} />
      <Stack.Screen name="consents" options={{ title: 'Consents' }} />
      <Stack.Screen name="review" options={{ title: 'Review' }} />
      <Stack.Screen name="success" options={{ headerShown: false }} />
    </Stack>
  );
}
