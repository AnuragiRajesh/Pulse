import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Avatar } from '../components/Avatar';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../hooks/useAuth';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { formatMonthYear } from '../utils/time';

export function ProfileScreen() {
  const { colors, isDark, setDark } = useTheme();
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const confirmLogout = () => {
    if (Platform.OS === 'web') {
      // Use the browser's native confirmation dialog instead of RN Alert on web.
      // eslint-disable-next-line no-alert
      if (window.confirm('Do you want to log out of Pulse?')) {
        handleLogout();
      }
      return;
    }

    Alert.alert('Log out', 'Do you want to log out of Pulse?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log out',
        style: 'destructive',
        onPress: handleLogout,
      },
    ]);
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, Platform.OS === 'web' ? styles.webContent : null]}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>Profile</Text>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.avatarWrap}>
            <Avatar username={user?.username || '?'} size={84} />
          </View>
          <Text style={[styles.username, { color: colors.textPrimary }]}>{user?.username}</Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>{user?.email}</Text>
          {user?.createdAt ? (
            <Text style={[styles.joined, { color: colors.textSecondary }]}>
              Joined {formatMonthYear(user.createdAt)}
            </Text>
          ) : null}
        </View>

        <View style={[styles.card, styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.rowLeft}>
            <Ionicons name={isDark ? 'moon' : 'moon-outline'} size={22} color={colors.primary} />
            <View>
              <Text style={[styles.rowTitle, { color: colors.textPrimary }]}>Dark mode</Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>Use a dark color theme</Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={setDark}
            trackColor={{ false: colors.disabled, true: colors.primary }}
            thumbColor={colors.onPrimary}
            accessibilityLabel="Toggle dark mode"
          />
        </View>

        <PrimaryButton
          title="Log out"
          variant="outline"
          onPress={confirmLogout}
          loading={loggingOut}
          style={styles.logout}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  webContent: { width: '100%', maxWidth: 620, alignSelf: 'center' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.title, marginBottom: spacing.lg },
  card: { borderRadius: radius.card, borderWidth: 1, padding: spacing.xl, marginBottom: spacing.md },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.md },
  username: { ...typography.heading, fontSize: 20, textAlign: 'center' },
  email: { ...typography.body, fontSize: 14, textAlign: 'center', marginTop: spacing.xs },
  joined: { ...typography.caption, textAlign: 'center', marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
  rowTitle: { ...typography.bodyStrong },
  rowSub: { ...typography.caption, marginTop: 2 },
  logout: { marginTop: spacing.md },
});
