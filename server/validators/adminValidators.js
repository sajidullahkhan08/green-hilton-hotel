const { body } = require('express-validator');
const { sanitizeContent } = require('../utils/sanitizeContent');

const listingFields = (optional) => {
  const chain = (field) => {
    const rule = body(field);
    return optional ? rule.optional() : rule;
  };

  return [
    optional
      ? chain('name').trim().isLength({ min: 2, max: 100 }).withMessage('Enter a listing name')
      : chain('name').trim().isLength({ min: 2, max: 100 }).withMessage('Enter a listing name'),
    optional
      ? chain('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Write a short description')
      : chain('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Write a short description'),
    (optional ? body('price').optional() : body('price'))
      .isFloat({ min: 0 })
      .withMessage('Price must be zero or more')
      .toFloat(),
    (optional ? body('capacity').optional() : body('capacity'))
      .isInt({ min: 1, max: 5000 })
      .withMessage('Capacity must be at least 1')
      .toInt(),
    body('amenities').optional({ values: 'falsy' }).isString().isLength({ max: 1200 }),
    body('roomNumber').optional({ values: 'falsy' }).trim().isLength({ max: 12 }),
    body('isAvailable').optional().isBoolean().toBoolean(),
  ];
};

const createListing = listingFields(false);
const updateListing = listingFields(true);

const menuItem = (optional) => [
  (optional ? body('name').optional() : body('name'))
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Enter the dish name'),
  (optional ? body('price').optional() : body('price'))
    .isFloat({ min: 0 })
    .withMessage('Price must be zero or more')
    .toFloat(),
  (optional ? body('category').optional() : body('category'))
    .isIn(['appetizers', 'main-course', 'bbq', 'rice', 'beverages', 'desserts', 'pakistani-specials'])
    .withMessage('Choose a valid menu category'),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 400 }),
  body('isAvailable').optional().isBoolean().toBoolean(),
  body('isSignature').optional().isBoolean().toBoolean(),
  body('order').optional().isInt({ min: 0, max: 999 }).toInt(),
];

const createMenu = menuItem(false);
const updateMenu = menuItem(true);

const createUser = [
  body('name').trim().isLength({ min: 2, max: 60 }),
  body('email').isEmail().normalizeEmail(),
  body('phone').trim().matches(/^[+0-9][0-9\s-]{6,19}$/),
  body('password').isLength({ min: 8, max: 72 }).matches(/[A-Za-z]/).matches(/\d/),
  body('role').isIn(['guest', 'receptionist', 'manager', 'owner']),
];

const updateUser = [
  body('name').optional().trim().isLength({ min: 2, max: 60 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('phone').optional().trim().matches(/^[+0-9][0-9\s-]{6,19}$/),
  body('role').optional().isIn(['guest', 'receptionist', 'manager', 'owner']),
  body('isActive').optional().isBoolean().toBoolean(),
];

const updateContent = [
  body('content')
    .custom((value) => {
      sanitizeContent(value);
      return true;
    })
    .withMessage('Content must be a valid, reasonably sized JSON object'),
];

const heroSlideUpdate = [
  body('eyebrow').optional().trim().isLength({ max: 80 }),
  body('title').optional().trim().isLength({ max: 120 }),
  body('subtitle').optional().trim().isLength({ max: 240 }),
  body('caption').optional().trim().isLength({ max: 240 }),
  body('order').optional().isInt({ min: 0, max: 999 }).toInt(),
  body('isActive').optional().isBoolean().toBoolean(),
];

const galleryUpdate = [
  body('caption').optional().trim().isLength({ max: 200 }),
  body('alt').optional().trim().isLength({ max: 200 }),
  body('category')
    .optional()
    .isIn(['rooms', 'restaurant', 'hall', 'exterior', 'views', 'other'])
    .withMessage('Choose a valid category'),
  body('order').optional().isInt({ min: 0, max: 999 }).toInt(),
];

module.exports = {
  createListing,
  updateListing,
  createMenu,
  updateMenu,
  createUser,
  updateUser,
  updateContent,
  heroSlideUpdate,
  galleryUpdate,
};
