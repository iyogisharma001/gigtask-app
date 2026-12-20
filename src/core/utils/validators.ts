import type { TaskPriority } from '../../domain/entities/Task';
import { isValidDateInput } from './dateUtils';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export interface FieldErrors<T extends string> {
  hasErrors: boolean;
  errors: Partial<Record<T, string>>;
}

export function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return undefined;
}

export function validatePassword(
  password: string,
  options: { requireMinLength?: boolean } = {}
): string | undefined {
  const { requireMinLength = true } = options;
  if (!password) {
    return 'Password is required.';
  }
  if (requireMinLength && password.length < 6) {
    return 'Password must be at least 6 characters.';
  }
  return undefined;
}

export function validateDisplayName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'Full name is required.';
  }
  if (trimmed.length < 2) {
    return 'Name must be at least 2 characters.';
  }
  return undefined;
}

export function validateLoginForm(
  email: string,
  password: string
): FieldErrors<'email' | 'password'> {
  const errors: Partial<Record<'email' | 'password', string>> = {};
  const emailErr = validateEmail(email);
  const passwordErr = validatePassword(password, { requireMinLength: false });
  if (emailErr) errors.email = emailErr;
  if (passwordErr) errors.password = passwordErr;
  return { hasErrors: Object.keys(errors).length > 0, errors };
}

export function validateRegisterForm(
  displayName: string,
  email: string,
  password: string,
  confirmPassword: string
): FieldErrors<'displayName' | 'email' | 'password' | 'confirmPassword'> {
  const errors: Partial<
    Record<'displayName' | 'email' | 'password' | 'confirmPassword', string>
  > = {};

  const nameErr = validateDisplayName(displayName);
  const emailErr = validateEmail(email);
  const passwordErr = validatePassword(password, { requireMinLength: true });

  if (nameErr) errors.displayName = nameErr;
  if (emailErr) errors.email = emailErr;
  if (passwordErr) errors.password = passwordErr;
  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return { hasErrors: Object.keys(errors).length > 0, errors };
}

export interface TaskFormDraft {
  title: string;
  description: string;
  dueDateInput: string; // YYYY-MM-DD
  priority: TaskPriority;
}

export function validateTaskForm(
  draft: TaskFormDraft
): FieldErrors<'title' | 'description' | 'dueDateInput' | 'priority'> {
  const errors: Partial<
    Record<'title' | 'description' | 'dueDateInput' | 'priority', string>
  > = {};

  const title = draft.title.trim();
  const description = draft.description.trim();

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters.';
  } else if (title.length > 80) {
    errors.title = 'Title must be 80 characters or fewer.';
  }

  if (!description) {
    errors.description = 'Description is required.';
  } else if (description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!draft.dueDateInput.trim()) {
    errors.dueDateInput = 'Due date is required.';
  } else if (!isValidDateInput(draft.dueDateInput)) {
    errors.dueDateInput = 'Enter a valid date in YYYY-MM-DD format.';
  }

  if (!['low', 'medium', 'high'].includes(draft.priority)) {
    errors.priority = 'Select a valid priority.';
  }

  return { hasErrors: Object.keys(errors).length > 0, errors };
}
