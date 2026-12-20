import type { Task, TaskInput } from '../entities/Task';

export interface TaskRepository {
  getTasks(userId: string): Promise<Task[]>;
  getCachedTasks(userId: string): Promise<Task[]>;
  createTask(userId: string, input: TaskInput): Promise<Task>;
  updateTask(
    userId: string,
    taskId: string,
    updates: Partial<TaskInput> & { completed?: boolean }
  ): Promise<Task>;
  deleteTask(userId: string, taskId: string): Promise<void>;
  restoreTask(userId: string, task: Task): Promise<Task>;
}
