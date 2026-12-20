import { create } from 'zustand';
import { getErrorMessage } from '../../core/errors/AppError';
import type {
  Task,
  TaskFilter,
  TaskInput,
  TaskPriorityFilter,
  TaskStatusFilter,
} from '../../domain/entities/Task';
import { CreateTaskUseCase } from '../../domain/usecases/tasks/CreateTaskUseCase';
import { DeleteTaskUseCase } from '../../domain/usecases/tasks/DeleteTaskUseCase';
import { GetTasksUseCase } from '../../domain/usecases/tasks/GetTasksUseCase';
import { ToggleTaskCompletionUseCase } from '../../domain/usecases/tasks/ToggleTaskCompletionUseCase';
import { UpdateTaskUseCase } from '../../domain/usecases/tasks/UpdateTaskUseCase';

export interface TaskDependencies {
  getAll: GetTasksUseCase;
  create: CreateTaskUseCase;
  update: UpdateTaskUseCase;
  delete: DeleteTaskUseCase;
  toggleComplete: ToggleTaskCompletionUseCase;
}

export interface ToastNotice {
  message: string;
  canUndo?: boolean;
}

export interface TaskState {
  tasks: Task[];
  filter: TaskFilter;
  isLoading: boolean;
  isRefreshing: boolean;
  isSaving: boolean;
  error: string | null;
  toast: ToastNotice | null;
  lastDeletedTask: Task | null;

  // Actions (BLoC-style events)
  loadTasks: (userId: string) => Promise<void>;
  refreshTasks: (userId: string) => Promise<void>;
  createTask: (userId: string, input: TaskInput) => Promise<Task | null>;
  updateTask: (
    userId: string,
    taskId: string,
    updates: Partial<TaskInput> & { completed?: boolean }
  ) => Promise<Task | null>;
  toggleTaskCompletion: (userId: string, task: Task) => Promise<void>;
  deleteTask: (userId: string, task: Task) => Promise<boolean>;
  undoDelete: (userId: string) => Promise<void>;
  setPriorityFilter: (priority: TaskPriorityFilter) => void;
  setStatusFilter: (status: TaskStatusFilter) => void;
  setSearchQuery: (searchQuery: string) => void;
  resetFilters: () => void;
  clearError: () => void;
  clearToast: () => void;
  reset: () => void;
}

const DEFAULT_FILTER: TaskFilter = {
  priority: 'all',
  status: 'all',
  searchQuery: '',
};

export function createTaskStore(deps: TaskDependencies) {
  return create<TaskState>((set, get) => ({
    tasks: [],
    filter: { ...DEFAULT_FILTER },
    isLoading: false,
    isRefreshing: false,
    isSaving: false,
    error: null,
    toast: null,
    lastDeletedTask: null,

    loadTasks: async (userId) => {
      set({ isLoading: true, error: null });
      try {
        // Hydrate immediately from local cache for offline-first responsiveness
        const cached = await deps.getAll.getCached(userId);
        if (cached.length > 0) {
          set({ tasks: cached });
        }
        const tasks = await deps.getAll.execute(userId);
        set({ tasks, isLoading: false });
      } catch (err) {
        set({ isLoading: false, error: getErrorMessage(err) });
      }
    },

    refreshTasks: async (userId) => {
      set({ isRefreshing: true, error: null });
      try {
        const tasks = await deps.getAll.execute(userId);
        set({ tasks, isRefreshing: false });
      } catch (err) {
        set({ isRefreshing: false, error: getErrorMessage(err) });
      }
    },

    createTask: async (userId, input) => {
      set({ isSaving: true, error: null });
      try {
        const created = await deps.create.execute(userId, input);
        set((state) => ({
          tasks: [...state.tasks, created],
          isSaving: false,
          toast: { message: 'Task created successfully.' },
        }));
        return created;
      } catch (err) {
        set({ isSaving: false, error: getErrorMessage(err) });
        return null;
      }
    },

    updateTask: async (userId, taskId, updates) => {
      set({ isSaving: true, error: null });
      try {
        const updated = await deps.update.execute(userId, taskId, updates);
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
          isSaving: false,
          toast: { message: 'Task updated.' },
        }));
        return updated;
      } catch (err) {
        set({ isSaving: false, error: getErrorMessage(err) });
        return null;
      }
    },

    toggleTaskCompletion: async (userId, task) => {
      const previous = get().tasks;
      const optimistic: Task = {
        ...task,
        completed: !task.completed,
        updatedAt: new Date().toISOString(),
      };

      set({
        tasks: previous.map((t) => (t.id === task.id ? optimistic : t)),
        error: null,
      });

      try {
        const persisted = await deps.toggleComplete.execute(userId, task);
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === task.id ? persisted : t)),
          toast: {
            message: persisted.completed
              ? 'Task marked as completed.'
              : 'Task marked as incomplete.',
          },
        }));
      } catch (err) {
        // Roll back on failure
        set({ tasks: previous, error: getErrorMessage(err) });
      }
    },

    deleteTask: async (userId, task) => {
      const previous = get().tasks;
      set({
        tasks: previous.filter((t) => t.id !== task.id),
        lastDeletedTask: task,
        error: null,
      });

      try {
        await deps.delete.execute(userId, task.id);
        set({
          toast: { message: 'Task deleted.', canUndo: true },
        });
        return true;
      } catch (err) {
        set({
          tasks: previous,
          lastDeletedTask: null,
          error: getErrorMessage(err),
        });
        return false;
      }
    },

    undoDelete: async (userId) => {
      const taskToRestore = get().lastDeletedTask;
      if (!taskToRestore) return;

      set({ lastDeletedTask: null, toast: null });
      try {
        const restored = await deps.delete.restore(userId, taskToRestore);
        set((state) => ({
          tasks: [
            ...state.tasks.filter((t) => t.id !== restored.id),
            restored,
          ],
          toast: { message: 'Task restored.' },
        }));
      } catch (err) {
        set({ error: getErrorMessage(err) });
      }
    },

    setPriorityFilter: (priority) =>
      set((state) => ({ filter: { ...state.filter, priority } })),

    setStatusFilter: (status) =>
      set((state) => ({ filter: { ...state.filter, status } })),

    setSearchQuery: (searchQuery) =>
      set((state) => ({ filter: { ...state.filter, searchQuery } })),

    resetFilters: () => set({ filter: { ...DEFAULT_FILTER } }),

    clearError: () => set({ error: null }),
    clearToast: () => set({ toast: null }),

    reset: () =>
      set({
        tasks: [],
        filter: { ...DEFAULT_FILTER },
        isLoading: false,
        isRefreshing: false,
        isSaving: false,
        error: null,
        toast: null,
        lastDeletedTask: null,
      }),
  }));
}
