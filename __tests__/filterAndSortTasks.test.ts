import {
  computeTaskStats,
  filterAndSortTasks,
} from '../src/domain/usecases/tasks/filterAndSortTasks';
import { normalizeDueDateIso } from '../src/core/utils/dateUtils';
import type { Task } from '../src/domain/entities/Task';

const baseTasks: Task[] = [
  {
    id: '1',
    userId: 'u1',
    title: 'Evening shift',
    description: 'Downtown zone',
    dueDate: normalizeDueDateIso('2026-12-22'),
    priority: 'medium',
    completed: false,
    createdAt: '2026-12-19T00:00:00.000Z',
    updatedAt: '2026-12-19T00:00:00.000Z',
  },
  {
    id: '2',
    userId: 'u1',
    title: 'Submit invoice',
    description: 'Client billing PDF',
    dueDate: normalizeDueDateIso('2026-12-20'),
    priority: 'high',
    completed: false,
    createdAt: '2026-12-19T00:00:00.000Z',
    updatedAt: '2026-12-19T00:00:00.000Z',
  },
  {
    id: '3',
    userId: 'u1',
    title: 'Log mileage',
    description: 'Weekly fuel receipts',
    dueDate: normalizeDueDateIso('2026-12-20'),
    priority: 'low',
    completed: true,
    createdAt: '2026-12-19T00:00:00.000Z',
    updatedAt: '2026-12-19T00:00:00.000Z',
  },
  {
    id: '4',
    userId: 'u1',
    title: 'Check tire pressure',
    description: 'Bike maintenance',
    dueDate: normalizeDueDateIso('2026-12-18'),
    priority: 'high',
    completed: false,
    createdAt: '2026-12-19T00:00:00.000Z',
    updatedAt: '2026-12-19T00:00:00.000Z',
  },
];

describe('filterAndSortTasks', () => {
  it('sorts tasks from earliest due date to latest, breaking ties by priority', () => {
    const result = filterAndSortTasks(baseTasks, {
      priority: 'all',
      status: 'all',
      searchQuery: '',
    });

    expect(result.map((t) => t.id)).toEqual(['4', '2', '3', '1']);
  });

  it('filters by priority correctly', () => {
    const result = filterAndSortTasks(baseTasks, {
      priority: 'high',
      status: 'all',
      searchQuery: '',
    });

    expect(result.map((t) => t.id)).toEqual(['4', '2']);
  });

  it('filters by completion status correctly', () => {
    const completed = filterAndSortTasks(baseTasks, {
      priority: 'all',
      status: 'completed',
      searchQuery: '',
    });
    const incomplete = filterAndSortTasks(baseTasks, {
      priority: 'all',
      status: 'incomplete',
      searchQuery: '',
    });

    expect(completed.map((t) => t.id)).toEqual(['3']);
    expect(incomplete.map((t) => t.id)).toEqual(['4', '2', '1']);
  });

  it('combines priority, status, and search query filters', () => {
    const result = filterAndSortTasks(baseTasks, {
      priority: 'high',
      status: 'incomplete',
      searchQuery: 'invoice',
    });

    expect(result.map((t) => t.id)).toEqual(['2']);
  });
});

describe('computeTaskStats', () => {
  it('calculates total, completed, overdue, dueToday, and completionRate accurately', () => {
    const reference = new Date(2026, 11, 20, 12, 0, 0); // Dec 20, 2026 local
    const stats = computeTaskStats(baseTasks, reference);

    expect(stats.total).toBe(4);
    expect(stats.completed).toBe(1);
    expect(stats.incomplete).toBe(3);
    expect(stats.overdue).toBe(1);
    expect(stats.dueToday).toBe(1); // Task 2 is incomplete & due Dec 20; Task 3 is completed
    expect(stats.highPriorityPending).toBe(2);
    expect(stats.completionRate).toBeCloseTo(0.25);
  });
});
