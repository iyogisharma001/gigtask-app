import React, { useMemo } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  FAB,
  Searchbar,
  Snackbar,
  Text,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { palette, radius, spacing } from '../../core/theme/theme';
import {
  computeTaskStats,
  filterAndSortTasks,
} from '../../domain/usecases/tasks/filterAndSortTasks';
import type { Task } from '../../domain/entities/Task';
import { useAuthStore } from '../state/authStore';
import { useTaskStore } from '../state/taskStore';
import { SummaryHeader } from '../components/SummaryHeader';
import { FilterBar } from '../components/FilterBar';
import { TaskCard } from '../components/TaskCard';
import { EmptyState } from '../components/EmptyState';
import type { AppStackParamList } from '../navigation/types';

type Nav = NativeStackNavigationProp<AppStackParamList>;

export function TaskListScreen() {
  const navigation = useNavigation<Nav>();
  const user = useAuthStore((s) => s.user);

  const tasks = useTaskStore((s) => s.tasks);
  const filter = useTaskStore((s) => s.filter);
  const isLoading = useTaskStore((s) => s.isLoading);
  const isRefreshing = useTaskStore((s) => s.isRefreshing);
  const error = useTaskStore((s) => s.error);
  const toast = useTaskStore((s) => s.toast);

  const refreshTasks = useTaskStore((s) => s.refreshTasks);
  const toggleTaskCompletion = useTaskStore((s) => s.toggleTaskCompletion);
  const undoDelete = useTaskStore((s) => s.undoDelete);
  const setPriorityFilter = useTaskStore((s) => s.setPriorityFilter);
  const setStatusFilter = useTaskStore((s) => s.setStatusFilter);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const resetFilters = useTaskStore((s) => s.resetFilters);
  const clearError = useTaskStore((s) => s.clearError);
  const clearToast = useTaskStore((s) => s.clearToast);

  const visibleTasks = useMemo(
    () => filterAndSortTasks(tasks, filter),
    [tasks, filter]
  );

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const hasActiveFilters =
    filter.priority !== 'all' ||
    filter.status !== 'all' ||
    filter.searchQuery.trim().length > 0;

  const firstName = user?.displayName?.split(' ')[0] || 'there';

  const handleToggle = (task: Task) => {
    if (!user?.id) return;
    void toggleTaskCompletion(user.id, task);
  };

  const handleRefresh = () => {
    if (!user?.id) return;
    void refreshTasks(user.id);
  };

  const renderHeader = () => (
    <View>
      <View style={styles.greetingRow}>
        <View>
          <Text variant="headlineSmall" style={styles.greeting}>
            Hi, {firstName}
          </Text>
          <Text variant="bodySmall" style={styles.subGreeting}>
            Sorted by due date (earliest first)
          </Text>
        </View>
      </View>

      <SummaryHeader stats={stats} />

      <Searchbar
        placeholder="Search tasks..."
        value={filter.searchQuery}
        onChangeText={setSearchQuery}
        style={styles.searchBar}
        inputStyle={styles.searchInput}
        elevation={0}
      />

      <FilterBar
        priority={filter.priority}
        status={filter.status}
        onPriorityChange={setPriorityFilter}
        onStatusChange={setStatusFilter}
        onClearAll={resetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorDismiss} onPress={clearError}>
            Dismiss
          </Text>
        </View>
      ) : null}

      <View style={styles.listHeaderRow}>
        <Text variant="titleSmall" style={styles.listHeaderTitle}>
          Tasks ({visibleTasks.length})
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {isLoading && tasks.length === 0 ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text variant="bodyMedium" style={styles.loadingText}>
            Syncing your tasks...
          </Text>
        </View>
      ) : (
        <FlatList
          data={visibleTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader()}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onPress={(task) =>
                navigation.navigate('TaskDetail', { taskId: task.id })
              }
              onToggleComplete={handleToggle}
            />
          )}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={[palette.primary]}
              tintColor={palette.primary}
            />
          }
          ListEmptyComponent={
            hasActiveFilters ? (
              <EmptyState
                icon="filter-remove-outline"
                title="No matching tasks"
                subtitle="Try clearing your search or adjusting priority and status filters."
                actionLabel="Reset Filters"
                onAction={resetFilters}
              />
            ) : (
              <EmptyState
                icon="clipboard-plus-outline"
                title="No tasks yet"
                subtitle="Add your first shift, delivery, or freelance task to stay organized."
                actionLabel="Create Task"
                onAction={() => navigation.navigate('TaskForm')}
              />
            )
          }
        />
      )}

      <FAB
        icon="plus"
        label="New Task"
        onPress={() => navigation.navigate('TaskForm')}
        style={styles.fab}
        color="#FFFFFF"
      />

      <Snackbar
        visible={Boolean(toast)}
        onDismiss={clearToast}
        duration={3500}
        action={
          toast?.canUndo && user?.id
            ? {
                label: 'Undo',
                onPress: () => void undoDelete(user.id),
              }
            : undefined
        }
        style={styles.snackbar}
      >
        {toast?.message ?? ''}
      </Snackbar>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 110,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  greeting: {
    color: palette.textPrimary,
    fontWeight: '800',
  },
  subGreeting: {
    color: palette.textSecondary,
    marginTop: 2,
  },
  searchBar: {
    backgroundColor: palette.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: spacing.md,
    height: 46,
  },
  searchInput: {
    minHeight: 0,
    fontSize: 14,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.errorContainer,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  errorText: {
    flex: 1,
    color: '#991B1B',
    fontSize: 13,
    fontWeight: '600',
  },
  errorDismiss: {
    color: '#991B1B',
    fontWeight: '800',
    fontSize: 12,
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  listHeaderTitle: {
    color: palette.textPrimary,
    fontWeight: '700',
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: palette.textSecondary,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    backgroundColor: palette.primary,
    borderRadius: radius.lg,
  },
  snackbar: {
    marginBottom: 80,
  },
});
