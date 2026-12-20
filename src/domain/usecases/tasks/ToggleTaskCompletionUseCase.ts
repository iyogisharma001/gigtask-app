import type { Task } from '../../entities/Task';
import type { TaskRepository } from '../../repositories/TaskRepository';

export class ToggleTaskCompletionUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, task: Task): Promise<Task> {
    return this.taskRepository.updateTask(userId, task.id, {
      completed: !task.completed,
    });
  }
}
