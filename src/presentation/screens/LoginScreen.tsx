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
  Banner,
  Button,
  HelperText,
  Surface,
  Text,
  TextInput,
} from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { palette, radius, spacing } from '../../core/theme/theme';
import { validateLoginForm } from '../../core/utils/validators';
import { useAuthStore } from '../state/authStore';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const authError = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);
  const mode = useAuthStore((s) => s.mode);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secureText, setSecureText] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  const handleSubmit = async () => {
    clearError();
    const validation = validateLoginForm(email, password);
    setFieldErrors(validation.errors);
    if (validation.hasErrors) return;

    await login({ email, password });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandHeader}>
            <View style={styles.logoCircle}>
              <MaterialCommunityIcons
                name="lightning-bolt"
                size={34}
                color="#FFFFFF"
              />
            </View>
            <Text variant="headlineMedium" style={styles.appTitle}>
              GigTask
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Plan shifts, track deliveries, and stay ahead of every gig.
            </Text>
          </View>

          {mode === 'local' ? (
            <Banner
              visible
              icon="information-outline"
              style={styles.demoBanner}
            >
              Running in Local Demo Mode (no Firebase keys in .env). Sign up to
              create a local account with preloaded sample tasks, or add your
              Firebase config to enable cloud auth.
            </Banner>
          ) : null}

          <Surface style={styles.card} elevation={1}>
            <Text variant="titleLarge" style={styles.cardTitle}>
              Welcome back
            </Text>
            <Text variant="bodySmall" style={styles.cardSubtitle}>
              Sign in with your email and password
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
              label="Email address"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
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
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
                if (authError) clearError();
              }}
              secureTextEntry={secureText}
              autoCapitalize="none"
              textContentType="password"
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

            <Button
              mode="contained"
              onPress={handleSubmit}
              loading={isLoading}
              disabled={isLoading}
              style={styles.primaryButton}
              contentStyle={styles.primaryButtonContent}
            >
              Sign In
            </Button>

            <View style={styles.footerRow}>
              <Text variant="bodyMedium" style={styles.footerText}>
                New to GigTask?
              </Text>
              <Button
                mode="text"
                compact
                onPress={() => {
                  clearError();
                  navigation.navigate('Register');
                }}
              >
                Create account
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  brandHeader: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.xl,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appTitle: {
    color: palette.textPrimary,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: palette.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    maxWidth: 280,
  },
  demoBanner: {
    backgroundColor: palette.primaryContainer,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: palette.border,
  },
  cardTitle: {
    color: palette.textPrimary,
    fontWeight: '700',
  },
  cardSubtitle: {
    color: palette.textSecondary,
    marginTop: 2,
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
