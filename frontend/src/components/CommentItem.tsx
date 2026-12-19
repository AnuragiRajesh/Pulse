import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Comment } from '../types';
import { timeAgo } from '../utils/time';
import { Avatar } from './Avatar';

type Props = {
  comment: Comment;
  /** Shown while the comment is being saved to the server. */
  pending?: boolean;
};

/** One comment row: avatar, username, text and relative time. */
function CommentItemBase({ comment, pending = false }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, pending ? { opacity: 0.6 } : null]}>
      <Avatar username={comment.username} size={34} />
      <View style={[styles.bubble, { backgroundColor: colors.inputBg, borderColor: colors.border }]}>
        <View style={styles.top}>
          <Text style={[styles.username, { color: colors.textPrimary }]}>{comment.username}</Text>
          <Text style={[styles.time, { color: colors.textSecondary }]}>{pending ? 'sending…' : timeAgo(comment.createdAt)}</Text>
        </View>
        <Text style={[styles.text, { color: colors.textPrimary }]}>{comment.text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginBottom: spacing.md },
  bubble: { flex: 1, borderRadius: 14, borderWidth: 1, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  username: { ...typography.caption, fontSize: 13, fontWeight: '700' },
  time: { ...typography.caption, fontSize: 11 },
  text: { ...typography.body, fontSize: 14, lineHeight: 20 },
});

export const CommentItem = memo(CommentItemBase);
