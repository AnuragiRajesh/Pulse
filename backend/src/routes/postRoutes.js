const express = require('express');
const multer = require('multer');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { requireAuth, attachUser } = require('../middleware/auth');
const {
  createPost,
  listPosts,
  getPost,
  toggleLike,
  addComment,
} = require('../controllers/postController');
const { asyncHandler } = require('../utils/asyncHandler');

const router = express.Router();

// Images are kept in memory, then sent to Cloudinary (or stored as base64).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|jpg|png|webp|gif)$/.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, WEBP or GIF images are allowed'));
    }
  },
});

// Public feed and detail (attachUser fills likedByMe when a token is sent).
router.get('/', attachUser, asyncHandler(listPosts));
router.get('/:id', attachUser, asyncHandler(getPost));

// Protected routes
router.post('/', requireAuth, upload.single('image'), asyncHandler(createPost));
router.post('/:id/like', requireAuth, asyncHandler(toggleLike));
router.post(
  '/:id/comments',
  requireAuth,
  body('text').trim().isLength({ min: 1, max: 500 }).withMessage('Comment must be 1 to 500 characters'),
  validate,
  asyncHandler(addComment),
);

module.exports = router;
