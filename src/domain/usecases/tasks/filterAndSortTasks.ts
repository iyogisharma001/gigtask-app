import type {
  Task,
  TaskFilter,
  TaskPriority,
  TaskStats,
} from '../../entities/Task';
import {
  compareDueDatesAsc,
  isDueToday,
  isOverdue,
} from '../../../core/utils/dateUtils';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

/**
 * Pure domain logic to filter tasks by priority, completion status, and search query,
 * then sort by due date (earliest to latest). Ties break by priority (high first) then title.
 */
export function filterAndSortTasks(tasks: Task[], filter: TaskFilter): Task[] {
  const query = filter.searchQuery.trim().toLowerCase();

  return tasks
    .filter((task) => {
      if (filter.priority !== 'all' && task.priority !== filter.priority) {
        return false;
      }
      if (filter.status === 'completed' && !task.completed) {
        return false;
      }
      if (filter.status === 'incomplete' && task.completed) {
        return false;
      }
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesDesc = task.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) {
          return false;
        }
      }
      return true;
    })
    .slice()
    .sort((a, b) => {
      const dateDiff = compareDueDatesAsc(a.dueDate, b.dueDate);
      if (dateDiff !== 0) return dateDiff;

      const priorityDiff =
        PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (priorityDiff !== 0) return priorityDiff;

      return a.title.localeCompare(b.title);
    });
}

export function computeTaskStats(
  tasks: Task[],
  referenceDate: Date = new Date()
): TaskStats {
  const total = tasks.length;
  let completed = 0;
  let dueToday = 0;
  let overdue = 0;
  let highPriorityPending = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
      continue;
    }
    if (isDueToday(task.dueDate, referenceDate)) {
      dueToday += 1;
    }
    if (isOverdue(task.dueDate, task.completed, referenceDate)) {
      overdue += 1;
    }
    if (task.priority === 'high') {
      highPriorityPending += 1;
    }
  }

  const incomplete = total - completed;
  const completionRate = total === 0 ? 0 : completed / total;

  return {
    total,
    completed,
    incomplete,
    dueToday,
    overdue,
    highPriorityPending,
    completionRate,
  };
}
