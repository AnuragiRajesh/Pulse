const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { ok } = require('../utils/asyncHandler');
const { serializeUser } = require('../utils/serializers');

const SALT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign({ sub: String(user._id), username: user.username }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** POST /api/auth/signup — create an account and return a token. */
async function signup(req, res) {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  // Case-insensitive duplicate checks for both email and username.
  const existing = await User.findOne({
    $or: [
      { email },
      { username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' } },
    ],
  }).lean();
  if (existing) {
    const field = existing.email === email ? 'email' : 'username';
    throw new ApiError(409, field === 'email' ? 'Email is already registered' : 'Username is already taken');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ username, email, passwordHash });
  const token = signToken(user);
  return ok(res, { token, user: serializeUser(user) }, 'Account created', 201);
}

/** POST /api/auth/login — verify credentials and return a token. */
async function login(req, res) {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const match = await bcrypt.compare(password, user.passwordHash);
  if (!match) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = signToken(user);
  return ok(res, { token, user: serializeUser(user) }, 'Logged in');
}

/** GET /api/auth/me — current user for auto-login. */
async function me(req, res) {
  const user = await User.findById(req.user.id).lean();
  if (!user) {
    throw new ApiError(401, 'Session expired, please log in again');
  }
  return ok(res, { user: serializeUser(user) }, 'OK');
}

module.exports = { signup, login, me };
