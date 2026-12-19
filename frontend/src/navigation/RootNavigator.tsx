import React, { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  Theme as NavTheme,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAuth } from '../hooks/useAuth';
import { LoginScreen } from '../screens/LoginScreen';
import { PostDetailScreen } from '../screens/PostDetailScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { AppTabs } from './AppTabs';
import { AuthStackParamList, RootStackParamList } from './types';

const AuthStackNav = createNativeStackNavigator<AuthStackParamList>();
const RootStackNav = createNativeStackNavigator<RootStackParamList>();

function AuthStack() {
  return (
    <AuthStackNav.Navigator screenOptions={{ headerShown: false }}>
      <AuthStackNav.Screen name="Login" component={LoginScreen} />
      <AuthStackNav.Screen name="Signup" component={SignupScreen} />
    </AuthStackNav.Navigator>
  );
}

function AppStack() {
  const { colors } = useTheme();
  return (
    <RootStackNav.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}>
      <RootStackNav.Screen name="Tabs" component={AppTabs} options={{ headerShown: false }} />
      <RootStackNav.Screen name="PostDetail" component={PostDetailScreen} options={{ title: 'Post' }} />
    </RootStackNav.Navigator>
  );
}

/** Chooses the auth screens or the app screens based on the stored token. */
export function RootNavigator() {
  const { token, initializing } = useAuth();
  const { colors, isDark } = useTheme();

  const navTheme = useMemo<NavTheme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      dark: isDark,
      colors: {
        ...base.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.textPrimary,
        border: colors.border,
        notification: colors.accentLike,
      },
    };
  }, [colors, isDark]);

  if (initializing) {
    // Small splash while the saved session is checked.
    return (
      <View style={[styles.splash, { backgroundColor: colors.background }]}>
        <View style={[styles.splashLogo, { backgroundColor: colors.primary }]}>
          <Ionicons name="pulse" size={34} color={colors.onPrimary} />
        </View>
        <Text style={[styles.splashTitle, { color: colors.textPrimary }]}>Pulse</Text>
        <ActivityIndicator color={colors.primary} style={styles.splashSpinner} />
      </View>
    );
  }

  return <NavigationContainer theme={navTheme}>{token ? <AppStack /> : <AuthStack />}</NavigationContainer>;
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  splashLogo: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashTitle: { ...typography.title, marginTop: spacing.md },
  splashSpinner: { marginTop: spacing.lg },
});
