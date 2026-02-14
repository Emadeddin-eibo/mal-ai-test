import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';
import { VerificationStatusType } from '../../types';

interface StatusDisplay {
  label: string;
  colorKey: 'textSecondary' | 'primary' | 'success' | 'error';
  description: string;
}

const STATUS_CONFIG: Record<VerificationStatusType, StatusDisplay> = {
  NOT_STARTED: {
    label: 'Not Started',
    colorKey: 'textSecondary',
    description: 'Start your verification to get approved',
  },
  IN_PROGRESS: {
    label: 'Under Review',
    colorKey: 'primary',
    description: 'Your submission is being processed',
  },
  APPROVED: {
    label: 'Verified',
    colorKey: 'success',
    description: 'Your identity has been verified',
  },
  REJECTED: {
    label: 'Rejected',
    colorKey: 'error',
    description: 'Your verification was not approved',
  },
  MANUAL_REVIEW: {
    label: 'Manual Review',
    colorKey: 'primary',
    description: 'Your submission needs manual review',
  },
};

interface StatusCardProps {
  status: VerificationStatusType;
  updatedAt?: string;
  reasons?: string[];
  isPolling?: boolean;
}

export function StatusCard({ status, updatedAt, reasons, isPolling }: StatusCardProps) {
  const theme = useTheme();
  const config = STATUS_CONFIG[status];
  const dotColor = theme.colors[config.colorKey];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.lg,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.sectionLabel,
          { color: theme.colors.textSecondary, ...theme.typography.small },
        ]}
      >
        VERIFICATION STATUS
      </Text>

      <View style={styles.statusRow}>
        <View style={[styles.dot, { backgroundColor: dotColor }]} />
        <Text style={[styles.statusText, { color: theme.colors.text, ...theme.typography.h3 }]}>
          {config.label}
        </Text>
      </View>

      <Text
        style={[
          styles.description,
          { color: theme.colors.textSecondary, ...theme.typography.caption },
        ]}
      >
        {config.description}
      </Text>

      {updatedAt && (
        <Text
          style={[
            styles.updatedAt,
            { color: theme.colors.textSecondary, ...theme.typography.small },
          ]}
        >
          Last updated: {new Date(updatedAt).toLocaleDateString()}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    marginTop: 24,
    borderWidth: 1,
  },
  sectionLabel: {
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusText: {},
  description: {
    marginTop: 4,
  },
  updatedAt: {
    marginTop: 12,
  },
});
