const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { env } = require('../config/env');
const { AUTH_COOKIE } = require('../utils/cookies');

const readToken = (req) => {
  if (req.cookies?.[AUTH_COOKIE]) return req.cookies[AUTH_COOKIE];
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return null;
};

const resolveUser = async (token) => {
  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.id);
  if (!user) throw AppError.unauthorized('Your account is no longer available');
  return user;
};

const protect = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  if (!token) throw AppError.unauthorized('Sign in to continue');

  try {
    req.user = await resolveUser(token);
  } catch (error) {
    if (error.isOperational) throw error;
    throw AppError.unauthorized('Your session has expired. Please sign in again.');
  }

  next();
});

const optionalProtect = asyncHandler(async (req, res, next) => {
  const token = readToken(req);
  req.user = null;

  if (token) {
    try {
      req.user = await resolveUser(token);
    } catch {
      req.user = null;
    }
  }

  next();
});

const staffOnly = (req, res, next) => {
  if (!req.user || req.user.role === 'guest') {
    return next(AppError.forbidden('Staff access required'));
  }
  next();
};

module.exports = { protect, optionalProtect, staffOnly, readToken };
