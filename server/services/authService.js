const crypto = require('crypto');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { sendEmail } = require('../utils/notifications');

const STAFF_ROLES = ['owner', 'manager', 'receptionist'];

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  createdAt: user.createdAt,
});

const findByCredentials = async (email, password) => {
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user) throw AppError.unauthorized('Email or password is incorrect');
  if (!user.isActive) throw AppError.forbidden('This account has been disabled');

  const matches = await user.matchPassword(password);
  if (!matches) throw AppError.unauthorized('Email or password is incorrect');

  return user;
};

const registerGuest = async ({ name, email, phone, password }) => {
  const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (existing) throw AppError.conflict('An account with that email already exists');

  return User.create({ name, email, phone, password, role: 'guest' });
};

const login = async ({ email, password, staffOnly }) => {
  const user = await findByCredentials(email, password);
  const isStaff = STAFF_ROLES.includes(user.role);

  if (staffOnly && !isStaff) {
    throw AppError.forbidden('This entrance is for hotel staff. Please use the guest sign-in.');
  }
  if (!staffOnly && isStaff) {
    throw AppError.forbidden('Staff accounts sign in through the admin entrance.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateBeforeSave: false });

  return user;
};

const requestPasswordReset = async ({ email, resetUrlBase }) => {
  const user = await User.findOne({ email: String(email).toLowerCase().trim() });
  if (!user) return null;

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${resetUrlBase}?token=${rawToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your Green Hilton Hotel password',
    html: `<p>Hello ${user.name},</p><p>Use the link below to choose a new password. It expires in 30 minutes.</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    text: `Reset your password: ${resetUrl}`,
  });

  return rawToken;
};

const resetPassword = async ({ token, password }) => {
  const hashed = crypto.createHash('sha256').update(String(token)).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }).select('+password');

  if (!user) throw AppError.badRequest('This reset link is invalid or has expired');

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  return user;
};

module.exports = {
  STAFF_ROLES,
  publicUser,
  registerGuest,
  login,
  requestPasswordReset,
  resetPassword,
};
