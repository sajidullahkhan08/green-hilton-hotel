const { body } = require('express-validator');

const createBooking = [
  body('room').isMongoId().withMessage('Choose a room or the hall'),
  body('serviceType').isIn(['room', 'hall']).withMessage('Choose a valid service'),
  body('checkIn').isISO8601().withMessage('Choose a valid check-in date'),
  body('checkOut').isISO8601().withMessage('Choose a valid check-out date'),
  body('guests').isInt({ min: 1, max: 5000 }).withMessage('Guests must be between 1 and 5000').toInt(),
  body('guestName').optional().trim().isLength({ min: 2, max: 80 }),
  body('guestEmail').optional().isEmail().withMessage('Enter a valid email').normalizeEmail(),
  body('guestPhone')
    .optional()
    .trim()
    .matches(/^[+0-9][0-9\s-]{6,19}$/)
    .withMessage('Enter a valid phone number'),
  body('guestCnic').optional().trim().isLength({ max: 20 }),
  body('specialRequests').optional().trim().isLength({ max: 1000 }),
];

const cancelBooking = [
  body('reason').optional().trim().isLength({ max: 500 }),
];

const rejectBooking = [
  body('reason').trim().isLength({ min: 3, max: 500 }).withMessage('Give the guest a reason for the rejection'),
];

module.exports = { createBooking, cancelBooking, rejectBooking };
