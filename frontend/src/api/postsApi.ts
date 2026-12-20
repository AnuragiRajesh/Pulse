import { Platform } from 'react-native';
import { Comment, FeedPage, FeedSort, PickedImage, Post } from '../types';
import { request } from './client';

export const postsApi = {
  /** GET /posts?page=&limit=&sort= — public, paginated feed. */
  listPosts: (params: { page: number; limit: number; sort: FeedSort }) =>
    request<FeedPage>({ url: '/posts', method: 'GET', params }),

  /** GET /posts/:id — post with full comments. */
  getPost: (id: string) => request<{ post: Post }>({ url: `/posts/${id}`, method: 'GET' }),

  /** POST /posts — multipart form with optional text and image. */
  createPost: async (input: { text: string; image?: PickedImage | null }) => {
    const form = new FormData();
    if (input.text.trim()) {
      form.append('text', input.text.trim());
    }
    if (input.image) {
      if (Platform.OS === 'web') {
        const response = await fetch(input.image.uri);
        if (!response.ok) {
          throw new Error('Could not read the selected image');
        }
        const blob = await response.blob();
        form.append('image', new File([blob], input.image.fileName, { type: blob.type || input.image.type }));
      } else {
        // React Native's FormData accepts { uri, type, name } for files.
        form.append('image', {
          uri: input.image.uri,
          type: input.image.type,
          name: input.image.fileName,
        } as unknown as Blob);
      }
    }
    return request<{ post: Post }>({
      url: '/posts',
      method: 'POST',
      data: form,
      ...(Platform.OS === 'web' ? {} : { headers: { 'Content-Type': 'multipart/form-data' } }),
      timeout: 60000,
    });
  },

  /** POST /posts/:id/like — toggles the current user's like. */
  toggleLike: (id: string) =>
    request<{
      postId: string;
      liked: boolean;
      likesCount: number;
      likedBy: { userId: string; username: string }[];
    }>({ url: `/posts/${id}/like`, method: 'POST' }),

  /** POST /posts/:id/comments — adds a comment. */
  addComment: (id: string, text: string) =>
    request<{ postId: string; comment: Comment; commentsCount: number }>({
      url: `/posts/${id}/comments`,
      method: 'POST',
      data: { text },
    }),
};
