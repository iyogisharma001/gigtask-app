import type { Task, TaskInput } from '../../entities/Task';
import type { TaskRepository } from '../../repositories/TaskRepository';

export class CreateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  execute(userId: string, input: TaskInput): Promise<Task> {
    return this.taskRepository.createTask(userId, {
      title: input.title.trim(),
      description: input.description.trim(),
      dueDate: input.dueDate,
      priority: input.priority,
    });
  }
}
