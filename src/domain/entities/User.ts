export type BackendMode = 'firebase' | 'local';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  mode: BackendMode;
}
