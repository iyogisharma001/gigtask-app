import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, Divider, Surface, Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { palette, radius, spacing } from '../../core/theme/theme';
import {
  formatDueDate,
  getRelativeDueLabel,
  isOverdue,
} from '../../core/utils/dateUtils';
import { useAuthStore } from '../state/authStore';
import { useTaskStore } from '../state/taskStore';
import { PriorityBadge } from '../components/PriorityBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import type { AppStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskDetail'>;

export function TaskDetailScreen({ navigation, route }: Props) {
  const { taskId } = route.params;
  const user = useAuthStore((s) => s.user);
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === taskId));
  const toggleTaskCompletion = useTaskStore((s) => s.toggleTaskCompletion);
  const deleteTask = useTaskStore((s) => s.deleteTask);

  const [confirmVisible, setConfirmVisible] = useState(false);

  if (!task) {
    return (
      <View style={styles.missingContainer}>
        <EmptyState
          icon="file-question-outline"
          title="Task not found"
          subtitle="This task may have been deleted."
          actionLabel="Back to Tasks"
          onAction={() => navigation.goBack()}
        />
      </View>
    );
  }

  const overdue = isOverdue(task.dueDate, task.completed);
  const relativeDue = getRelativeDueLabel(task.dueDate, task.completed);

  const handleToggle = async () => {
    if (!user?.id) return;
    await toggleTaskCompletion(user.id, task);
  };

  const handleDelete = async () => {
    setConfirmVisible(false);
    if (!user?.id) return;
    const deleted = await deleteTask(user.id, task);
    if (deleted) {
      navigation.goBack();
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Surface style={styles.card} elevation={1}>
        <View style={styles.badgesRow}>
          <PriorityBadge priority={task.priority} />
          <View
            style={[
              styles.statusPill,
              task.completed ? styles.statusDone : styles.statusPending,
            ]}
          >
            <MaterialCommunityIcons
              name={
                task.completed ? 'check-circle' : 'progress-clock'
              }
              size={14}
              color={task.completed ? palette.secondary : palette.primary}
            />
            <Text
              style={[
                styles.statusText,
                {
                  color: task.completed
                    ? palette.secondary
                    : palette.primary,
                },
              ]}
            >
              {task.completed ? 'Completed' : 'Incomplete'}
            </Text>
          </View>
        </View>

        <Text
          variant="headlineSmall"
          style={[styles.title, task.completed && styles.titleCompleted]}
        >
          {task.title}
        </Text>

        <Divider style={styles.divider} />

        <Text variant="labelMedium" style={styles.label}>
          Description
        </Text>
        <Text variant="bodyLarge" style={styles.description}>
          {task.description}
        </Text>

        <View style={styles.infoGrid}>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons
              name={overdue ? 'clock-alert-outline' : 'calendar-month-outline'}
              size={20}
              color={overdue ? palette.overdue : palette.primary}
            />
            <View>
              <Text variant="labelSmall" style={styles.infoLabel}>
                Due Date
              </Text>
              <Text
                variant="bodyMedium"
                style={[
                  styles.infoValue,
                  overdue && { color: palette.overdue },
                ]}
              >
                {formatDueDate(task.dueDate)} ({relativeDue})
              </Text>
            </View>
          </View>
        </View>
      </Surface>

      <View style={styles.actions}>
        <Button
          mode="contained"
          icon={task.completed ? 'restore' : 'check'}
          onPress={handleToggle}
          buttonColor={task.completed ? palette.primary : palette.secondary}
          contentStyle={styles.buttonContent}
          style={styles.button}
        >
          {task.completed ? 'Mark as Incomplete' : 'Mark as Completed'}
        </Button>

        <View style={styles.secondaryActions}>
          <Button
            mode="outlined"
            icon="pencil-outline"
            onPress={() => navigation.navigate('TaskForm', { taskId: task.id })}
            style={styles.flexButton}
          >
            Edit
          </Button>
          <Button
            mode="outlined"
            icon="trash-can-outline"
            textColor={palette.error}
            onPress={() => setConfirmVisible(true)}
            style={[styles.flexButton, styles.deleteButton]}
          >
            Delete
          </Button>
        </View>
      </View>

      <ConfirmDialog
        visible={confirmVisible}
        title="Delete task?"
        message={`"${task.title}" will be removed from your task list.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setConfirmVisible(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  missingContainer: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: palette.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  statusDone: {
    backgroundColor: palette.secondaryContainer,
  },
  statusPending: {
    backgroundColor: palette.primaryContainer,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: palette.textPrimary,
    fontWeight: '800',
    lineHeight: 30,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: palette.textMuted,
  },
  divider: {
    marginVertical: spacing.lg,
  },
  label: {
    color: palette.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    fontWeight: '700',
    marginBottom: spacing.xs + 2,
  },
  description: {
    color: palette.textSecondary,
    lineHeight: 24,
  },
  infoGrid: {
    marginTop: spacing.xl,
    backgroundColor: palette.surfaceVariant,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  infoLabel: {
    color: palette.textMuted,
    fontWeight: '600',
  },
  infoValue: {
    color: palette.textPrimary,
    fontWeight: '700',
    marginTop: 1,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  button: {
    borderRadius: radius.md,
  },
  buttonContent: {
    paddingVertical: spacing.xs + 2,
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flexButton: {
    flex: 1,
    borderRadius: radius.md,
  },
  deleteButton: {
    borderColor: '#FECACA',
  },
});
