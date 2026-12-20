import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CreatePostBox } from '../components/CreatePostBox';
import { FilterChips } from '../components/FilterChips';
import { LikesModal } from '../components/LikesModal';
import { PostCard } from '../components/PostCard';
import { SkeletonCard } from '../components/Skeleton';
import { Avatar } from '../components/Avatar';
import { useAuth } from '../hooks/useAuth';
import { useFeed } from '../hooks/useFeed';
import { RootStackParamList, TabsParamList } from '../navigation/types';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Post } from '../types';
import { consumeFeedDirty, setCommentListener } from '../utils/feedRefresh';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabsParamList, 'Feed'>,
  NativeStackScreenProps<RootStackParamList>
>;

const SKELETON_ROWS = [0, 1, 2];
const keyExtractor = (item: Post) => item.id;

export function FeedScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const feed = useFeed();
  const [likesPost, setLikesPost] = useState<Post | null>(null);

  const {
    posts,
    sort,
    loading,
    refreshing,
    loadingMore,
    hasMore,
    error,
    refresh,
    loadMore,
    changeSort,
    prependPost,
    toggleLike,
    applyCommentCount,
    clearError,
  } = feed;

  // Comments added on the detail screen update the matching card here.
  useEffect(() => {
    setCommentListener(applyCommentCount);
    return () => setCommentListener(null);
  }, [applyCommentCount]);

  // Refresh after a post was created from the Create tab.
  useFocusEffect(
    useCallback(() => {
      if (consumeFeedDirty()) {
        refresh();
      }
    }, [refresh]),
  );

  const handlePosted = useCallback(
    (post: Post) => {
      if (sort === 'latest') {
        prependPost(post);
      } else {
        // In sorted views the new post may not belong at the top: re-sort.
        changeSort('latest');
      }
    },
    [changeSort, prependPost, sort],
  );

  const openComments = useCallback(
    (post: Post) => navigation.navigate('PostDetail', { postId: post.id, initialPost: post }),
    [navigation],
  );

  const openLikes = useCallback((post: Post) => setLikesPost(post), []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<Post>) => (
      <PostCard post={item} onToggleLike={toggleLike} onOpenComments={openComments} onPressLikes={openLikes} />
    ),
    [toggleLike, openComments, openLikes],
  );

  // The like sheet reads the latest post so counts stay fresh.
  const likesSource = useMemo(
    () => (likesPost ? posts.find((p) => p.id === likesPost.id) ?? likesPost : null),
    [likesPost, posts],
  );

  const listHeader = useMemo(
    () => (
      <View>
        <CreatePostBox onPosted={handlePosted} />
        <View style={styles.chips}>
          <FilterChips value={sort} onChange={changeSort} />
        </View>
        {error ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              clearError();
              refresh();
            }}
            style={[styles.errorBanner, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
            <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
            <Text style={[styles.errorText, { color: colors.error }]}>{error} Tap to retry.</Text>
          </Pressable>
        ) : null}
      </View>
    ),
    [handlePosted, sort, changeSort, error, clearError, refresh, colors],
  );

  const listEmpty = useMemo(() => {
    if (loading) {
      return (
        <View style={styles.skeletons}>
          {SKELETON_ROWS.map((i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      );
    }
    if (error) {
      return (
        <View style={styles.empty}>
          <Ionicons name="cloud-offline-outline" size={44} color={colors.textSecondary} />
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Could not load the feed</Text>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Check your connection and try again.</Text>
        </View>
      );
    }
    return (
      <View style={styles.empty}>
        <Ionicons name="sparkles-outline" size={44} color={colors.textSecondary} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>No posts yet</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Be the first to share something with Pulse.</Text>
      </View>
    );
  }, [loading, error, colors]);

  const listFooter = useMemo(() => {
    if (loadingMore) {
      return (
        <View style={styles.footer}>
          <ActivityIndicator color={colors.primary} />
        </View>
      );
    }
    if (!hasMore && !loading && posts.length > 0) {
      return (
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>You're all caught up</Text>
        </View>
      );
    }
    return undefined;
  }, [loadingMore, hasMore, loading, posts.length, colors]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={[styles.topBar, Platform.OS === 'web' ? styles.webContent : null]}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Feed</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>See what everyone is sharing</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => navigation.navigate('Profile')}
          hitSlop={8}>
          <Avatar username={user?.username || '?'} size={42} />
        </Pressable>
      </View>

      <FlatList
        data={posts}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        ListFooterComponent={listFooter}
        ItemSeparatorComponent={Separator}
        contentContainerStyle={[styles.listContent, Platform.OS === 'web' ? styles.webContent : null]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} tintColor={colors.primary} />
        }
        // FlatList tuning: fewer renders and clipped off-screen rows.
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={7}
        updateCellsBatchingPeriod={50}
        removeClippedSubviews
      />

      <LikesModal visible={likesSource !== null} likes={likesSource?.likes ?? []} onClose={() => setLikesPost(null)} />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  webContent: { width: '100%', maxWidth: 920, alignSelf: 'center' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  title: { ...typography.title },
  subtitle: { ...typography.caption, marginTop: 2 },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, flexGrow: 1 },
  chips: { marginTop: spacing.lg, marginBottom: spacing.sm },
  separator: { height: spacing.md },
  skeletons: { marginTop: spacing.md },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    marginTop: spacing.xs,
    marginBottom: spacing.xs,
  },
  errorText: { ...typography.caption, flex: 1, fontSize: 13 },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyTitle: { ...typography.heading, fontSize: 17, marginTop: spacing.md },
  emptyText: { ...typography.body, fontSize: 14, textAlign: 'center', marginTop: spacing.xs },
  footer: { paddingVertical: spacing.xl, alignItems: 'center' },
  footerText: { ...typography.caption },
});
