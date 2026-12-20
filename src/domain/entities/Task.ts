export type TaskPriority = 'low' | 'medium' | 'high';

export type TaskStatusFilter = 'all' | 'incomplete' | 'completed';
export type TaskPriorityFilter = 'all' | TaskPriority;

export interface Task {
  id: string;
  userId: string;
  title: string;
  description: string;
  /** ISO 8601 string representing the due date */
  dueDate: string;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title: string;
  description: string;
  dueDate: string;
  priority: TaskPriority;
}

export interface TaskFilter {
  priority: TaskPriorityFilter;
  status: TaskStatusFilter;
  searchQuery: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  incomplete: number;
  dueToday: number;
  overdue: number;
  highPriorityPending: number;
  completionRate: number;
}
