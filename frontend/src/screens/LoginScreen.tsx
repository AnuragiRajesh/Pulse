import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getErrorMessage } from '../api/client';
import { PrimaryButton } from '../components/PrimaryButton';
import { TextField, TextInputRef } from '../components/TextField';
import { useAuth } from '../hooks/useAuth';
import { AuthStackParamList } from '../navigation/types';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { validateLogin } from '../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordRef = useRef<TextInputRef>(null);

  const handleSubmit = async () => {
    const nextErrors = validateLogin({ email, password });
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      // RootNavigator switches to the app stack when the token arrives.
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, Platform.OS === 'web' ? styles.webContent : null]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Ionicons name="pulse" size={34} color={colors.onPrimary} />
            </View>
            <Text style={[styles.appName, { color: colors.textPrimary }]}>Pulse</Text>
            <Text style={[styles.tagline, { color: colors.textSecondary }]}>
              Share moments. Join the conversation.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Welcome back</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Log in to see what everyone is sharing.
            </Text>

            {formError ? (
              <View style={[styles.banner, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                <Text style={[styles.bannerText, { color: colors.error }]}>{formError}</Text>
              </View>
            ) : null}

            <TextField
              label="Email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              textContentType="emailAddress"
            />

            <View>
              <TextField
                ref={passwordRef}
                label="Password"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  setErrors((prev) => ({ ...prev, password: '' }));
                }}
                error={errors.password}
                placeholder="At least 6 characters"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
                textContentType="password"
                style={styles.passwordInput}
              />
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={colors.textSecondary}
                onPress={() => setShowPassword((v) => !v)}
                style={styles.eye}
                accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              />
            </View>

            <PrimaryButton
              title="Log in"
              onPress={handleSubmit}
              loading={submitting}
              style={styles.submit}
              testID="login-submit"
            />
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>New to Pulse?</Text>
            <Text
              accessibilityRole="button"
              onPress={() => navigation.navigate('Signup')}
              style={[styles.link, { color: colors.primary }]}>
              Create an account
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  content: { flexGrow: 1, padding: spacing.xl, justifyContent: 'center' },
  webContent: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  brand: { alignItems: 'center', marginBottom: spacing.xl },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  appName: { ...typography.title, fontSize: 30 },
  tagline: { ...typography.body, marginTop: spacing.xs, textAlign: 'center' },
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.xl,
  },
  title: { ...typography.heading, fontSize: 20, marginBottom: spacing.xs },
  subtitle: { ...typography.body, fontSize: 14, marginBottom: spacing.lg },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: { ...typography.caption, flex: 1, fontSize: 13 },
  passwordInput: { paddingRight: 48 },
  eye: { position: 'absolute', right: 14, top: 34 },
  submit: { marginTop: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs, marginTop: spacing.xl },
  footerText: { ...typography.body, fontSize: 14 },
  link: { ...typography.bodyStrong, fontSize: 14 },
});
