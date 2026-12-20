import type { Task } from '../../entities/Task';
import type { TaskRepository } from '../../repositories/TaskRepository';

export class GetTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string): Promise<Task[]> {
    return this.taskRepository.getTasks(userId);
  }

  getCached(userId: string): Promise<Task[]> {
    return this.taskRepository.getCachedTasks(userId);
  }
}
