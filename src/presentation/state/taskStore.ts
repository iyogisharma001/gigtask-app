import { container } from '../../di/container';
import { createTaskStore } from './createTaskStore';

export { createTaskStore } from './createTaskStore';
export type { TaskDependencies, TaskState, ToastNotice } from './createTaskStore';

export const useTaskStore = createTaskStore(container.tasks);
