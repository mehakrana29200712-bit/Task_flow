const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Runs after express-validator rules and forwards any validation errors
 * to the centralized error handler with HTTP 400.
 */
const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));

  return next(
    new ApiError(400, formattedErrors[0].message, formattedErrors)
  );
};

module.exports = validateRequest;
