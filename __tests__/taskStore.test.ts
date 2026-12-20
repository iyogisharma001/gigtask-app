import type { Task, TaskInput } from '../src/domain/entities/Task';
import type { TaskRepository } from '../src/domain/repositories/TaskRepository';
import { CreateTaskUseCase } from '../src/domain/usecases/tasks/CreateTaskUseCase';
import { DeleteTaskUseCase } from '../src/domain/usecases/tasks/DeleteTaskUseCase';
import { GetTasksUseCase } from '../src/domain/usecases/tasks/GetTasksUseCase';
import { ToggleTaskCompletionUseCase } from '../src/domain/usecases/tasks/ToggleTaskCompletionUseCase';
import { UpdateTaskUseCase } from '../src/domain/usecases/tasks/UpdateTaskUseCase';
import { createTaskStore } from '../src/presentation/state/createTaskStore';

function createInMemoryTaskRepo(initial: Task[] = []): TaskRepository {
  let store = [...initial];
  let seq = 1;

  return {
    getTasks: async (userId) => store.filter((t) => t.userId === userId),
    getCachedTasks: async (userId) => store.filter((t) => t.userId === userId),
    createTask: async (userId, input: TaskInput) => {
      const now = new Date().toISOString();
      const task: Task = {
        id: `t_${seq++}`,
        userId,
        ...input,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      store.push(task);
      return task;
    },
    updateTask: async (userId, taskId, updates) => {
      const target = store.find((t) => t.id === taskId && t.userId === userId);
      if (!target) throw new Error('Not found');
      const updated: Task = {
        ...target,
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      store = store.map((t) => (t.id === taskId ? updated : t));
      return updated;
    },
    deleteTask: async (userId, taskId) => {
      store = store.filter((t) => !(t.id === taskId && t.userId === userId));
    },
    restoreTask: async (_userId, task) => {
      store.push(task);
      return task;
    },
  };
}

describe('taskStore', () => {
  const buildStore = (initial: Task[] = []) => {
    const repo = createInMemoryTaskRepo(initial);
    return createTaskStore({
      getAll: new GetTasksUseCase(repo),
      create: new CreateTaskUseCase(repo),
      update: new UpdateTaskUseCase(repo),
      delete: new DeleteTaskUseCase(repo),
      toggleComplete: new ToggleTaskCompletionUseCase(repo),
    });
  };

  it('creates, updates, toggles, deletes, and restores a task', async () => {
    const useStore = buildStore();

    const created = await useStore.getState().createTask('u1', {
      title: '  Deliver package  ',
      description: 'Drop at reception desk',
      dueDate: '2026-12-21T23:59:59.999Z',
      priority: 'high',
    });

    expect(created).not.toBeNull();
    expect(created?.title).toBe('Deliver package');
    expect(useStore.getState().tasks).toHaveLength(1);

    await useStore
      .getState()
      .updateTask('u1', created!.id, { priority: 'low' });
    expect(useStore.getState().tasks[0].priority).toBe('low');

    await useStore.getState().toggleTaskCompletion('u1', useStore.getState().tasks[0]);
    expect(useStore.getState().tasks[0].completed).toBe(true);

    await useStore.getState().deleteTask('u1', useStore.getState().tasks[0]);
    expect(useStore.getState().tasks).toHaveLength(0);

    await useStore.getState().undoDelete('u1');
    expect(useStore.getState().tasks).toHaveLength(1);
    expect(useStore.getState().tasks[0].completed).toBe(true);
  });

  it('updates and resets filters cleanly', () => {
    const useStore = buildStore();
    useStore.getState().setPriorityFilter('high');
    useStore.getState().setStatusFilter('incomplete');
    useStore.getState().setSearchQuery('shift');

    expect(useStore.getState().filter).toEqual({
      priority: 'high',
      status: 'incomplete',
      searchQuery: 'shift',
    });

    useStore.getState().resetFilters();
    expect(useStore.getState().filter).toEqual({
      priority: 'all',
      status: 'all',
      searchQuery: '',
    });
  });
});
