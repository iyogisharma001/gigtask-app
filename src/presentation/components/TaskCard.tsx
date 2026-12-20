import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  palette,
  priorityColors,
  radius,
  spacing,
} from '../../core/theme/theme';
import {
  getRelativeDueLabel,
  isDueToday,
  isOverdue,
} from '../../core/utils/dateUtils';
import type { Task } from '../../domain/entities/Task';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
  onToggleComplete: (task: Task) => void;
}

export function TaskCard({ task, onPress, onToggleComplete }: TaskCardProps) {
  const overdue = isOverdue(task.dueDate, task.completed);
  const dueToday = !task.completed && isDueToday(task.dueDate);
  const dueLabel = getRelativeDueLabel(task.dueDate, task.completed);
  const accentColor = task.completed
    ? palette.secondary
    : priorityColors[task.priority].fg;

  return (
    <Surface
      style={[styles.card, task.completed && styles.cardCompleted]}
      elevation={task.completed ? 0 : 1}
    >
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      <Pressable
        onPress={() => onToggleComplete(task)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        accessibilityLabel={`Mark "${task.title}" as ${
          task.completed ? 'incomplete' : 'completed'
        }`}
        hitSlop={10}
        style={styles.checkboxHit}
      >
        <MaterialCommunityIcons
          name={
            task.completed
              ? 'check-circle'
              : 'checkbox-blank-circle-outline'
          }
          size={24}
          color={task.completed ? palette.secondary : palette.textMuted}
        />
      </Pressable>

      <Pressable
        onPress={() => onPress(task)}
        style={styles.content}
        accessibilityRole="button"
        accessibilityLabel={`Open details for ${task.title}`}
      >
        <View style={styles.titleRow}>
          <Text
            variant="titleMedium"
            numberOfLines={1}
            style={[styles.title, task.completed && styles.titleCompleted]}
          >
            {task.title}
          </Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={20}
            color={palette.textMuted}
          />
        </View>

        {task.description ? (
          <Text
            variant="bodySmall"
            numberOfLines={2}
            style={[
              styles.description,
              task.completed && styles.descriptionCompleted,
            ]}
          >
            {task.description}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <PriorityBadge priority={task.priority} compact />

          <View
            style={[
              styles.dueChip,
              overdue && styles.dueChipOverdue,
              dueToday && styles.dueChipToday,
            ]}
          >
            <MaterialCommunityIcons
              name={overdue ? 'clock-alert-outline' : 'calendar-outline'}
              size={13}
              color={
                overdue
                  ? palette.overdue
                  : dueToday
                    ? palette.primary
                    : palette.textSecondary
              }
            />
            <Text
              style={[
                styles.dueText,
                overdue && styles.dueTextOverdue,
                dueToday && styles.dueTextToday,
              ]}
            >
              {dueLabel}
            </Text>
          </View>
        </View>
      </Pressable>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    marginBottom: spacing.sm + 2,
    borderWidth: 1,
    borderColor: palette.border,
    overflow: 'hidden',
  },
  cardCompleted: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
  },
  checkboxHit: {
    paddingLeft: spacing.md,
    paddingRight: spacing.sm,
    paddingVertical: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  title: {
    flex: 1,
    color: palette.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: palette.textMuted,
  },
  description: {
    color: palette.textSecondary,
    marginTop: 3,
    lineHeight: 18,
  },
  descriptionCompleted: {
    color: palette.textMuted,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.sm,
    flexWrap: 'wrap',
  },
  dueChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: palette.surfaceVariant,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  dueChipOverdue: {
    backgroundColor: palette.overdueBg,
  },
  dueChipToday: {
    backgroundColor: palette.primaryContainer,
  },
  dueText: {
    fontSize: 11,
    fontWeight: '600',
    color: palette.textSecondary,
  },
  dueTextOverdue: {
    color: palette.overdue,
    fontWeight: '700',
  },
  dueTextToday: {
    color: palette.primary,
    fontWeight: '700',
  },
});
