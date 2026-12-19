export interface User {
  id: string;
  username: string;
  email: string;
  createdAt?: string;
}

export interface Like {
  userId: string;
  username: string;
  createdAt?: string;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  author: { userId: string; username: string };
  text: string;
  imageUrl: string;
  likes: Like[];
  comments: Comment[];
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type FeedSort = 'latest' | 'liked' | 'commented';

export interface FeedPage {
  items: Post[];
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  sort: FeedSort;
}

/** Every API response uses this envelope. */
export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface AuthPayload {
  token: string;
  user: User;
}

/** Local image picked from the gallery, ready for multipart upload. */
export interface PickedImage {
  uri: string;
  type: string;
  fileName: string;
}
