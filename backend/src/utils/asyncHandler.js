/** Wrap an async route handler so rejected promises go to Express error middleware. */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/** Standard JSON response shape: { success, data, message }. */
const ok = (res, data, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, data, message });

module.exports = { asyncHandler, ok };
