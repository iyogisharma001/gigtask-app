import type { Task } from '../../domain/entities/Task';

export interface FirestoreTaskDto {
  title: string;
  description: string;
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export function fromFirestoreTask(
  id: string,
  userId: string,
  data: Record<string, unknown>
): Task {
  const priority =
    data.priority === 'high' ||
    data.priority === 'medium' ||
    data.priority === 'low'
      ? data.priority
      : 'medium';

  const now = new Date().toISOString();

  return {
    id,
    userId,
    title: typeof data.title === 'string' ? data.title : 'Untitled Task',
    description: typeof data.description === 'string' ? data.description : '',
    dueDate: typeof data.dueDate === 'string' ? data.dueDate : now,
    priority,
    completed: Boolean(data.completed),
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : now,
    updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : now,
  };
}

export function toFirestoreTask(task: Task): FirestoreTaskDto {
  return {
    title: task.title,
    description: task.description,
    dueDate: task.dueDate,
    priority: task.priority,
    completed: task.completed,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}
