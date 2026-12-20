import React, { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Chip, HelperText, Text, TextInput } from 'react-native-paper';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { palette, spacing } from '../../core/theme/theme';
import {
  addDays,
  isValidDateInput,
  parseDueDate,
  toDateInputValue,
} from '../../core/utils/dateUtils';

interface DatePickerFieldProps {
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  error?: string;
}

const QUICK_DATES = [
  { label: 'Today', offset: 0 },
  { label: 'Tomorrow', offset: 1 },
  { label: '+3 Days', offset: 3 },
  { label: 'Next Week', offset: 7 },
];

export function DatePickerField({
  value,
  onChange,
  error,
}: DatePickerFieldProps) {
  const [showNativePicker, setShowNativePicker] = useState(false);

  const selectedDate = isValidDateInput(value) ? parseDueDate(value) : new Date();

  const handleNativeChange = (
    event: DateTimePickerEvent,
    pickedDate?: Date
  ) => {
    if (Platform.OS === 'android') {
      setShowNativePicker(false);
    }
    if (event.type === 'set' && pickedDate) {
      onChange(toDateInputValue(pickedDate));
    }
  };

  return (
    <View style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>
        Due Date
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.quickRow}
      >
        {QUICK_DATES.map((item) => {
          const target = toDateInputValue(addDays(item.offset));
          const isSelected = value === target;
          return (
            <Chip
              key={item.label}
              selected={isSelected}
              showSelectedCheck={false}
              mode={isSelected ? 'flat' : 'outlined'}
              onPress={() => onChange(target)}
              style={[styles.quickChip, isSelected && styles.quickChipSelected]}
              textStyle={[
                styles.quickChipText,
                isSelected && styles.quickChipTextSelected,
              ]}
              compact
            >
              {item.label}
            </Chip>
          );
        })}
      </ScrollView>

      <TextInput
        mode="outlined"
        label="Due date (YYYY-MM-DD)"
        value={value}
        onChangeText={onChange}
        placeholder="2026-12-20"
        error={Boolean(error)}
        left={<TextInput.Icon icon="calendar" />}
        right={
          Platform.OS !== 'web' ? (
            <TextInput.Icon
              icon="calendar-edit"
              onPress={() => setShowNativePicker((prev) => !prev)}
            />
          ) : undefined
        }
        style={styles.input}
      />

      {error ? (
        <HelperText type="error" visible padding="none">
          {error}
        </HelperText>
      ) : null}

      {Platform.OS !== 'web' && showNativePicker ? (
        <View style={styles.pickerContainer}>
          <DateTimePicker
            value={selectedDate}
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            onChange={handleNativeChange}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    color: palette.textPrimary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  quickRow: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  quickChip: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
  },
  quickChipSelected: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  quickChipText: {
    color: palette.textSecondary,
    fontWeight: '600',
    fontSize: 12,
  },
  quickChipTextSelected: {
    color: palette.primaryDark,
    fontWeight: '700',
  },
  input: {
    backgroundColor: palette.surface,
  },
  pickerContainer: {
    marginTop: spacing.sm,
    backgroundColor: palette.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: 'hidden',
  },
});
