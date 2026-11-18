const Booking = require('../models/Booking');
const Room = require('../models/Room');
const AppError = require('../utils/AppError');
const { buildQuote } = require('../utils/pricing');
const { assertDatesBookable, assertListingBookable, overlapFilter } = require('../utils/availability');
const { generateBookingCode } = require('../utils/bookingCode');
const { uploadImages, privateDownloadUrl } = require('../utils/cloudinaryUpload');

const TRANSITION_ACTIONS = {
  confirm: { from: ['Pending Confirmation'], to: 'Confirmed', stamp: 'confirmedAt' },
  reject: { from: ['Pending Confirmation'], to: 'Rejected', stamp: 'rejectedAt' },
  cancel: { from: ['Pending Confirmation', 'Confirmed'], to: 'Cancelled', stamp: 'cancelledAt' },
  complete: { from: ['Confirmed'], to: 'Completed', stamp: 'completedAt' },
};

const guestFieldsFrom = (payload, user) => ({
  guestName: String(payload.guestName || user?.name || '').trim(),
  guestEmail: String(payload.guestEmail || user?.email || '').trim().toLowerCase(),
  guestPhone: String(payload.guestPhone || user?.phone || '').trim(),
  guestCnic: String(payload.guestCnic || '').trim(),
  contactEmailValid: /^\S+@\S+\.\S+$/.test(String(payload.guestEmail || user?.email || '').trim()),
});

const guardGuestDetails = (guest) => {
  if (!guest.guestName) throw AppError.badRequest('Please provide the guest name');
  if (!guest.contactEmailValid) throw AppError.badRequest('Please provide a valid contact email');
  if (!guest.guestPhone) throw AppError.badRequest('Please provide a contact phone number');
};

const uploadPaymentProof = async (file) => {
  if (!file) return {};

  const [result] = await uploadImages([file], {
    folder: 'payment-proofs',
    type: 'private',
    transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto' }],
  });

  return {
    paymentProofPublicId: result.public_id,
    paymentProofFormat: result.format || 'jpg',
    paymentProofUploadedAt: new Date(),
  };
};

const findConflictingBooking = async (roomId, checkIn, checkOut) =>
  Booking.findOne(overlapFilter(roomId, checkIn, checkOut)).select('code status checkIn checkOut');

const createBooking = async ({ payload, user = null, proofFile = null }) => {
  const serviceType = payload.serviceType === 'hall' ? 'hall' : 'room';

  const listing = await Room.findById(payload.room);
  assertListingBookable(listing, { guests: payload.guests, serviceType });

  const { checkIn, checkOut } = assertDatesBookable(payload.checkIn, payload.checkOut, { serviceType });
  const quote = buildQuote({ serviceType, price: listing.price, checkIn, checkOut });

  const guest = guestFieldsFrom(payload, user);
  guardGuestDetails(guest);

  const conflict = await findConflictingBooking(listing._id, checkIn, checkOut);
  if (conflict) {
    throw AppError.conflict(
      serviceType === 'hall'
        ? 'Another event is already reserved for that date. Please choose a different date.'
        : 'Those dates were just taken. Please choose different dates.'
    );
  }

  const proof = await uploadPaymentProof(proofFile);

  const base = {
    user: user?._id || null,
    room: listing._id,
    serviceType,
    checkIn,
    checkOut,
    guests: Number(payload.guests),
    specialRequests: String(payload.specialRequests || '').trim(),
    ...quote,
    ...proof,
    guestName: guest.guestName,
    guestEmail: guest.guestEmail,
    guestPhone: guest.guestPhone,
    guestCnic: guest.guestCnic,
    status: 'Pending Confirmation',
  };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await Booking.create({ ...base, code: generateBookingCode() });
    } catch (error) {
      const duplicateCode = error.code === 11000 && error.keyPattern?.code;
      if (!duplicateCode || attempt === 2) throw error;
    }
  }
};

const listBookingsForUser = (userId) =>
  Booking.find({ user: userId })
    .populate('room', 'name type price images roomNumber')
    .sort({ createdAt: -1 });

const cancelBooking = async ({ booking, user }) => {
  if (booking.user?.toString() !== user._id.toString()) {
    throw AppError.forbidden('This booking belongs to another account');
  }
  return transitionBooking({ booking, action: 'cancel', reason: 'Cancelled by guest' });
};

const transitionBooking = async ({ booking, action, staffUser = null, reason = '' }) => {
  const rule = TRANSITION_ACTIONS[action];
  if (!rule) throw AppError.badRequest('Unknown booking action');

  if (!rule.from.includes(booking.status)) {
    throw AppError.conflict(`A ${booking.status.toLowerCase()} booking cannot be ${action}ed`);
  }

  booking.status = rule.to;
  booking[rule.stamp] = new Date();

  if (action === 'reject') {
    booking.rejectionReason = String(reason || 'Payment could not be verified').slice(0, 500);
  }
  if (action === 'cancel' && reason) {
    booking.cancellationReason = String(reason).slice(0, 500);
  }
  if (staffUser) booking.lastHandledBy = staffUser._id;

  await booking.save();
  return booking;
};

const getPaymentProofUrl = (booking) => {
  if (!booking.paymentProofPublicId) return null;
  return privateDownloadUrl(booking.paymentProofPublicId, booking.paymentProofFormat || 'jpg');
};

module.exports = {
  TRANSITION_ACTIONS,
  createBooking,
  listBookingsForUser,
  cancelBooking,
  transitionBooking,
  getPaymentProofUrl,
};
