import { useCallback, useEffect, useRef, useState } from 'react';
import { postsApi } from '../api/postsApi';
import { getErrorMessage } from '../api/client';
import { PAGE_SIZE } from '../config';
import { Comment, FeedSort, Post } from '../types';
import { useAuth } from './useAuth';

type LoadMode = 'initial' | 'refresh' | 'more';

/** Append new posts while skipping ones already in the list (page drift safety). */
function mergeUnique(prev: Post[], next: Post[]): Post[] {
  const seen = new Set(prev.map((p) => p.id));
  return [...prev, ...next.filter((p) => !seen.has(p.id))];
}

/**
 * Feed state: server-side sort, page pagination, optimistic likes and comments.
 * One request runs at a time; responses from an old sort are ignored.
 */
export function useFeed() {
  const { user, token } = useAuth();
  const [sort, setSort] = useState<FeedSort>('latest');
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sortRef = useRef<FeedSort>('latest');
  const pageRef = useRef(0);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadPage = useCallback(async (page: number, mode: LoadMode) => {
    const requestSort = sortRef.current;
    if (mode === 'more' && busyRef.current) {
      return;
    }
    busyRef.current = true;
    if (mode === 'initial') {
      setLoading(true);
      setError(null);
    } else if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const res = await postsApi.listPosts({ page, limit: PAGE_SIZE, sort: requestSort });
      if (!mountedRef.current || requestSort !== sortRef.current) {
        return;
      }
      pageRef.current = res.page;
      setHasMore(res.hasMore);
      setPosts((prev) => (page <= 1 ? res.items : mergeUnique(prev, res.items)));
      setError(null);
    } catch (err) {
      if (mountedRef.current && requestSort === sortRef.current) {
        setError(getErrorMessage(err));
        if (mode !== 'more') {
          // Keep old posts visible on refresh failure; just show the banner.
        }
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
        setLoadingMore(false);
      }
    }
  }, []);

  // First page loads on mount, on sort change, and when the user changes.
  useEffect(() => {
    void loadPage(1, 'initial');
  }, [sort, token, loadPage]);

  const refresh = useCallback(() => {
    void loadPage(1, 'refresh');
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!hasMore || busyRef.current) {
      return;
    }
    void loadPage(pageRef.current + 1, 'more');
  }, [hasMore, loadPage]);

  const changeSort = useCallback((next: FeedSort) => {
    if (next === sortRef.current) {
      return;
    }
    sortRef.current = next;
    pageRef.current = 0;
    setPosts([]);
    setHasMore(true);
    setSort(next);
  }, []);

  /** Put a freshly created post at the top of the feed instantly. */
  const prependPost = useCallback((post: Post) => {
    setPosts((prev) => [post, ...prev.filter((p) => p.id !== post.id)]);
  }, []);

  const patchPost = useCallback((id: string, patch: Partial<Post>) => {
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  /**
   * Optimistic like toggle. The heart flips first, then the server result
   * replaces it. On failure the post rolls back to its previous state.
   */
  const toggleLike = useCallback(
    async (target: Post) => {
      if (!user) {
        return;
      }
      const liked = !target.likedByMe;
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id !== target.id) {
            return p;
          }
          const likes = liked
            ? [...p.likes.filter((l) => l.userId !== user.id), { userId: user.id, username: user.username }]
            : p.likes.filter((l) => l.userId !== user.id);
          return {
            ...p,
            likedByMe: liked,
            likesCount: Math.max(0, p.likesCount + (liked ? 1 : -1)),
            likes,
          };
        }),
      );

      try {
        const res = await postsApi.toggleLike(target.id);
        if (!mountedRef.current) {
          return;
        }
        setPosts((prev) =>
          prev.map((p) =>
            p.id === target.id
              ? {
                  ...p,
                  likedByMe: res.liked,
                  likesCount: res.likesCount,
                  likes: res.likedBy,
                }
              : p,
          ),
        );
      } catch (err) {
        if (!mountedRef.current) {
          return;
        }
        // Roll back the optimistic change.
        setPosts((prev) =>
          prev.map((p) =>
            p.id === target.id
              ? { ...p, likedByMe: target.likedByMe, likesCount: target.likesCount, likes: target.likes }
              : p,
          ),
        );
        setError(getErrorMessage(err));
      }
    },
    [user],
  );

  /** Apply a server-confirmed comment to the feed card counts. */
  const applyCommentCount = useCallback(
    (postId: string, comment: Comment, commentsCount: number) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, comments: [...p.comments.filter((c) => c.id !== comment.id), comment], commentsCount }
            : p,
        ),
      );
    },
    [],
  );

  return {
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
    patchPost,
    toggleLike,
    applyCommentCount,
    clearError: () => setError(null),
  };
}
