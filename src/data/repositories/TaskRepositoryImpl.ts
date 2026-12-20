import { isFirebaseConfigured } from '../../core/config/firebase';
import { AppError } from '../../core/errors/AppError';
import type { Task, TaskInput } from '../../domain/entities/Task';
import type { BackendMode } from '../../domain/entities/User';
import type { TaskRepository } from '../../domain/repositories/TaskRepository';
import { FirebaseTaskDataSource } from '../datasources/FirebaseTaskDataSource';
import { LocalStorageDataSource } from '../datasources/LocalStorageDataSource';

/**
 * Offline-first TaskRepository implementation.
 * - In Firebase mode: syncs with Cloud Firestore and mirrors to AsyncStorage for fast offline startup.
 * - In Local Demo mode: persists all CRUD operations directly in AsyncStorage with initial sample tasks.
 */
export class TaskRepositoryImpl implements TaskRepository {
  private readonly mode: BackendMode;

  constructor(
    private readonly firebaseTasks: FirebaseTaskDataSource,
    private readonly localStorage: LocalStorageDataSource,
    forceMode?: BackendMode
  ) {
    this.mode = forceMode ?? (isFirebaseConfigured ? 'firebase' : 'local');
  }

  async getCachedTasks(userId: string): Promise<Task[]> {
    return this.localStorage.getTasks(userId);
  }

  async getTasks(userId: string): Promise<Task[]> {
    if (this.mode === 'firebase') {
      const remoteTasks = await this.firebaseTasks.getTasks(userId);
      await this.localStorage.saveTasks(userId, remoteTasks);
      return remoteTasks;
    }
    return this.localStorage.ensureSeededTasks(userId);
  }

  async createTask(userId: string, input: TaskInput): Promise<Task> {
    if (this.mode === 'firebase') {
      const created = await this.firebaseTasks.createTask(userId, input);
      const cached = await this.localStorage.getTasks(userId);
      await this.localStorage.saveTasks(userId, [...cached, created]);
      return created;
    }

    const now = new Date().toISOString();
    const newTask: Task = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      userId,
      title: input.title,
      description: input.description,
      dueDate: input.dueDate,
      priority: input.priority,
      completed: false,
      createdAt: now,
      updatedAt: now,
    };

    const existing = await this.localStorage.getTasks(userId);
    await this.localStorage.saveTasks(userId, [...existing, newTask]);
    return newTask;
  }

  async updateTask(
    userId: string,
    taskId: string,
    updates: Partial<TaskInput> & { completed?: boolean }
  ): Promise<Task> {
    const existing = await this.localStorage.getTasks(userId);
    const target = existing.find((t) => t.id === taskId);

    if (this.mode === 'firebase') {
      await this.firebaseTasks.updateTask(userId, taskId, updates);
      // If the local cache is missing this task, read the saved copy from
      // Firestore instead of building a blank placeholder task.
      const updatedTask: Task | null = target
        ? { ...target, ...updates, updatedAt: new Date().toISOString() }
        : await this.firebaseTasks.getTask(userId, taskId);
      if (!updatedTask) {
        throw new AppError('NOT_FOUND', 'The requested task could not be found.');
      }
      const next = target
        ? existing.map((t) => (t.id === taskId ? updatedTask : t))
        : [...existing, updatedTask];
      await this.localStorage.saveTasks(userId, next);
      return updatedTask;
    }

    if (!target) {
      throw new AppError('NOT_FOUND', 'The requested task could not be found.');
    }

    const updatedTask: Task = {
      ...target,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    const next = existing.map((t) => (t.id === taskId ? updatedTask : t));
    await this.localStorage.saveTasks(userId, next);
    return updatedTask;
  }

  async deleteTask(userId: string, taskId: string): Promise<void> {
    if (this.mode === 'firebase') {
      await this.firebaseTasks.deleteTask(userId, taskId);
    }
    const existing = await this.localStorage.getTasks(userId);
    const next = existing.filter((t) => t.id !== taskId);
    await this.localStorage.saveTasks(userId, next);
  }

  async restoreTask(userId: string, task: Task): Promise<Task> {
    if (this.mode === 'firebase') {
      await this.firebaseTasks.restoreTask(userId, task);
    }
    const existing = await this.localStorage.getTasks(userId);
    const filtered = existing.filter((t) => t.id !== task.id);
    await this.localStorage.saveTasks(userId, [...filtered, task]);
    return task;
  }
}
