const multer = require('multer');

/** 404 handler for unknown routes. */
function notFound(req, _res, next) {
  const ApiError = require('../utils/ApiError');
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/** Global error handler. Always answers with { success, data, message }. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  if (err instanceof multer.MulterError) {
    status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller' : 'Image upload failed';
  } else if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)[0]?.message || 'Validation failed';
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid id';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `This ${field} is already taken`;
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Request body is too large';
  }

  if (status >= 500) {
    console.error('[error]', err);
    message = 'Internal server error';
  }

  const body = { success: false, data: null, message };
  if (details) {
    body.errors = details;
  }
  res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
