const express = require('express');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const validate = require('../middleware/validate');
const authValidators = require('../validators/authValidators');
const authService = require('../services/authService');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimits');
const { setAuthCookie, clearAuthCookie } = require('../utils/cookies');
const { env } = require('../config/env');

const router = express.Router();

const sendSession = (res, user, statusCode = 200) => {
  setAuthCookie(res, user.getSignedJwtToken());
  return res.status(statusCode).json({ success: true, user: authService.publicUser(user) });
};

router.post('/register', authLimiter, validate(authValidators.register), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const user = await authService.registerGuest({ name, email, phone, password });
  return sendSession(res, user, 201);
}));

router.post('/login', authLimiter, validate(authValidators.login), asyncHandler(async (req, res) => {
  const user = await authService.login({ email: req.body.email, password: req.body.password, staffOnly: false });
  return sendSession(res, user);
}));

router.post('/admin-login', authLimiter, validate(authValidators.login), asyncHandler(async (req, res) => {
  const user = await authService.login({ email: req.body.email, password: req.body.password, staffOnly: true });
  return sendSession(res, user);
}));

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out' });
});

router.get('/me', protect, asyncHandler(async (req, res) => {
  res.json({ success: true, user: authService.publicUser(req.user) });
}));

router.put('/me', protect, validate(authValidators.updateProfile), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  ['name', 'email', 'phone'].forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  if (user.isModified('email')) {
    const clash = await User.findOne({ email: user.email, _id: { $ne: user._id } });
    if (clash) throw AppError.conflict('That email is already registered');
  }

  await user.save();
  res.json({ success: true, user: authService.publicUser(user), message: 'Profile updated' });
}));

router.put('/me/password', protect, validate(authValidators.changePassword), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const matches = await user.matchPassword(req.body.currentPassword);
  if (!matches) throw AppError.unauthorized('Your current password is incorrect');

  user.password = req.body.newPassword;
  await user.save();
  clearAuthCookie(res);

  res.json({ success: true, message: 'Password changed. Please sign in again.' });
}));

router.post('/forgot-password', authLimiter, validate(authValidators.forgotPassword), asyncHandler(async (req, res) => {
  const resetUrlBase = `${env.clientUrls[0]}/reset-password`;
  await authService.requestPasswordReset({ email: req.body.email, resetUrlBase });

  res.json({
    success: true,
    message: 'If that email belongs to an account, a reset link is on its way.',
  });
}));

router.post('/reset-password', authLimiter, validate(authValidators.resetPassword), asyncHandler(async (req, res) => {
  const user = await authService.resetPassword({ token: req.body.token, password: req.body.password });
  return sendSession(res, user);
}));

module.exports = router;
