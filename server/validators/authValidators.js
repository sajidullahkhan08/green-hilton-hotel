const { body } = require('express-validator');

const passwordRule = (field) =>
  body(field)
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8–72 characters')
    .matches(/[A-Za-z]/)
    .withMessage('Password must include a letter')
    .matches(/\d/)
    .withMessage('Password must include a number');

const phoneRule = (field, { optional = false } = {}) => {
  const chain = body(field).trim();
  if (optional) chain.optional({ values: 'falsy' });
  return chain
    .matches(/^[+0-9][0-9\s-]{6,19}$/)
    .withMessage('Enter a valid phone number');
};

const emailRule = (field, { optional = false } = {}) => {
  const chain = body(field);
  if (optional) chain.optional({ values: 'falsy' });
  return chain.isEmail().withMessage('Enter a valid email address').normalizeEmail();
};

const register = [
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Enter your full name'),
  emailRule('email'),
  phoneRule('phone'),
  passwordRule('password'),
];

const login = [
  emailRule('email'),
  body('password').isString().notEmpty().withMessage('Enter your password'),
];

const forgotPassword = [emailRule('email')];

const resetPassword = [
  body('token').isHexadecimal().isLength({ min: 64, max: 64 }).withMessage('Reset link is invalid'),
  passwordRule('password'),
];

const updateProfile = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }).withMessage('Enter your full name'),
  emailRule('email', { optional: true }),
  phoneRule('phone', { optional: true }),
];

const changePassword = [
  body('currentPassword').isString().notEmpty().withMessage('Enter your current password'),
  passwordRule('newPassword'),
];

module.exports = {
  register,
  login,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  passwordRule,
  emailRule,
  phoneRule,
};
