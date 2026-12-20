import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Button,
  HelperText,
  IconButton,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { palette, radius, spacing } from '../../core/theme/theme';
import { validateRegisterForm } from '../../core/utils/validators';
import { useAuthStore } from '../state/authStore';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const authError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    displayName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});

  const handleSubmit = async () => {
    clearError();
    const validation = validateRegisterForm(
      displayName,
      email,
      password,
      confirmPassword
    );
    setFieldErrors(validation.errors);
    if (validation.hasErrors) return;

    await register({ displayName, email, password });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <IconButton
            icon="arrow-left"
            onPress={() => {
              clearError();
              navigation.goBack();
            }}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Surface style={styles.card} elevation={1}>
            <Text variant="headlineSmall" style={styles.title}>
              Create account
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Start organizing your daily shifts and gig tasks.
            </Text>

            {authError ? (
              <View style={styles.errorBox}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={18}
                  color={palette.error}
                />
                <Text style={styles.errorText}>{authError}</Text>
              </View>
            ) : null}

            <TextInput
              mode="outlined"
              label="Full name"
              value={displayName}
              onChangeText={(text) => {
                setDisplayName(text);
                if (fieldErrors.displayName) {
                  setFieldErrors((p) => ({ ...p, displayName: undefined }));
                }
                if (authError) clearError();
              }}
              left={<TextInput.Icon icon="account-outline" />}
              error={Boolean(fieldErrors.displayName)}
              style={styles.input}
            />
            {fieldErrors.displayName ? (
              <HelperText type="error" visible padding="none">
                {fieldErrors.displayName}
              </HelperText>
            ) : null}

            <TextInput
              mode="outlined"
              label="Email address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (fieldErrors.email) {
                  setFieldErrors((p) => ({ ...p, email: undefined }));
                }
                if (authError) clearError();
              }}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="emailAddress"
              left={<TextInput.Icon icon="email-outline" />}
              error={Boolean(fieldErrors.email)}
              style={styles.input}
            />
            {fieldErrors.email ? (
              <HelperText type="error" visible padding="none">
                {fieldErrors.email}
              </HelperText>
            ) : null}

            <TextInput
              mode="outlined"
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (fieldErrors.password) {
                  setFieldErrors((p) => ({ ...p, password: undefined }));
                }
                if (authError) clearError();
              }}
              secureTextEntry={secureText}
              autoCapitalize="none"
              textContentType="newPassword"
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon
                  icon={secureText ? 'eye-off-outline' : 'eye-outline'}
                  onPress={() => setSecureText((prev) => !prev)}
                />
              }
              error={Boolean(fieldErrors.password)}
              style={styles.input}
            />
            {fieldErrors.password ? (
              <HelperText type="error" visible padding="none">
                {fieldErrors.password}
              </HelperText>
            ) : null}

            <TextInput
              mode="outlined"
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (fieldErrors.confirmPassword) {
                  setFieldErrors((p) => ({ ...p, confirmPassword: undefined }));
                }
              }}
              secureTextEntry={secureText}
              autoCapitalize="none"
              textContentType="newPassword"
              left={<TextInput.Icon icon="lock-check-outline" />}
              error={Boolean(fieldErrors.confirmPassword)}
              style={styles.input}
            />
            {fieldErrors.confirmPassword ? (
              <HelperText type="error" visible padding="none">
                {fieldErrors.confirmPassword}
              </HelperText>
            ) : null}

            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={isLoading}
              disabled={isLoading}
              style={styles.primaryButton}
              contentStyle={styles.primaryButtonContent}
            >
              Sign Up
            </Button>

            <View style={styles.footerRow}>
              <Text variant="bodyMedium" style={styles.footerText}>
                Already have an account?
              </Text>
              <Button
                mode="text"
                compact
                onPress={() => {
                  clearError();
                  navigation.goBack();
                }}
              >
                Sign in
              </Button>
            </View>
          </Surface>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: palette.background,
  },
  flex: {
    flex: 1,
  },
  topBar: {
    paddingHorizontal: spacing.xs,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
    paddingTop: spacing.xs,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  title: {
    color: palette.textPrimary,
    fontWeight: '800',
  },
  subtitle: {
    color: palette.textSecondary,
    marginTop: 4,
    marginBottom: spacing.lg,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: palette.errorContainer,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  errorText: {
    flex: 1,
    color: '#991B1B',
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    backgroundColor: palette.surface,
    marginTop: spacing.sm,
  },
  primaryButton: {
    marginTop: spacing.lg,
    borderRadius: radius.md,
  },
  primaryButtonContent: {
    paddingVertical: spacing.xs + 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  footerText: {
    color: palette.textSecondary,
  },
});
