const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { signup, login, me } = require('../controllers/authController');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

// Limit brute-force attempts on auth endpoints.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 50,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, data: null, message: 'Too many attempts, please try again later' },
});

const usernameRule = body('username')
  .trim()
  .isLength({ min: 3, max: 30 })
  .withMessage('Username must be 3 to 30 characters')
  .matches(/^[a-zA-Z0-9_.]+$/)
  .withMessage('Username can use letters, numbers, dot and underscore only');

const emailRule = body('email')
  .trim()
  .isEmail()
  .withMessage('Enter a valid email address')
  .normalizeEmail();

const passwordRule = body('password')
  .isLength({ min: 6, max: 72 })
  .withMessage('Password must be at least 6 characters');

router.post('/signup', authLimiter, usernameRule, emailRule, passwordRule, validate, asyncHandler(signup));

router.post(
  '/login',
  authLimiter,
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
  asyncHandler(login),
);

router.get('/me', requireAuth, asyncHandler(me));

module.exports = router;
