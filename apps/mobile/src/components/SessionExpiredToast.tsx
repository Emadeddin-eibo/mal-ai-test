import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useAuthStore } from '../stores/auth.store';

/**
 * Toast displayed on login screen after session expiry.
 * Auto-dismisses after 4 seconds.
 */
export function SessionExpiredToast() {
  const { expiredMessage, clearExpiredMessage } = useAuthStore();
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (expiredMessage) {
      // Fade in
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }).start();

      // Auto-dismiss after 4s
      const timer = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
          clearExpiredMessage();
        });
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [expiredMessage]);

  if (!expiredMessage) return null;

  return (
    <Animated.View
      style={[
        styles.toast,
        {
          opacity,
          backgroundColor: theme.colors.primary,
        },
      ]}
    >
      <Text style={[theme.typography.body, { color: '#FFFFFF' }]}>
        {expiredMessage}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    padding: 16,
    borderRadius: 12,
    zIndex: 999,
    alignItems: 'center',
  },
});
