import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip, Text } from 'react-native-paper';
import { palette, spacing } from '../../core/theme/theme';
import type {
  TaskPriorityFilter,
  TaskStatusFilter,
} from '../../domain/entities/Task';

interface FilterBarProps {
  priority: TaskPriorityFilter;
  status: TaskStatusFilter;
  onPriorityChange: (value: TaskPriorityFilter) => void;
  onStatusChange: (value: TaskStatusFilter) => void;
  onClearAll: () => void;
  hasActiveFilters: boolean;
}

const PRIORITY_OPTIONS: { value: TaskPriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const STATUS_OPTIONS: { value: TaskStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'incomplete', label: 'Incomplete' },
  { value: 'completed', label: 'Completed' },
];

export function FilterBar({
  priority,
  status,
  onPriorityChange,
  onStatusChange,
  onClearAll,
  hasActiveFilters,
}: FilterBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text variant="labelMedium" style={styles.sectionLabel}>
          Priority
        </Text>
        {hasActiveFilters && (
          <Text
            variant="labelMedium"
            style={styles.clearLink}
            onPress={onClearAll}
          >
            Reset filters
          </Text>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {PRIORITY_OPTIONS.map((option) => {
          const selected = priority === option.value;
          return (
            <Chip
              key={option.value}
              selected={selected}
              showSelectedCheck={false}
              onPress={() => onPriorityChange(option.value)}
              mode={selected ? 'flat' : 'outlined'}
              style={[styles.chip, selected && styles.chipSelected]}
              textStyle={[styles.chipText, selected && styles.chipTextSelected]}
              compact
            >
              {option.label}
            </Chip>
          );
        })}
      </ScrollView>

      <Text
        variant="labelMedium"
        style={[styles.sectionLabel, styles.secondLabel]}
      >
        Status
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {STATUS_OPTIONS.map((option) => {
          const selected = status === option.value;
          return (
            <Chip
              key={option.value}
              selected={selected}
              showSelectedCheck={false}
              onPress={() => onStatusChange(option.value)}
              mode={selected ? 'flat' : 'outlined'}
              style={[styles.chip, selected && styles.statusChipSelected]}
              textStyle={[
                styles.chipText,
                selected && styles.statusChipTextSelected,
              ]}
              compact
            >
              {option.label}
            </Chip>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs + 2,
  },
  sectionLabel: {
    color: palette.textSecondary,
    fontWeight: '700',
    fontSize: 12,
  },
  secondLabel: {
    marginTop: spacing.sm,
    marginBottom: spacing.xs + 2,
  },
  clearLink: {
    color: palette.primary,
    fontWeight: '700',
    fontSize: 12,
  },
  chipRow: {
    gap: spacing.sm,
    paddingRight: spacing.sm,
  },
  chip: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
  },
  chipSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  statusChipSelected: {
    backgroundColor: palette.secondary,
    borderColor: palette.secondary,
  },
  chipText: {
    color: palette.textSecondary,
    fontWeight: '600',
    fontSize: 12,
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  statusChipTextSelected: {
    color: '#FFFFFF',
  },
});
