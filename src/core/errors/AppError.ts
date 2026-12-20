export type AppErrorCode =
  | 'AUTH_INVALID_CREDENTIALS'
  | 'AUTH_INVALID_EMAIL'
  | 'AUTH_USER_NOT_FOUND'
  | 'AUTH_WRONG_PASSWORD'
  | 'AUTH_EMAIL_IN_USE'
  | 'AUTH_WEAK_PASSWORD'
  | 'AUTH_TOO_MANY_REQUESTS'
  | 'AUTH_USER_DISABLED'
  | 'AUTH_NETWORK'
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'STORAGE_ERROR'
  | 'UNKNOWN';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly cause?: unknown;

  constructor(code: AppErrorCode, message: string, cause?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.cause = cause;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

/**
 * Extracts a Firebase error code string when present on an unknown thrown value.
 */
function extractErrorCode(error: unknown): string | undefined {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: unknown }).code;
    return typeof code === 'string' ? code : undefined;
  }
  return undefined;
}

/**
 * Maps Firebase Auth & Firestore error codes to typed domain AppErrors
 * with clear, user-friendly messages.
 */
export function mapFirebaseError(error: unknown): AppError {
  if (isAppError(error)) {
    return error;
  }

  const code = extractErrorCode(error);

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/invalid-login-credentials':
      return new AppError(
        'AUTH_INVALID_CREDENTIALS',
        'Invalid email or password. Please check your credentials and try again.',
        error
      );
    case 'auth/user-not-found':
      return new AppError(
        'AUTH_USER_NOT_FOUND',
        'No account found with this email address. Please sign up first.',
        error
      );
    case 'auth/wrong-password':
      return new AppError(
        'AUTH_WRONG_PASSWORD',
        'Incorrect password. Please try again.',
        error
      );
    case 'auth/invalid-email':
      return new AppError(
        'AUTH_INVALID_EMAIL',
        'Please enter a valid email address.',
        error
      );
    case 'auth/email-already-in-use':
      return new AppError(
        'AUTH_EMAIL_IN_USE',
        'An account with this email already exists. Try signing in instead.',
        error
      );
    case 'auth/weak-password':
      return new AppError(
        'AUTH_WEAK_PASSWORD',
        'Password is too weak. Please use at least 6 characters.',
        error
      );
    case 'auth/too-many-requests':
      return new AppError(
        'AUTH_TOO_MANY_REQUESTS',
        'Too many failed attempts. Please wait a moment and try again.',
        error
      );
    case 'auth/user-disabled':
      return new AppError(
        'AUTH_USER_DISABLED',
        'This account has been disabled. Please contact support.',
        error
      );
    case 'auth/network-request-failed':
    case 'unavailable':
      return new AppError(
        'AUTH_NETWORK',
        'Network error. Please check your internet connection and try again.',
        error
      );
    case 'permission-denied':
      return new AppError(
        'STORAGE_ERROR',
        'You do not have permission to access this data. Check your Firestore rules.',
        error
      );
    case 'not-found':
      return new AppError(
        'NOT_FOUND',
        'The requested task could not be found.',
        error
      );
    default: {
      const fallbackMessage =
        error instanceof Error && error.message
          ? error.message
          : 'Something went wrong. Please try again.';
      return new AppError('UNKNOWN', fallbackMessage, error);
    }
  }
}

export function getErrorMessage(error: unknown): string {
  if (isAppError(error)) {
    return error.message;
  }
  return mapFirebaseError(error).message;
}
