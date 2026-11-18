const express = require('express');
const User = require('../../models/User');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const authValidators = require('../../validators/authValidators');
const { publicUser } = require('../../services/authService');
const { clearAuthCookie } = require('../../utils/cookies');

const router = express.Router();

router.get('/', asyncHandler(async (req, res) => {
  res.json({ success: true, data: publicUser(req.user) });
}));

router.put('/', validate(authValidators.updateProfile), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (req.body.email && req.body.email !== user.email) {
    const clash = await User.findOne({ email: req.body.email, _id: { $ne: user._id } });
    if (clash) throw AppError.conflict('That email is already registered');
  }

  ['name', 'email', 'phone'].forEach((field) => {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  });

  await user.save();
  res.json({ success: true, data: publicUser(user), message: 'Profile updated' });
}));

router.put('/password', validate(authValidators.changePassword), asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const matches = await user.matchPassword(req.body.currentPassword);
  if (!matches) throw AppError.unauthorized('Your current password is incorrect');

  user.password = req.body.newPassword;
  await user.save();
  clearAuthCookie(res);

  res.json({ success: true, message: 'Password changed. Please sign in again.' });
}));

module.exports = router;
