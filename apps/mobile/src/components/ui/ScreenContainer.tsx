import React from 'react';
import { SafeAreaView, StyleSheet, StatusBar, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { useThemeStore } from '../../stores/theme.store';

interface ScreenContainerProps {
  children: React.ReactNode;
  noPadding?: boolean;
}

export function ScreenContainer({ children, noPadding }: ScreenContainerProps) {
  const theme = useTheme();
  const mode = useThemeStore((s) => s.mode);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle={mode === 'dark' ? 'light-content' : 'dark-content'} />
      <View
        style={[
          styles.container,
          { backgroundColor: theme.colors.background },
          !noPadding && { paddingHorizontal: theme.spacing.lg },
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});
