import { FirebaseAuthDataSource } from '../data/datasources/FirebaseAuthDataSource';
import { FirebaseTaskDataSource } from '../data/datasources/FirebaseTaskDataSource';
import { LocalStorageDataSource } from '../data/datasources/LocalStorageDataSource';
import { AuthRepositoryImpl } from '../data/repositories/AuthRepositoryImpl';
import { TaskRepositoryImpl } from '../data/repositories/TaskRepositoryImpl';
import { LoginUseCase } from '../domain/usecases/auth/LoginUseCase';
import { LogoutUseCase } from '../domain/usecases/auth/LogoutUseCase';
import { RegisterUseCase } from '../domain/usecases/auth/RegisterUseCase';
import { CreateTaskUseCase } from '../domain/usecases/tasks/CreateTaskUseCase';
import { DeleteTaskUseCase } from '../domain/usecases/tasks/DeleteTaskUseCase';
import { GetTasksUseCase } from '../domain/usecases/tasks/GetTasksUseCase';
import { ToggleTaskCompletionUseCase } from '../domain/usecases/tasks/ToggleTaskCompletionUseCase';
import { UpdateTaskUseCase } from '../domain/usecases/tasks/UpdateTaskUseCase';

// Data sources
const localStorageDataSource = new LocalStorageDataSource();
const firebaseAuthDataSource = new FirebaseAuthDataSource();
const firebaseTaskDataSource = new FirebaseTaskDataSource();

// Repositories
export const authRepository = new AuthRepositoryImpl(
  firebaseAuthDataSource,
  localStorageDataSource
);
export const taskRepository = new TaskRepositoryImpl(
  firebaseTaskDataSource,
  localStorageDataSource
);

// Use Cases (Dependency Injection root)
export const container = {
  auth: {
    mode: authRepository.mode,
    repository: authRepository,
    login: new LoginUseCase(authRepository),
    register: new RegisterUseCase(authRepository),
    logout: new LogoutUseCase(authRepository),
  },
  tasks: {
    repository: taskRepository,
    getAll: new GetTasksUseCase(taskRepository),
    create: new CreateTaskUseCase(taskRepository),
    update: new UpdateTaskUseCase(taskRepository),
    delete: new DeleteTaskUseCase(taskRepository),
    toggleComplete: new ToggleTaskCompletionUseCase(taskRepository),
  },
} as const;
