import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

interface UserGreetingProps {
  name: string;
}

export function UserGreeting({ name }: UserGreetingProps) {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.welcome,
          { color: theme.colors.textSecondary, ...theme.typography.body },
        ]}
      >
        Welcome back,
      </Text>
      <Text
        style={[
          styles.name,
          { color: theme.colors.text, ...theme.typography.h1 },
        ]}
      >
        {name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 8,
  },
  welcome: {},
  name: {
    marginTop: 4,
  },
});
