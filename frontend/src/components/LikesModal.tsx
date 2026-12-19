import React from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { Like } from '../types';
import { Avatar } from './Avatar';

type Props = {
  visible: boolean;
  likes: Like[];
  onClose: () => void;
};

/** Bottom sheet that lists the usernames of people who liked a post. */
export function LikesModal({ visible, likes, onClose }: Props) {
  const { colors } = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={(e) => e.stopPropagation()}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.head}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Liked by {likes.length} {likes.length === 1 ? 'person' : 'people'}
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>
          <FlatList
            data={likes}
            keyExtractor={(item) => item.userId}
            renderItem={({ item }) => (
              <View style={styles.row}>
                <Avatar username={item.username} size={34} />
                <Text style={[styles.name, { color: colors.textPrimary }]}>{item.username}</Text>
                <Ionicons name="heart" size={16} color={colors.accentLike} />
              </View>
            )}
            ListEmptyComponent={
              <Text style={[styles.empty, { color: colors.textSecondary }]}>No likes yet. Be the first!</Text>
            }
            style={styles.list}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    maxHeight: '70%',
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: radius.pill, marginTop: spacing.sm },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.lg,
  },
  title: { ...typography.heading, fontSize: 16 },
  list: { marginTop: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  name: { ...typography.bodyStrong, flex: 1 },
  empty: { ...typography.body, textAlign: 'center', paddingVertical: spacing.xl },
});
