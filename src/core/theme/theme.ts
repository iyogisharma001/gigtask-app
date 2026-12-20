import { MD3LightTheme, type MD3Theme } from 'react-native-paper';
import type { TaskPriority } from '../../domain/entities/Task';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const palette = {
  primary: '#4338CA',
  primaryDark: '#312E81',
  primaryContainer: '#E0E7FF',
  secondary: '#0D9488',
  secondaryContainer: '#CCFBF1',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#F1F5F9',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  error: '#DC2626',
  errorContainer: '#FEE2E2',
  warning: '#D97706',
  warningContainer: '#FEF3C7',
  success: '#059669',
  successContainer: '#D1FAE5',
  overdue: '#B91C1C',
  overdueBg: '#FEF2F2',
} as const;

export const priorityColors: Record<
  TaskPriority,
  { fg: string; bg: string; border: string; label: string; icon: string }
> = {
  high: {
    fg: '#B91C1C',
    bg: '#FEE2E2',
    border: '#FCA5A5',
    label: 'High',
    icon: 'arrow-up-bold-circle',
  },
  medium: {
    fg: '#B45309',
    bg: '#FEF3C7',
    border: '#FCD34D',
    label: 'Medium',
    icon: 'minus-circle',
  },
  low: {
    fg: '#047857',
    bg: '#D1FAE5',
    border: '#6EE7B7',
    label: 'Low',
    icon: 'arrow-down-bold-circle',
  },
};

export const appTheme: MD3Theme = {
  ...MD3LightTheme,
  roundness: radius.md,
  colors: {
    ...MD3LightTheme.colors,
    primary: palette.primary,
    onPrimary: '#FFFFFF',
    primaryContainer: palette.primaryContainer,
    onPrimaryContainer: palette.primaryDark,
    secondary: palette.secondary,
    onSecondary: '#FFFFFF',
    secondaryContainer: palette.secondaryContainer,
    onSecondaryContainer: '#115E59',
    background: palette.background,
    onBackground: palette.textPrimary,
    surface: palette.surface,
    onSurface: palette.textPrimary,
    surfaceVariant: palette.surfaceVariant,
    onSurfaceVariant: palette.textSecondary,
    outline: palette.border,
    outlineVariant: '#CBD5E1',
    error: palette.error,
    errorContainer: palette.errorContainer,
    onErrorContainer: '#991B1B',
  },
};
