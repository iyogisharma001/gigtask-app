import { isFirebaseConfigured } from '../../core/config/firebase';
import { AppError } from '../../core/errors/AppError';
import type { AuthUser, BackendMode } from '../../domain/entities/User';
import type {
  AuthRepository,
  LoginCredentials,
  RegisterCredentials,
} from '../../domain/repositories/AuthRepository';
import { FirebaseAuthDataSource } from '../datasources/FirebaseAuthDataSource';
import {
  hashDemoSecret,
  LocalStorageDataSource,
} from '../datasources/LocalStorageDataSource';

/**
 * AuthRepository implementation that uses Firebase Authentication (email/password)
 * whenever Firebase environment variables are configured, and seamlessly falls back
 * to a persistent AsyncStorage local demo adapter otherwise.
 */
export class AuthRepositoryImpl implements AuthRepository {
  public readonly mode: BackendMode;
  private listeners = new Set<(user: AuthUser | null) => void>();

  constructor(
    private readonly firebaseAuth: FirebaseAuthDataSource,
    private readonly localStorage: LocalStorageDataSource,
    forceMode?: BackendMode
  ) {
    this.mode = forceMode ?? (isFirebaseConfigured ? 'firebase' : 'local');
  }

  private notifyListeners(user: AuthUser | null): void {
    this.listeners.forEach((listener) => listener(user));
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    if (this.mode === 'firebase') {
      return this.firebaseAuth.getCurrentUser();
    }
    return this.localStorage.getLocalSession();
  }

  observeAuthState(callback: (user: AuthUser | null) => void): () => void {
    if (this.mode === 'firebase') {
      return this.firebaseAuth.observeAuthState(callback);
    }

    this.listeners.add(callback);
    void this.localStorage.getLocalSession().then((session) => {
      if (this.listeners.has(callback)) {
        callback(session);
      }
    });

    return () => {
      this.listeners.delete(callback);
    };
  }

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    if (this.mode === 'firebase') {
      return this.firebaseAuth.login(credentials);
    }

    const email = credentials.email.trim().toLowerCase();
    const users = await this.localStorage.getLocalUsers();
    const found = users.find((u) => u.email === email);

    if (!found) {
      throw new AppError(
        'AUTH_USER_NOT_FOUND',
        'No account found with this email address. Please sign up first.'
      );
    }

    if (found.passwordHash !== hashDemoSecret(credentials.password)) {
      throw new AppError(
        'AUTH_INVALID_CREDENTIALS',
        'Invalid email or password. Please check your credentials and try again.'
      );
    }

    const user: AuthUser = {
      id: found.id,
      email: found.email,
      displayName: found.displayName,
      mode: 'local',
    };

    await this.localStorage.saveLocalSession(user);
    this.notifyListeners(user);
    return user;
  }

  async register(credentials: RegisterCredentials): Promise<AuthUser> {
    if (this.mode === 'firebase') {
      return this.firebaseAuth.register(credentials);
    }

    const email = credentials.email.trim().toLowerCase();
    const users = await this.localStorage.getLocalUsers();
    const exists = users.some((u) => u.email === email);

    if (exists) {
      throw new AppError(
        'AUTH_EMAIL_IN_USE',
        'An account with this email already exists. Try signing in instead.'
      );
    }

    if (credentials.password.length < 6) {
      throw new AppError(
        'AUTH_WEAK_PASSWORD',
        'Password is too weak. Please use at least 6 characters.'
      );
    }

    const newUser = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email,
      displayName: credentials.displayName.trim() || 'Gig Worker',
      passwordHash: hashDemoSecret(credentials.password),
    };

    await this.localStorage.saveLocalUsers([...users, newUser]);

    const authUser: AuthUser = {
      id: newUser.id,
      email: newUser.email,
      displayName: newUser.displayName,
      mode: 'local',
    };

    await this.localStorage.saveLocalSession(authUser);
    await this.localStorage.ensureSeededTasks(authUser.id);
    this.notifyListeners(authUser);
    return authUser;
  }

  async logout(): Promise<void> {
    if (this.mode === 'firebase') {
      return this.firebaseAuth.logout();
    }
    await this.localStorage.saveLocalSession(null);
    this.notifyListeners(null);
  }
}
