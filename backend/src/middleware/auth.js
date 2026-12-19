const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return null;
}

/** Resolve the user from a Bearer token. Sets req.user, or leaves it null. */
async function resolveUser(req) {
  const token = readToken(req);
  if (!token) {
    return null;
  }
  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).lean();
    if (!user) {
      return null;
    }
    return { id: String(user._id), username: user.username, email: user.email };
  } catch (_err) {
    return null;
  }
}

/** Route guard: a valid token is required. */
async function requireAuth(req, _res, next) {
  const user = await resolveUser(req);
  if (!user) {
    return next(new ApiError(401, 'Please log in to continue'));
  }
  req.user = user;
  return next();
}

/** Optional auth: used by public feed routes so likedByMe can be filled in. */
async function attachUser(req, _res, next) {
  req.user = await resolveUser(req);
  next();
}

module.exports = { requireAuth, attachUser };
