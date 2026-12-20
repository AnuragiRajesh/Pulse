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
import { validateSignup } from '../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { signup } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef<TextInputRef>(null);
  const passwordRef = useRef<TextInputRef>(null);
  const confirmRef = useRef<TextInputRef>(null);

  const clearError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (formError) {
      setFormError(null);
    }
  };

  const handleSubmit = async () => {
    const nextErrors = validateSignup({ username, email, password, confirmPassword });
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    setSubmitting(true);
    try {
      await signup({ username: username.trim(), email: email.trim().toLowerCase(), password });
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
          <View style={styles.head}>
            <View style={[styles.logo, { backgroundColor: colors.primary }]}>
              <Ionicons name="pulse" size={28} color={colors.onPrimary} />
            </View>
            <Text style={[styles.title, { color: colors.textPrimary }]}>Create your account</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Join Pulse and start sharing today.
            </Text>
          </View>

          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {formError ? (
              <View style={[styles.banner, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                <Text style={[styles.bannerText, { color: colors.error }]}>{formError}</Text>
              </View>
            ) : null}

            <TextField
              label="Username"
              value={username}
              onChangeText={(value) => {
                setUsername(value);
                clearError('username');
              }}
              error={errors.username}
              placeholder="e.g. priya_codes"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              textContentType="username"
            />
            <TextField
              ref={emailRef}
              label="Email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                clearError('email');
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
            <TextField
              ref={passwordRef}
              label="Password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                clearError('password');
              }}
              error={errors.password}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
              textContentType="newPassword"
            />
            <TextField
              ref={confirmRef}
              label="Confirm password"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                clearError('confirmPassword');
              }}
              error={errors.confirmPassword}
              placeholder="Repeat your password"
              secureTextEntry
              autoCapitalize="none"
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              textContentType="newPassword"
            />

            <PrimaryButton
              title="Sign up"
              onPress={handleSubmit}
              loading={submitting}
              style={styles.submit}
              testID="signup-submit"
            />
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>Already have an account?</Text>
            <Text
              accessibilityRole="button"
              onPress={() => navigation.navigate('Login')}
              style={[styles.link, { color: colors.primary }]}>
              Log in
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
  head: { alignItems: 'center', marginBottom: spacing.lg },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.title, fontSize: 24 },
  subtitle: { ...typography.body, fontSize: 14, marginTop: spacing.xs, textAlign: 'center' },
  card: { borderRadius: radius.card, borderWidth: 1, padding: spacing.xl },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  bannerText: { ...typography.caption, flex: 1, fontSize: 13 },
  submit: { marginTop: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xs, marginTop: spacing.xl },
  footerText: { ...typography.body, fontSize: 14 },
  link: { ...typography.bodyStrong, fontSize: 14 },
});
