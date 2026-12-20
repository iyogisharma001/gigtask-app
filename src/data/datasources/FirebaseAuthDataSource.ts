import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { getFirebaseAuth } from '../../core/config/firebase';
import { mapFirebaseError } from '../../core/errors/AppError';
import type { AuthUser } from '../../domain/entities/User';
import type {
  LoginCredentials,
  RegisterCredentials,
} from '../../domain/repositories/AuthRepository';

function toAuthUser(user: FirebaseUser): AuthUser {
  return {
    id: user.uid,
    email: user.email ?? '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Gig Worker',
    mode: 'firebase',
  };
}

export class FirebaseAuthDataSource {
  async getCurrentUser(): Promise<AuthUser | null> {
    const auth = getFirebaseAuth();
    return auth.currentUser ? toAuthUser(auth.currentUser) : null;
  }

  observeAuthState(callback: (user: AuthUser | null) => void): () => void {
    const auth = getFirebaseAuth();
    return onAuthStateChanged(auth, (user) => {
      callback(user ? toAuthUser(user) : null);
    });
  }

  async login(credentials: LoginCredentials): Promise<AuthUser> {
    try {
      const auth = getFirebaseAuth();
      const result = await signInWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );
      return toAuthUser(result.user);
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async register(credentials: RegisterCredentials): Promise<AuthUser> {
    try {
      const auth = getFirebaseAuth();
      const result = await createUserWithEmailAndPassword(
        auth,
        credentials.email,
        credentials.password
      );
      if (credentials.displayName.trim()) {
        await updateProfile(result.user, {
          displayName: credentials.displayName.trim(),
        });
      }
      return {
        id: result.user.uid,
        email: result.user.email ?? credentials.email,
        displayName: credentials.displayName.trim() || 'Gig Worker',
        mode: 'firebase',
      };
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }

  async logout(): Promise<void> {
    try {
      const auth = getFirebaseAuth();
      await signOut(auth);
    } catch (error) {
      throw mapFirebaseError(error);
    }
  }
}
