/** Turn a lean post document into the API shape the mobile app expects. */
function serializePost(post, currentUserId) {
  const uid = currentUserId ? String(currentUserId) : null;
  const likes = (post.likes || []).map((l) => ({
    userId: String(l.userId),
    username: l.username,
    createdAt: l.createdAt,
  }));
  const comments = (post.comments || [])
    .map((c) => ({
      id: String(c._id),
      userId: String(c.userId),
      username: c.username,
      text: c.text,
      createdAt: c.createdAt,
    }))
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

  return {
    id: String(post._id),
    author: {
      userId: String(post.author.userId),
      username: post.author.username,
    },
    text: post.text || '',
    imageUrl: post.imageUrl || '',
    likes,
    comments,
    likesCount: post.likesCount ?? likes.length,
    commentsCount: post.commentsCount ?? comments.length,
    likedByMe: uid ? likes.some((l) => l.userId === uid) : false,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

/** Turn a user document into the API shape (never includes the password hash). */
function serializeUser(user) {
  return {
    id: String(user._id),
    username: user.username,
    email: user.email,
    createdAt: user.createdAt,
  };
}

module.exports = { serializePost, serializeUser };
