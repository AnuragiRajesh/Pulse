const mongoose = require('mongoose');
const Post = require('../models/Post');
const ApiError = require('../utils/ApiError');
const { ok } = require('../utils/asyncHandler');
const { serializePost } = require('../utils/serializers');
const { uploadImage } = require('../config/cloudinary');

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;

// Whitelisted sort options for the feed filters.
const SORTS = {
  latest: { createdAt: -1, _id: -1 },
  liked: { likesCount: -1, createdAt: -1, _id: -1 },
  commented: { commentsCount: -1, createdAt: -1, _id: -1 },
};

function parsePositiveInt(value, fallback, max) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) {
    return fallback;
  }
  return max ? Math.min(n, max) : n;
}

/** POST /api/posts — create a post with text, an image, or both. */
async function createPost(req, res) {
  const text = String(req.body.text || '').trim();
  const file = req.file;

  if (!text && !file) {
    throw new ApiError(400, 'Add some text or an image to post');
  }
  if (text.length > 2000) {
    throw new ApiError(400, 'Text must be at most 2000 characters');
  }

  let imageUrl = '';
  if (file) {
    // uploadImage returns a Cloudinary URL, or a base64 data URL as fallback.
    imageUrl = await uploadImage(file.buffer, file.mimetype);
  }

  const post = await Post.create({
    author: { userId: req.user.id, username: req.user.username },
    text,
    imageUrl,
  });

  return ok(res, { post: serializePost(post.toObject(), req.user.id) }, 'Post created', 201);
}

/**
 * GET /api/posts?page=1&limit=10&sort=latest|liked|commented
 * Public feed, newest first by default. Page + limit pagination with indexes per sort.
 */
async function listPosts(req, res) {
  const page = parsePositiveInt(req.query.page, 1);
  const limit = parsePositiveInt(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT);
  const sortKey = SORTS[req.query.sort] ? req.query.sort : 'latest';
  const skip = (page - 1) * limit;

  const [docs, total] = await Promise.all([
    Post.find({})
      .sort(SORTS[sortKey])
      .skip(skip)
      .limit(limit)
      .lean(),
    Post.estimatedDocumentCount(),
  ]);

  const currentUserId = req.user ? req.user.id : null;
  const items = docs.map((doc) => serializePost(doc, currentUserId));
  const hasMore = skip + docs.length < total;

  return ok(res, { items, page, limit, total, hasMore, sort: sortKey }, 'OK');
}

/** GET /api/posts/:id — one post with all comments. */
async function getPost(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid post id');
  }
  const post = await Post.findById(req.params.id).lean();
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  const currentUserId = req.user ? req.user.id : null;
  return ok(res, { post: serializePost(post, currentUserId) }, 'OK');
}

/** POST /api/posts/:id/like — toggle the current user's like. */
async function toggleLike(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid post id');
  }
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const index = post.likes.findIndex((l) => String(l.userId) === req.user.id);
  let liked;
  if (index >= 0) {
    post.likes.splice(index, 1);
    liked = false;
  } else {
    post.likes.push({ userId: req.user.id, username: req.user.username, createdAt: new Date() });
    liked = true;
  }
  post.likesCount = post.likes.length;
  await post.save();

  return ok(
    res,
    {
      postId: String(post._id),
      liked,
      likesCount: post.likesCount,
      likedBy: post.likes.map((l) => ({ userId: String(l.userId), username: l.username })),
    },
    liked ? 'Liked' : 'Like removed',
  );
}

/** POST /api/posts/:id/comments — add a comment and return it. */
async function addComment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new ApiError(400, 'Invalid post id');
  }
  const text = String(req.body.text || '').trim();
  if (!text) {
    throw new ApiError(400, 'Comment cannot be empty');
  }
  if (text.length > 500) {
    throw new ApiError(400, 'Comment must be at most 500 characters');
  }

  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  post.comments.push({ userId: req.user.id, username: req.user.username, text });
  const saved = post.comments[post.comments.length - 1];
  post.commentsCount = post.comments.length;
  await post.save();

  return ok(
    res,
    {
      postId: String(post._id),
      comment: {
        id: String(saved._id),
        userId: String(saved.userId),
        username: saved.username,
        text: saved.text,
        createdAt: saved.createdAt,
      },
      commentsCount: post.commentsCount,
    },
    'Comment added',
    201,
  );
}

module.exports = { createPost, listPosts, getPost, toggleLike, addComment };
