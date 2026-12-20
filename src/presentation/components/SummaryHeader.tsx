import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ProgressBar, Surface, Text } from 'react-native-paper';
import { palette, radius, spacing } from '../../core/theme/theme';
import type { TaskStats } from '../../domain/entities/Task';

interface SummaryHeaderProps {
  stats: TaskStats;
}

export function SummaryHeader({ stats }: SummaryHeaderProps) {
  const percent = Math.round(stats.completionRate * 100);

  return (
    <Surface style={styles.card} elevation={1}>
      <View style={styles.topRow}>
        <View>
          <Text variant="labelLarge" style={styles.eyebrow}>
            SHIFT PROGRESS
          </Text>
          <Text variant="titleLarge" style={styles.progressText}>
            {stats.completed} of {stats.total} completed
          </Text>
        </View>
        <View style={styles.percentBadge}>
          <Text style={styles.percentText}>{percent}%</Text>
        </View>
      </View>

      <ProgressBar
        progress={stats.completionRate}
        color={palette.secondary}
        style={styles.progressBar}
      />

      <View style={styles.metricsRow}>
        <MetricPill
          label="Due Today"
          value={stats.dueToday}
          color={palette.primary}
          bg={palette.primaryContainer}
        />
        <MetricPill
          label="High Priority"
          value={stats.highPriorityPending}
          color={palette.error}
          bg={palette.errorContainer}
        />
        <MetricPill
          label={stats.overdue > 0 ? 'Overdue' : 'Pending'}
          value={stats.overdue > 0 ? stats.overdue : stats.incomplete}
          color={stats.overdue > 0 ? palette.overdue : palette.warning}
          bg={stats.overdue > 0 ? palette.overdueBg : palette.warningContainer}
        />
      </View>
    </Surface>
  );
}

interface MetricPillProps {
  label: string;
  value: number;
  color: string;
  bg: string;
}

function MetricPill({ label, value, color, bg }: MetricPillProps) {
  return (
    <View style={[styles.metricPill, { backgroundColor: bg }]}>
      <Text style={[styles.metricValue, { color }]}>{value}</Text>
      <Text style={[styles.metricLabel, { color }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: palette.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  eyebrow: {
    color: palette.textMuted,
    letterSpacing: 0.8,
    fontSize: 11,
    fontWeight: '700',
  },
  progressText: {
    color: palette.textPrimary,
    fontWeight: '700',
    marginTop: 2,
  },
  percentBadge: {
    backgroundColor: palette.secondaryContainer,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  percentText: {
    color: '#115E59',
    fontWeight: '800',
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: palette.surfaceVariant,
    marginBottom: spacing.md,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  metricPill: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
