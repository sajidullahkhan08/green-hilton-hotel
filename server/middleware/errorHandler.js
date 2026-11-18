const multer = require('multer');
const { env } = require('../config/env');

const normalize = (err) => {
  if (err.name === 'CastError') {
    return { statusCode: 404, message: 'Resource not found', code: 'NOT_FOUND' };
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    return { statusCode: 422, message: errors[0]?.message || 'Validation failed', code: 'VALIDATION_ERROR', errors };
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'field';
    return { statusCode: 409, message: `That ${field} is already in use`, code: 'DUPLICATE_KEY' };
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return { statusCode: 401, message: 'Your session has expired. Please sign in again.', code: 'INVALID_TOKEN' };
  }

  if (err.type === 'entity.too.large') {
    return { statusCode: 413, message: 'Request body is too large', code: 'PAYLOAD_TOO_LARGE' };
  }

  if (err instanceof multer.MulterError) {
    const message = err.code === 'LIMIT_FILE_SIZE'
      ? `Each image must be smaller than ${Math.round(env.uploads.maxBytes / (1024 * 1024))} MB`
      : `Upload failed: ${err.message}`;
    return { statusCode: 400, message, code: err.code };
  }

  return {
    statusCode: err.statusCode || 500,
    message: err.message || 'Something went wrong',
    code: err.code || 'INTERNAL_ERROR',
    errors: err.errors,
  };
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const normalized = normalize(err);
  const isServerError = normalized.statusCode >= 500;

  if (isServerError) {
    console.error(`[error] ${req.method} ${req.originalUrl}`, err);
  }

  const message = isServerError && env.isProduction
    ? 'Something went wrong on our side. Please try again.'
    : normalized.message;

  const body = {
    success: false,
    message,
    code: normalized.code,
  };

  if (normalized.errors?.length) body.errors = normalized.errors;

  res.status(normalized.statusCode).json(body);
};

module.exports = errorHandler;
