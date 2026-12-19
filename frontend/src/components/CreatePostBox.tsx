import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary, Asset } from 'react-native-image-picker';
import { postsApi } from '../api/postsApi';
import { getErrorMessage } from '../api/client';
import { MAX_IMAGE_BYTES } from '../config';
import { useAuth } from '../hooks/useAuth';
import { cardShadow, radius, spacing, typography } from '../theme';
import { useTheme } from '../theme/ThemeContext';
import { PickedImage, Post } from '../types';
import { Avatar } from './Avatar';
import { TextInputRef } from './TextField';

type Props = {
  /** Called with the created post. The feed uses it for an optimistic insert. */
  onPosted?: (post: Post) => void;
  autoFocus?: boolean;
};

/** "What's on your mind?" composer. Text, image, or both. Empty posts are blocked. */
function CreatePostBoxBase({ onPosted, autoFocus = false }: Props) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [image, setImage] = useState<PickedImage | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<TextInputRef>(null);

  const canPost = !submitting && (text.trim().length > 0 || image !== null);

  const pickImage = useCallback(() => {
    setError(null);
    launchImageLibrary(
      { mediaType: 'photo', selectionLimit: 1, quality: 0.8, maxWidth: 1600, maxHeight: 1600 },
      (result) => {
        if (result.didCancel) {
          return;
        }
        if (result.errorCode) {
          setError(result.errorMessage || 'Could not open the gallery');
          return;
        }
        const asset: Asset | undefined = result.assets?.[0];
        if (!asset || !asset.uri) {
          return;
        }
        if (asset.fileSize && asset.fileSize > MAX_IMAGE_BYTES) {
          setError('Image must be 5 MB or smaller');
          return;
        }
        setImage({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          fileName: asset.fileName || `pulse-${Date.now()}.jpg`,
        });
      },
    );
  }, []);

  const handlePost = useCallback(async () => {
    if (!canPost) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { post } = await postsApi.createPost({ text, image });
      setText('');
      setImage(null);
      onPosted?.(post);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      Alert.alert('Post not sent', message);
    } finally {
      setSubmitting(false);
    }
  }, [canPost, image, onPosted, text]);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, cardShadow(colors)]}>
      <View style={styles.head}>
        <Avatar username={user?.username || '?'} size={36} />
        <Text style={[styles.headTitle, { color: colors.textPrimary }]}>Create Post</Text>
      </View>

      <TextInput
        ref={inputRef}
        value={text}
        onChangeText={(value) => {
          setText(value);
          if (error) {
            setError(null);
          }
        }}
        placeholder="What's on your mind?"
        placeholderTextColor={colors.textSecondary}
        multiline
        maxLength={2000}
        autoFocus={autoFocus}
        editable={!submitting}
        style={[styles.input, { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.textPrimary }]}
      />

      {image ? (
        <View style={styles.previewWrap}>
          <Image source={{ uri: image.uri }} style={styles.preview} resizeMode="cover" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove image"
            onPress={() => setImage(null)}
            style={[styles.removeBtn, { backgroundColor: colors.surface }]}>
            <Ionicons name="close-circle" size={26} color={colors.error} />
          </Pressable>
        </View>
      ) : null}

      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add an image"
          onPress={pickImage}
          disabled={submitting}
          style={({ pressed }) => [
            styles.imageBtn,
            { backgroundColor: colors.primarySoft },
            pressed ? { opacity: 0.8 } : null,
          ]}>
          <Ionicons name="image-outline" size={20} color={colors.primary} />
          <Text style={[styles.imageBtnText, { color: colors.primary }]}>{image ? 'Change' : 'Photo'}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post"
          accessibilityState={{ disabled: !canPost }}
          onPress={handlePost}
          disabled={!canPost}
          style={({ pressed }) => [
            styles.postBtn,
            { backgroundColor: canPost ? colors.primary : colors.disabled },
            pressed && canPost ? { opacity: 0.85 } : null,
          ]}>
          {submitting ? (
            <ActivityIndicator size="small" color={colors.onPrimary} />
          ) : (
            <Text style={[styles.postBtnText, { color: colors.onPrimary }]}>Post</Text>
          )}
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
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.md },
  headTitle: { ...typography.heading },
  input: {
    ...typography.body,
    minHeight: 84,
    maxHeight: 180,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
    textAlignVertical: 'top',
  },
  previewWrap: { marginTop: spacing.md, borderRadius: radius.md, overflow: 'hidden' },
  preview: { width: '100%', height: 180, borderRadius: radius.md },
  removeBtn: { position: 'absolute', top: spacing.sm, right: spacing.sm, borderRadius: 999 },
  error: { ...typography.caption, marginTop: spacing.sm },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  imageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  imageBtnText: { ...typography.caption, fontSize: 13, fontWeight: '600' },
  postBtn: {
    minWidth: 96,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postBtnText: { ...typography.button },
});

export const CreatePostBox = React.memo(CreatePostBoxBase);
