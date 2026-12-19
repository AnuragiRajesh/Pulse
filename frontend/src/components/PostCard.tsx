import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { cardShadow, radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Post } from '../types';
import { timeAgo } from '../utils/time';
import { Avatar } from './Avatar';

type Props = {
  post: Post;
  onToggleLike: (post: Post) => void;
  onOpenComments: (post: Post) => void;
  onPressLikes: (post: Post) => void;
};

/** One feed card: author row, content, image, then like and comment actions. */
function PostCardBase({ post, onToggleLike, onOpenComments, onPressLikes }: Props) {
  const { colors } = useTheme();
  const hasText = post.text.trim().length > 0;
  const hasImage = post.imageUrl.length > 0;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, cardShadow(colors)]}>
      <View style={styles.header}>
        <Avatar username={post.author.username} size={42} />
        <View style={styles.headerText}>
          <Text style={[styles.username, { color: colors.textPrimary }]} numberOfLines={1}>
            {post.author.username}
          </Text>
          <Text style={[styles.time, { color: colors.textSecondary }]}>{timeAgo(post.createdAt)}</Text>
        </View>
      </View>

      {hasText ? <Text style={[styles.text, { color: colors.textPrimary }]}>{post.text}</Text> : null}

      {hasImage ? (
        <Image
          source={{ uri: post.imageUrl }}
          style={[styles.image, { backgroundColor: colors.skeleton }]}
          resizeMode="cover"
          accessibilityRole="image"
          accessibilityLabel={`Photo shared by ${post.author.username}`}
        />
      ) : null}

      <View style={[styles.actions, { borderTopColor: colors.border }]}>
        <View style={styles.actionGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={post.likedByMe ? 'Unlike post' : 'Like post'}
            accessibilityState={{ selected: post.likedByMe }}
            onPress={() => onToggleLike(post)}
            hitSlop={10}
            style={({ pressed }) => [styles.iconBtn, pressed ? { opacity: 0.6 } : null]}>
            <Ionicons
              name={post.likedByMe ? 'heart' : 'heart-outline'}
              size={22}
              color={post.likedByMe ? colors.accentLike : colors.textSecondary}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${post.likesCount} likes. Tap to see who liked`}
            onPress={() => onPressLikes(post)}
            hitSlop={8}
            style={({ pressed }) => (pressed ? { opacity: 0.6 } : null)}>
            <Text
              style={[
                styles.count,
                { color: post.likedByMe ? colors.accentLike : colors.textSecondary },
              ]}>
              {post.likesCount}
            </Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${post.commentsCount} comments. Open comments`}
          onPress={() => onOpenComments(post)}
          hitSlop={10}
          style={({ pressed }) => [styles.actionGroup, pressed ? { opacity: 0.6 } : null]}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.count, { color: colors.textSecondary }]}>{post.commentsCount}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    padding: spacing.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  headerText: { flex: 1 },
  username: { ...typography.bodyStrong, fontSize: 16 },
  time: { ...typography.caption, marginTop: 2 },
  text: { ...typography.body, marginTop: spacing.md, lineHeight: 22 },
  image: { width: '100%', height: 220, borderRadius: radius.md, marginTop: spacing.md },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  actionGroup: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  iconBtn: { padding: 2 },
  count: { ...typography.bodyStrong, fontSize: 14 },
});

export const PostCard = memo(PostCardBase);
