import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Avatar,
  Button,
  Divider,
  List,
  Surface,
  Text,
} from 'react-native-paper';
import { palette, radius, spacing } from '../../core/theme/theme';
import { computeTaskStats } from '../../domain/usecases/tasks/filterAndSortTasks';
import { useAuthStore } from '../state/authStore';
import { useTaskStore } from '../state/taskStore';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const logout = useAuthStore((s) => s.logout);
  const tasks = useTaskStore((s) => s.tasks);

  const [logoutConfirm, setLogoutConfirm] = useState(false);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const initials = (user?.displayName || 'GW')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="headlineSmall" style={styles.headerTitle}>
          Profile
        </Text>

        <Surface style={styles.profileCard} elevation={1}>
          <Avatar.Text
            size={64}
            label={initials}
            style={styles.avatar}
            color="#FFFFFF"
          />
          <Text variant="titleLarge" style={styles.name}>
            {user?.displayName ?? 'Gig Worker'}
          </Text>
          <Text variant="bodyMedium" style={styles.email}>
            {user?.email}
          </Text>
          <View
            style={[
              styles.modeBadge,
              mode === 'firebase' ? styles.firebaseBadge : styles.localBadge,
            ]}
          >
            <Text
              style={[
                styles.modeText,
                {
                  color:
                    mode === 'firebase' ? palette.secondary : palette.primary,
                },
              ]}
            >
              {mode === 'firebase'
                ? 'Firebase Auth + Cloud Firestore'
                : 'Local Demo Mode (AsyncStorage)'}
            </Text>
          </View>
        </Surface>

        <Surface style={styles.sectionCard} elevation={1}>
          <List.Section>
            <List.Subheader style={styles.subheader}>
              Productivity Summary
            </List.Subheader>
            <List.Item
              title="Total tasks"
              right={() => <Text style={styles.statValue}>{stats.total}</Text>}
              left={(props) => (
                <List.Icon {...props} icon="format-list-checks" />
              )}
            />
            <Divider />
            <List.Item
              title="Completed tasks"
              right={() => (
                <Text style={[styles.statValue, { color: palette.secondary }]}>
                  {stats.completed}
                </Text>
              )}
              left={(props) => (
                <List.Icon {...props} icon="check-circle-outline" />
              )}
            />
            <Divider />
            <List.Item
              title="High priority pending"
              right={() => (
                <Text style={[styles.statValue, { color: palette.error }]}>
                  {stats.highPriorityPending}
                </Text>
              )}
              left={(props) => (
                <List.Icon {...props} icon="alert-circle-outline" />
              )}
            />
          </List.Section>
        </Surface>

        <Surface style={styles.sectionCard} elevation={1}>
          <List.Section>
            <List.Subheader style={styles.subheader}>
              App Info
            </List.Subheader>
            <List.Item
              title="Architecture"
              description="Clean Architecture + Zustand (BLoC-style stores)"
              left={(props) => <List.Icon {...props} icon="layers-outline" />}
            />
            <Divider />
            <List.Item
              title="Version"
              description="1.0.0"
              left={(props) => (
                <List.Icon {...props} icon="information-outline" />
              )}
            />
          </List.Section>
        </Surface>

        <Button
          mode="outlined"
          icon="logout"
          textColor={palette.error}
          onPress={() => setLogoutConfirm(true)}
          style={styles.logoutButton}
          contentStyle={styles.logoutContent}
        >
          Sign Out
        </Button>

        <ConfirmDialog
          visible={logoutConfirm}
          title="Sign out?"
          message="You can sign back in anytime to access your saved tasks."
          confirmLabel="Sign Out"
          destructive
          onConfirm={() => {
            setLogoutConfirm(false);
            void logout();
          }}
          onCancel={() => setLogoutConfirm(false)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  container: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerTitle: {
    color: palette.textPrimary,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  profileCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: spacing.md,
  },
  avatar: {
    backgroundColor: palette.primary,
    marginBottom: spacing.md,
  },
  name: {
    color: palette.textPrimary,
    fontWeight: '800',
  },
  email: {
    color: palette.textSecondary,
    marginTop: 2,
  },
  modeBadge: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  firebaseBadge: {
    backgroundColor: palette.secondaryContainer,
  },
  localBadge: {
    backgroundColor: palette.primaryContainer,
  },
  modeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sectionCard: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  subheader: {
    color: palette.textMuted,
    fontWeight: '700',
  },
  statValue: {
    alignSelf: 'center',
    fontSize: 16,
    fontWeight: '800',
    color: palette.textPrimary,
    marginRight: spacing.md,
  },
  logoutButton: {
    marginTop: spacing.sm,
    borderRadius: radius.md,
    borderColor: '#FECACA',
  },
  logoutContent: {
    paddingVertical: spacing.xs,
  },
});
