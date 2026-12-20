import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Task } from '../../domain/entities/Task';
import type { AuthUser } from '../../domain/entities/User';
import { buildSeedTasks } from './seedTasks';

const TASKS_KEY_PREFIX = '@gigtask:tasks:';
const LOCAL_USERS_KEY = '@gigtask:local_users';
const LOCAL_SESSION_KEY = '@gigtask:local_session';
const SEEDED_KEY_PREFIX = '@gigtask:seeded:';

export interface StoredLocalUser {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
}

/**
 * Lightweight deterministic hash used solely for local demo-mode credentials
 * when Firebase environment variables are not configured.
 */
export function hashDemoSecret(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `demo_${(hash >>> 0).toString(16)}`;
}

export class LocalStorageDataSource {
  private tasksKey(userId: string): string {
    return `${TASKS_KEY_PREFIX}${userId}`;
  }

  private seededKey(userId: string): string {
    return `${SEEDED_KEY_PREFIX}${userId}`;
  }

  async getTasks(userId: string): Promise<Task[]> {
    const raw = await AsyncStorage.getItem(this.tasksKey(userId));
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as Task[]) : [];
    } catch {
      return [];
    }
  }

  async saveTasks(userId: string, tasks: Task[]): Promise<void> {
    await AsyncStorage.setItem(this.tasksKey(userId), JSON.stringify(tasks));
  }

  async ensureSeededTasks(userId: string): Promise<Task[]> {
    const alreadySeeded = await AsyncStorage.getItem(this.seededKey(userId));
    const existing = await this.getTasks(userId);
    if (alreadySeeded || existing.length > 0) {
      return existing;
    }
    const seed = buildSeedTasks(userId);
    await this.saveTasks(userId, seed);
    await AsyncStorage.setItem(this.seededKey(userId), 'true');
    return seed;
  }

  async getLocalUsers(): Promise<StoredLocalUser[]> {
    const raw = await AsyncStorage.getItem(LOCAL_USERS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as StoredLocalUser[]) : [];
    } catch {
      return [];
    }
  }

  async saveLocalUsers(users: StoredLocalUser[]): Promise<void> {
    await AsyncStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
  }

  async getLocalSession(): Promise<AuthUser | null> {
    const raw = await AsyncStorage.getItem(LOCAL_SESSION_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  async saveLocalSession(user: AuthUser | null): Promise<void> {
    if (!user) {
      await AsyncStorage.removeItem(LOCAL_SESSION_KEY);
      return;
    }
    await AsyncStorage.setItem(LOCAL_SESSION_KEY, JSON.stringify(user));
  }
}
