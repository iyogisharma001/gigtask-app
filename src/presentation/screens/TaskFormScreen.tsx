import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  Button,
  HelperText,
  SegmentedButtons,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { palette, radius, spacing } from '../../core/theme/theme';
import {
  normalizeDueDateIso,
  parseDueDate,
  toDateInputValue,
} from '../../core/utils/dateUtils';
import { validateTaskForm } from '../../core/utils/validators';
import type { TaskPriority } from '../../domain/entities/Task';
import { useAuthStore } from '../state/authStore';
import { useTaskStore } from '../state/taskStore';
import { DatePickerField } from '../components/DatePickerField';
import type { AppStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AppStackParamList, 'TaskForm'>;

export function TaskFormScreen({ navigation, route }: Props) {
  const taskId = route.params?.taskId;
  const user = useAuthStore((s) => s.user);
  const existingTask = useTaskStore((s) =>
    taskId ? s.tasks.find((t) => t.id === taskId) : undefined
  );
  const createTask = useTaskStore((s) => s.createTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const isSaving = useTaskStore((s) => s.isSaving);

  const isEditing = Boolean(existingTask);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(
    existingTask?.description ?? ''
  );
  const [dueDateInput, setDueDateInput] = useState(
    existingTask
      ? toDateInputValue(parseDueDate(existingTask.dueDate))
      : toDateInputValue(new Date())
  );
  const [priority, setPriority] = useState<TaskPriority>(
    existingTask?.priority ?? 'medium'
  );
  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    dueDateInput?: string;
    priority?: string;
  }>({});

  useEffect(() => {
    navigation.setOptions({
      title: isEditing ? 'Edit Task' : 'New Task',
    });
  }, [isEditing, navigation]);

  const handleSave = async () => {
    if (!user?.id) return;

    const validation = validateTaskForm({
      title,
      description,
      dueDateInput,
      priority,
    });
    setErrors(validation.errors);
    if (validation.hasErrors) return;

    const payload = {
      title: title.trim(),
      description: description.trim(),
      dueDate: normalizeDueDateIso(dueDateInput),
      priority,
    };

    const result =
      isEditing && taskId
        ? await updateTask(user.id, taskId, payload)
        : await createTask(user.id, payload);

    if (result) {
      navigation.goBack();
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Surface style={styles.card} elevation={1}>
          <TextInput
            mode="outlined"
            label="Task title"
            placeholder="e.g. Evening delivery shift"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
            }}
            maxLength={80}
            error={Boolean(errors.title)}
            style={styles.input}
          />
          {errors.title ? (
            <HelperText type="error" visible padding="none">
              {errors.title}
            </HelperText>
          ) : null}

          <TextInput
            mode="outlined"
            label="Description"
            placeholder="Add shift details, pickup location, or client notes..."
            value={description}
            onChangeText={(text) => {
              setDescription(text);
              if (errors.description) {
                setErrors((p) => ({ ...p, description: undefined }));
              }
            }}
            multiline
            numberOfLines={4}
            maxLength={500}
            error={Boolean(errors.description)}
            style={[styles.input, styles.textArea]}
          />
          {errors.description ? (
            <HelperText type="error" visible padding="none">
              {errors.description}
            </HelperText>
          ) : (
            <Text style={styles.charCount}>{description.length}/500</Text>
          )}

          <DatePickerField
            value={dueDateInput}
            onChange={(value) => {
              setDueDateInput(value);
              if (errors.dueDateInput) {
                setErrors((p) => ({ ...p, dueDateInput: undefined }));
              }
            }}
            error={errors.dueDateInput}
          />

          <Text variant="labelLarge" style={styles.sectionLabel}>
            Priority
          </Text>
          <SegmentedButtons
            value={priority}
            onValueChange={(value) => setPriority(value as TaskPriority)}
            buttons={[
              {
                value: 'low',
                label: 'Low',
                icon: 'arrow-down-bold-circle-outline',
              },
              {
                value: 'medium',
                label: 'Medium',
                icon: 'minus-circle-outline',
              },
              {
                value: 'high',
                label: 'High',
                icon: 'arrow-up-bold-circle-outline',
              },
            ]}
            style={styles.segmented}
          />

          <View style={styles.actions}>
            <Button
              mode="outlined"
              onPress={() => navigation.goBack()}
              disabled={isSaving}
              style={styles.actionButton}
            >
              Cancel
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              loading={isSaving}
              disabled={isSaving}
              style={styles.actionButton}
            >
              {isEditing ? 'Save Changes' : 'Create Task'}
            </Button>
          </View>
        </Surface>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.border,
  },
  input: {
    backgroundColor: palette.surface,
    marginBottom: spacing.xs,
  },
  textArea: {
    minHeight: 110,
    marginTop: spacing.sm,
  },
  charCount: {
    alignSelf: 'flex-end',
    fontSize: 11,
    color: palette.textMuted,
    marginBottom: spacing.md,
  },
  sectionLabel: {
    color: palette.textPrimary,
    fontWeight: '600',
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  segmented: {
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    borderRadius: radius.md,
  },
});
