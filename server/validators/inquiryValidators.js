const { body } = require('express-validator');

const createInquiry = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name'),
  body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('phone')
    .trim()
    .matches(/^[+0-9][0-9\s-]{6,19}$/)
    .withMessage('Enter a valid phone number'),
  body('serviceType')
    .isIn(['restaurant', 'hall', 'general', 'room'])
    .withMessage('Choose an inquiry type'),
  body('message').trim().isLength({ min: 10, max: 3000 }).withMessage('Tell us a little more (10–3000 characters)'),
  body('eventDate').optional({ values: 'falsy' }).isISO8601().withMessage('Choose a valid event date'),
  body('guestCount').optional({ values: 'falsy' }).isInt({ min: 1, max: 5000 }).toInt(),
];

const updateInquiry = [
  body('status').optional().isIn(['new', 'in-progress', 'resolved']).withMessage('Choose a valid status'),
  body('staffNotes').optional().trim().isLength({ max: 3000 }),
  body('staffResponse').optional().trim().isLength({ max: 3000 }),
];

module.exports = { createInquiry, updateInquiry };
