import type { Task } from '../../entities/Task';
import type { TaskRepository } from '../../repositories/TaskRepository';

export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, taskId: string): Promise<void> {
    return this.taskRepository.deleteTask(userId, taskId);
  }

  restore(userId: string, task: Task): Promise<Task> {
    return this.taskRepository.restoreTask(userId, task);
  }
}
