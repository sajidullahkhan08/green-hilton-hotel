const AppError = require('./AppError');
const { toUtcDay, MS_PER_DAY, MAX_NIGHTS } = require('./pricing');

const ACTIVE_STATUSES = ['Pending Confirmation', 'Confirmed'];
const MAX_ADVANCE_DAYS = 365;

const assertDatesBookable = (checkIn, checkOut, { serviceType = 'room', now = new Date() } = {}) => {
  const start = toUtcDay(checkIn);
  const end = toUtcDay(checkOut);

  if (!start || !end) {
    throw AppError.badRequest('Please choose valid check-in and check-out dates');
  }

  const today = toUtcDay(now);

  if (serviceType === 'hall') {
    if (start.getTime() < today.getTime()) {
      throw AppError.badRequest('The event date cannot be in the past');
    }
    if (start.getTime() > today.getTime() + MAX_ADVANCE_DAYS * MS_PER_DAY) {
      throw AppError.badRequest('Event dates can be booked up to one year in advance');
    }
    return { checkIn: start, checkOut: new Date(start.getTime() + MS_PER_DAY) };
  }

  if (start.getTime() < today.getTime()) {
    throw AppError.badRequest('Check-in cannot be in the past');
  }

  if (end.getTime() <= start.getTime()) {
    throw AppError.badRequest('Check-out must be after check-in');
  }

  if (end.getTime() > today.getTime() + MAX_ADVANCE_DAYS * MS_PER_DAY + MAX_NIGHTS * MS_PER_DAY) {
    throw AppError.badRequest('These dates are too far in the future to book online');
  }

  return { checkIn: start, checkOut: end };
};

const assertListingBookable = (listing, { guests, serviceType }) => {
  if (!listing) throw AppError.notFound('That room is no longer available');

  if (listing.type !== serviceType) {
    throw AppError.badRequest('This listing cannot be booked through this route');
  }

  if (listing.type === 'hall') {
    if (!listing.isAvailable) {
      throw AppError.conflict('The hall is not accepting bookings right now');
    }
    return;
  }

  if (!listing.isAvailable) {
    throw AppError.conflict('This room is not accepting bookings right now');
  }

  const guestCount = Number(guests);
  if (!Number.isFinite(guestCount) || guestCount < 1) {
    throw AppError.badRequest('Please provide the number of guests');
  }

  if (guestCount > listing.capacity) {
    throw AppError.badRequest(`This room sleeps up to ${listing.capacity} guests`);
  }
};

const overlapFilter = (roomId, checkIn, checkOut) => ({
  room: roomId,
  status: { $in: ACTIVE_STATUSES },
  checkIn: { $lt: checkOut },
  checkOut: { $gt: checkIn },
});

const rangesOverlap = (a, b) => a.start < b.end && a.end > b.start;

const toRange = (booking) => ({
  start: toUtcDay(booking.checkIn),
  end: toUtcDay(booking.checkOut),
});

const hasOverlap = (existingBookings, checkIn, checkOut) => {
  const range = { start: toUtcDay(checkIn), end: toUtcDay(checkOut) };
  return existingBookings.some((booking) => rangesOverlap(range, toRange(booking)));
};

module.exports = {
  ACTIVE_STATUSES,
  MAX_ADVANCE_DAYS,
  assertDatesBookable,
  assertListingBookable,
  overlapFilter,
  rangesOverlap,
  hasOverlap,
};
