import type { AuthUser, BackendMode } from '../entities/User';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  displayName: string;
  email: string;
  password: string;
}

export interface AuthRepository {
  readonly mode: BackendMode;
  getCurrentUser(): Promise<AuthUser | null>;
  observeAuthState(callback: (user: AuthUser | null) => void): () => void;
  login(credentials: LoginCredentials): Promise<AuthUser>;
  register(credentials: RegisterCredentials): Promise<AuthUser>;
  logout(): Promise<void>;
}
