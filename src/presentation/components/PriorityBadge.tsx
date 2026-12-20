import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { priorityColors, radius, spacing } from '../../core/theme/theme';
import type { TaskPriority } from '../../domain/entities/Task';

interface PriorityBadgeProps {
  priority: TaskPriority;
  compact?: boolean;
}

export function PriorityBadge({
  priority,
  compact = false,
}: PriorityBadgeProps) {
  const token = priorityColors[priority];

  return (
    <View
      style={[
        styles.badge,
        compact && styles.badgeCompact,
        { backgroundColor: token.bg, borderColor: token.border },
      ]}
    >
      <MaterialCommunityIcons
        name={token.icon as keyof typeof MaterialCommunityIcons.glyphMap}
        size={compact ? 12 : 14}
        color={token.fg}
      />
      <Text
        style={[
          styles.label,
          compact && styles.labelCompact,
          { color: token.fg },
        ]}
      >
        {token.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeCompact: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 11,
  },
});
