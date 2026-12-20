import { container } from '../../di/container';
import { createAuthStore } from './createAuthStore';

export { createAuthStore } from './createAuthStore';
export type { AuthDependencies, AuthState } from './createAuthStore';

export const useAuthStore = createAuthStore(container.auth);
