import { Comment } from '../types';

// Tiny bridge between screens that live in different navigators.

// 1) After posting from the Create tab, the Feed refreshes when it gains focus.
let dirty = false;

export function markFeedDirty(): void {
  dirty = true;
}

/** Returns true once after a post was created elsewhere. */
export function consumeFeedDirty(): boolean {
  const value = dirty;
  dirty = false;
  return value;
}

// 2) When a comment is added on the detail screen, the Feed updates that card.
type CommentListener = (postId: string, comment: Comment, commentsCount: number) => void;

let commentListener: CommentListener | null = null;

export function setCommentListener(listener: CommentListener | null): void {
  commentListener = listener;
}

export function emitCommentAdded(postId: string, comment: Comment, commentsCount: number): void {
  commentListener?.(postId, comment, commentsCount);
}
