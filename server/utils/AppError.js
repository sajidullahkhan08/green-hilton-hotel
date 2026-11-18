const STATUS_CODES = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  413: 'PAYLOAD_TOO_LARGE',
  422: 'VALIDATION_ERROR',
  429: 'RATE_LIMITED',
  503: 'SERVICE_UNAVAILABLE',
};

class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = STATUS_CODES[statusCode] || 'INTERNAL_ERROR';
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

AppError.badRequest = (message = 'Invalid request', errors) => new AppError(message, 400, errors);
AppError.unauthorized = (message = 'Sign in required') => new AppError(message, 401);
AppError.forbidden = (message = 'You do not have access to this resource') => new AppError(message, 403);
AppError.notFound = (message = 'Resource not found') => new AppError(message, 404);
AppError.conflict = (message = 'This action conflicts with the current state') => new AppError(message, 409);
AppError.unprocessable = (message = 'Validation failed', errors) => new AppError(message, 422, errors);
AppError.tooManyRequests = (message = 'Too many requests') => new AppError(message, 429);

module.exports = AppError;
