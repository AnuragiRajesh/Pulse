import React, { useCallback } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CreatePostBox } from '../components/CreatePostBox';
import { TabsParamList } from '../navigation/types';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { markFeedDirty } from '../utils/feedRefresh';

type Props = BottomTabScreenProps<TabsParamList, 'Create'>;

/** Create tab. Posts here and returns to the Feed, which then shows the new post. */
export function CreatePostScreen({ navigation }: Props) {
  const { colors } = useTheme();

  const handlePosted = useCallback(() => {
    markFeedDirty();
    navigation.navigate('Feed');
  }, [navigation]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: colors.textPrimary }]}>New Post</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Share a thought, a photo, or both. Text or image alone is enough.
        </Text>
        <View style={styles.box}>
          <CreatePostBox autoFocus onPosted={handlePosted} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  title: { ...typography.title },
  subtitle: { ...typography.body, fontSize: 14, marginTop: spacing.xs, marginBottom: spacing.lg },
  box: { marginTop: spacing.xs },
});
