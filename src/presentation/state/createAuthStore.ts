import { create } from 'zustand';
import { getErrorMessage } from '../../core/errors/AppError';
import type { AuthUser, BackendMode } from '../../domain/entities/User';
import type {
  AuthRepository,
  LoginCredentials,
  RegisterCredentials,
} from '../../domain/repositories/AuthRepository';
import { LoginUseCase } from '../../domain/usecases/auth/LoginUseCase';
import { LogoutUseCase } from '../../domain/usecases/auth/LogoutUseCase';
import { RegisterUseCase } from '../../domain/usecases/auth/RegisterUseCase';

export interface AuthDependencies {
  mode: BackendMode;
  repository: AuthRepository;
  login: LoginUseCase;
  register: RegisterUseCase;
  logout: LogoutUseCase;
}

export interface AuthState {
  user: AuthUser | null;
  mode: BackendMode;
  initialized: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions (BLoC-style events)
  subscribe: () => () => void;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (credentials: RegisterCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export function createAuthStore(deps: AuthDependencies) {
  return create<AuthState>((set) => ({
    user: null,
    mode: deps.mode,
    initialized: false,
    isLoading: false,
    error: null,

    subscribe: () => {
      return deps.repository.observeAuthState((user) => {
        set({ user, initialized: true });
      });
    },

    login: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const user = await deps.login.execute(credentials);
        set({ user, isLoading: false, error: null, initialized: true });
        return true;
      } catch (err) {
        set({ isLoading: false, error: getErrorMessage(err) });
        return false;
      }
    },

    register: async (credentials) => {
      set({ isLoading: true, error: null });
      try {
        const user = await deps.register.execute(credentials);
        set({ user, isLoading: false, error: null, initialized: true });
        return true;
      } catch (err) {
        set({ isLoading: false, error: getErrorMessage(err) });
        return false;
      }
    },

    logout: async () => {
      set({ isLoading: true, error: null });
      try {
        await deps.logout.execute();
        set({ user: null, isLoading: false });
      } catch (err) {
        set({ isLoading: false, error: getErrorMessage(err) });
      }
    },

    clearError: () => set({ error: null }),
  }));
}
