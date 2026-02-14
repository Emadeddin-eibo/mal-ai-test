import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider';

interface ReviewSectionProps {
  title: string;
  fields: { label: string; value: string }[];
  onEdit: () => void;
}

export function ReviewSection({ title, fields, onEdit }: ReviewSectionProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderRadius: theme.borderRadius.md,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text, ...theme.typography.h3 }]}>
          {title}
        </Text>
        <TouchableOpacity onPress={onEdit}>
          <Text style={[styles.editLink, { color: theme.colors.primary }]}>Edit</Text>
        </TouchableOpacity>
      </View>

      {fields.map((field, index) => (
        <View
          key={field.label}
          style={[
            styles.fieldRow,
            index < fields.length - 1 && {
              borderBottomWidth: StyleSheet.hairlineWidth,
              borderBottomColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary, ...theme.typography.caption }]}>
            {field.label}
          </Text>
          <Text style={[styles.fieldValue, { color: theme.colors.text, ...theme.typography.body }]}>
            {field.value || '—'}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {},
  editLink: {
    fontSize: 14,
    fontWeight: '600',
  },
  fieldRow: {
    paddingVertical: 8,
  },
  fieldLabel: {
    marginBottom: 2,
  },
  fieldValue: {},
});
