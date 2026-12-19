import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  ListRenderItemInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { getErrorMessage } from '../api/client';
import { postsApi } from '../api/postsApi';
import { Avatar } from '../components/Avatar';
import { CommentItem } from '../components/CommentItem';
import { TextInputRef } from '../components/TextField';
import { LikesModal } from '../components/LikesModal';
import { useAuth } from '../hooks/useAuth';
import { RootStackParamList } from '../navigation/types';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Comment, Post } from '../types';
import { emitCommentAdded } from '../utils/feedRefresh';
import { formatDateTime } from '../utils/time';

type Props = NativeStackScreenProps<RootStackParamList, 'PostDetail'>;

const PENDING_PREFIX = 'temp-';

export function PostDetailScreen({ route }: Props) {
  const { postId, initialPost } = route.params;
  const { colors } = useTheme();
  const { user } = useAuth();

  const [post, setPost] = useState<Post | null>(initialPost ?? null);
  const [loading, setLoading] = useState(!initialPost);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [sending, setSending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [showLikes, setShowLikes] = useState(false);
  const inputRef = useRef<TextInputRef>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // Always fetch the latest post so comments are complete.
  const loadPost = useCallback(async () => {
    setLoadError(null);
    try {
      const { post: fresh } = await postsApi.getPost(postId);
      if (mounted.current) {
        setPost(fresh);
      }
    } catch (err) {
      if (mounted.current) {
        setLoadError(getErrorMessage(err));
      }
    } finally {
      if (mounted.current) {
        setLoading(false);
      }
    }
  }, [postId]);

  useEffect(() => {
    void loadPost();
  }, [loadPost]);

  // Optimistic like toggle on the detail screen.
  const toggleLike = useCallback(async () => {
    if (!post || !user) {
      return;
    }
    const snapshot = post;
    const liked = !post.likedByMe;
    const optimisticLikes = liked
      ? [...post.likes.filter((l) => l.userId !== user.id), { userId: user.id, username: user.username }]
      : post.likes.filter((l) => l.userId !== user.id);
    setPost({
      ...post,
      likedByMe: liked,
      likesCount: Math.max(0, post.likesCount + (liked ? 1 : -1)),
      likes: optimisticLikes,
    });

    try {
      const res = await postsApi.toggleLike(post.id);
      if (mounted.current) {
        setPost((prev) =>
          prev ? { ...prev, likedByMe: res.liked, likesCount: res.likesCount, likes: res.likedBy } : prev,
        );
      }
    } catch (err) {
      if (mounted.current) {
        setPost(snapshot);
        setCommentError(getErrorMessage(err));
      }
    }
  }, [post, user]);

  // Optimistic comment: the comment shows at once, then the server id replaces it.
  const submitComment = useCallback(async () => {
    const text = commentText.trim();
    if (!post || !user || !text || sending) {
      return;
    }
    const tempId = `${PENDING_PREFIX}${Date.now()}`;
    const optimistic: Comment = {
      id: tempId,
      userId: user.id,
      username: user.username,
      text,
      createdAt: new Date().toISOString(),
    };
    setCommentText('');
    setCommentError(null);
    setSending(true);
    setPost((prev) =>
      prev ? { ...prev, comments: [...prev.comments, optimistic], commentsCount: prev.commentsCount + 1 } : prev,
    );

    try {
      const res = await postsApi.addComment(post.id, text);
      if (!mounted.current) {
        return;
      }
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: prev.comments.map((c) => (c.id === tempId ? res.comment : c)),
              commentsCount: res.commentsCount,
            }
          : prev,
      );
      emitCommentAdded(post.id, res.comment, res.commentsCount);
    } catch (err) {
      if (!mounted.current) {
        return;
      }
      // Roll back the optimistic comment and give the text back to the user.
      setPost((prev) =>
        prev
          ? {
              ...prev,
              comments: prev.comments.filter((c) => c.id !== tempId),
              commentsCount: Math.max(0, prev.commentsCount - 1),
            }
          : prev,
      );
      setCommentText(text);
      setCommentError(getErrorMessage(err));
    } finally {
      if (mounted.current) {
        setSending(false);
      }
    }
  }, [commentText, post, sending, user]);

  const comments = post?.comments ?? [];
  const keyExtractor = useCallback((item: Comment) => item.id, []);
  const renderComment = useCallback(
    ({ item }: ListRenderItemInfo<Comment>) => (
      <CommentItem comment={item} pending={item.id.startsWith(PENDING_PREFIX)} />
    ),
    [],
  );

  const header = useMemo(() => {
    if (!post) {
      return undefined;
    }
    return (
      <View>
        <View style={[styles.postCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.authorRow}>
            <Avatar username={post.author.username} size={44} />
            <View style={styles.flex}>
              <Text style={[styles.username, { color: colors.textPrimary }]}>{post.author.username}</Text>
              <Text style={[styles.time, { color: colors.textSecondary }]}>{formatDateTime(post.createdAt)}</Text>
            </View>
          </View>

          {post.text ? <Text style={[styles.postText, { color: colors.textPrimary }]}>{post.text}</Text> : null}
          {post.imageUrl ? (
            <Image
              source={{ uri: post.imageUrl }}
              style={[styles.postImage, { backgroundColor: colors.skeleton }]}
              resizeMode="cover"
            />
          ) : null}

          <View style={[styles.stats, { borderTopColor: colors.border }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={post.likedByMe ? 'Unlike post' : 'Like post'}
              onPress={toggleLike}
              hitSlop={8}
              style={({ pressed }) => [styles.statBtn, pressed ? { opacity: 0.6 } : null]}>
              <Ionicons
                name={post.likedByMe ? 'heart' : 'heart-outline'}
                size={22}
                color={post.likedByMe ? colors.accentLike : colors.textSecondary}
              />
              <Text
                style={[styles.statText, { color: post.likedByMe ? colors.accentLike : colors.textSecondary }]}
                onPress={() => setShowLikes(true)}
                accessibilityRole="button"
                accessibilityLabel="See who liked this post">
                {post.likesCount} {post.likesCount === 1 ? 'like' : 'likes'}
              </Text>
            </Pressable>
            <View style={styles.statBtn}>
              <Ionicons name="chatbubble-outline" size={19} color={colors.textSecondary} />
              <Text style={[styles.statText, { color: colors.textSecondary }]}>
                {post.commentsCount} {post.commentsCount === 1 ? 'comment' : 'comments'}
              </Text>
            </View>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Comments</Text>
      </View>
    );
  }, [post, colors, toggleLike]);

  // First load failed and we have nothing to show.
  if (!post && loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={44} color={colors.textSecondary} />
        <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Post not available</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{loadError || 'This post may have been removed.'}</Text>
        <Pressable onPress={loadPost} style={[styles.retry, { backgroundColor: colors.primary }]}>
          <Text style={[styles.retryText, { color: colors.onPrimary }]}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 92 : 0}>
        <FlatList
          data={comments}
          keyExtractor={keyExtractor}
          renderItem={renderComment}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <Text style={[styles.noComments, { color: colors.textSecondary }]}>
              No comments yet. Start the conversation!
            </Text>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          windowSize={9}
        />

        <View style={[styles.inputBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          {commentError ? <Text style={[styles.commentError, { color: colors.error }]}>{commentError}</Text> : null}
          <View style={styles.inputRow}>
            <Avatar username={user?.username || '?'} size={34} />
            <TextInput
              ref={inputRef}
              value={commentText}
              onChangeText={(value) => {
                setCommentText(value);
                if (commentError) {
                  setCommentError(null);
                }
              }}
              placeholder="Write a comment…"
              placeholderTextColor={colors.textSecondary}
              style={[
                styles.commentInput,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.textPrimary },
              ]}
              maxLength={500}
              multiline
              editable={!sending}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send comment"
              accessibilityState={{ disabled: !commentText.trim() || sending }}
              disabled={!commentText.trim() || sending}
              onPress={submitComment}
              style={({ pressed }) => [
                styles.sendBtn,
                { backgroundColor: commentText.trim() ? colors.primary : colors.disabled },
                pressed ? { opacity: 0.85 } : null,
              ]}>
              {sending ? (
                <ActivityIndicator size="small" color={colors.onPrimary} />
              ) : (
                <Ionicons name="send" size={18} color={colors.onPrimary} />
              )}
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>

      <LikesModal visible={showLikes} likes={post.likes} onClose={() => setShowLikes(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
  listContent: { padding: spacing.lg, paddingBottom: spacing.lg },
  postCard: { borderRadius: radius.card, borderWidth: 1, padding: spacing.lg },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  username: { ...typography.bodyStrong, fontSize: 16 },
  time: { ...typography.caption, marginTop: 2 },
  postText: { ...typography.body, marginTop: spacing.md, lineHeight: 22 },
  postImage: { width: '100%', height: 240, borderRadius: radius.md, marginTop: spacing.md },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xl,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
  },
  statBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statText: { ...typography.bodyStrong, fontSize: 14 },
  sectionTitle: { ...typography.heading, fontSize: 17, marginTop: spacing.xl, marginBottom: spacing.md },
  noComments: { ...typography.body, fontSize: 14, textAlign: 'center', paddingVertical: spacing.xl },
  emptyTitle: { ...typography.heading, fontSize: 17, marginTop: spacing.md },
  emptyText: { ...typography.body, fontSize: 14, textAlign: 'center', marginTop: spacing.xs },
  retry: { marginTop: spacing.lg, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm + 2, borderRadius: radius.pill },
  retryText: { ...typography.button },
  inputBar: { borderTopWidth: 1, paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.sm },
  commentError: { ...typography.caption, marginBottom: spacing.xs },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  commentInput: {
    ...typography.body,
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
