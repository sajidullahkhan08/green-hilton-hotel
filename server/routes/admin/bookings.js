const express = require('express');
const Booking = require('../../models/Booking');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const bookingValidators = require('../../validators/bookingValidators');
const bookingService = require('../../services/bookingService');
const { notifyBookingConfirmed, notifyBookingRejected, notifyBookingCancelled } = require('../../utils/notifications');
const { getPagination, buildPaginated } = require('../../utils/pagination');
const { requireParamId } = require('../../utils/requestHelpers');

const router = express.Router();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.get('/', asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, { defaultLimit: 15 });
  const filter = {};

  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    const term = escapeRegex(req.query.q).slice(0, 60);
    filter.$or = [
      { guestName: { $regex: term, $options: 'i' } },
      { guestEmail: { $regex: term, $options: 'i' } },
      { code: { $regex: term, $options: 'i' } },
    ];
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('room', 'name type price roomNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  res.json({ success: true, ...buildPaginated(bookings, total, { page, limit }) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id))
    .populate('room', 'name type price roomNumber images')
    .lean();
  if (!booking) throw AppError.notFound('Booking not found');
  res.json({ success: true, data: booking });
}));

router.get('/:id/proof', asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id));
  if (!booking) throw AppError.notFound('Booking not found');

  const url = bookingService.getPaymentProofUrl(booking);
  if (!url) throw AppError.notFound('No payment proof was uploaded');

  res.redirect(url);
}));

router.put('/:id/confirm', asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id));
  if (!booking) throw AppError.notFound('Booking not found');

  await bookingService.transitionBooking({ booking, action: 'confirm', staffUser: req.user });
  await notifyBookingConfirmed(booking);

  res.json({ success: true, data: booking, message: 'Booking confirmed and the guest notified' });
}));

router.put('/:id/reject', validate(bookingValidators.rejectBooking), asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id));
  if (!booking) throw AppError.notFound('Booking not found');

  await bookingService.transitionBooking({
    booking,
    action: 'reject',
    staffUser: req.user,
    reason: req.body.reason,
  });
  await notifyBookingRejected(booking);

  res.json({ success: true, data: booking, message: 'Booking rejected and the guest notified' });
}));

router.put('/:id/complete', asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id));
  if (!booking) throw AppError.notFound('Booking not found');

  await bookingService.transitionBooking({ booking, action: 'complete', staffUser: req.user });
  res.json({ success: true, data: booking, message: 'Booking marked completed' });
}));

router.put('/:id/cancel', validate(bookingValidators.cancelBooking), asyncHandler(async (req, res) => {
  const booking = await Booking.findById(requireParamId(req.params.id));
  if (!booking) throw AppError.notFound('Booking not found');

  await bookingService.transitionBooking({
    booking,
    action: 'cancel',
    staffUser: req.user,
    reason: req.body.reason || 'Cancelled by hotel',
  });
  await notifyBookingCancelled(booking);

  res.json({ success: true, data: booking, message: 'Booking cancelled' });
}));

module.exports = router;
