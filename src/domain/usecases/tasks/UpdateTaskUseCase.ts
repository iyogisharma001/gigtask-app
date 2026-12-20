import type { Task, TaskInput } from '../../entities/Task';
import type { TaskRepository } from '../../repositories/TaskRepository';

export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(
    userId: string,
    taskId: string,
    updates: Partial<TaskInput> & { completed?: boolean }
  ): Promise<Task> {
    const cleaned: Partial<TaskInput> & { completed?: boolean } = {
      ...updates,
    };
    if (typeof cleaned.title === 'string') {
      cleaned.title = cleaned.title.trim();
    }
    if (typeof cleaned.description === 'string') {
      cleaned.description = cleaned.description.trim();
    }
    return this.taskRepository.updateTask(userId, taskId, cleaned);
  }
}
