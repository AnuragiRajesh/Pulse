const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const commentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true },
);

// Collection 2 of 2: posts. Likes and comments live inside each post.
const postSchema = new mongoose.Schema(
  {
    author: {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
      username: { type: String, required: true },
    },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    imageUrl: { type: String, default: '' },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    // Counters are stored so the feed can sort and paginate without $size scans.
    likesCount: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'posts' },
);

// Indexes for the three feed sorts.
postSchema.index({ createdAt: -1, _id: -1 });
postSchema.index({ likesCount: -1, createdAt: -1 });
postSchema.index({ commentsCount: -1, createdAt: -1 });

// API-level rule: a post needs text or an image (checked in controller too).
postSchema.pre('validate', function ensureContent(next) {
  const hasText = typeof this.text === 'string' && this.text.trim().length > 0;
  const hasImage = typeof this.imageUrl === 'string' && this.imageUrl.length > 0;
  if (!hasText && !hasImage) {
    return next(new Error('A post needs text or an image'));
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
