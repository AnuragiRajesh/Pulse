const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/** Run after express-validator chains. Sends a 400 with the first friendly message. */
function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new ApiError(400, errors[0].message, errors));
}

module.exports = validate;
