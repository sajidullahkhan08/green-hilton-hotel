const rateLimit = require('express-rate-limit');
const AppError = require('../utils/AppError');
const { env } = require('../config/env');

const handler = (req, res, next) => next(AppError.tooManyRequests('Too many requests. Please try again later.'));

const skip = () => env.isTest;

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1500,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  handler,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  skip,
  handler,
});

const writeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 40,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip,
  handler,
});

module.exports = { apiLimiter, authLimiter, writeLimiter };
