const express = require('express');
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Inquiry = require('../models/Inquiry');
const Gallery = require('../models/Gallery');
const MenuItem = require('../models/MenuItem');
const StaticContent = require('../models/StaticContent');
const HeroSlide = require('../models/HeroSlide');
const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const validate = require('../middleware/validate');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { writeLimiter } = require('../middleware/rateLimits');
const { paymentUpload } = require('../middleware/uploadMiddleware');
const bookingValidators = require('../validators/bookingValidators');
const inquiryValidators = require('../validators/inquiryValidators');
const bookingService = require('../services/bookingService');
const inquiryService = require('../services/inquiryService');
const { notifyBookingCancelled } = require('../utils/notifications');
const { overlapFilter, ACTIVE_STATUSES, assertDatesBookable, assertListingBookable } = require('../utils/availability');
const { buildQuote } = require('../utils/pricing');
const { env } = require('../config/env');

const router = express.Router();

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ── Rooms ────────────────────────────────────────────────────────────────
router.get('/rooms', asyncHandler(async (req, res) => {
  const { minPrice, maxPrice, capacity, sort, q } = req.query;
  const filter = { type: 'room', isAvailable: true };

  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (capacity) filter.capacity = { $gte: Number(capacity) };
  if (q) filter.name = { $regex: escapeRegex(q).slice(0, 60), $options: 'i' };

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    capacity_desc: { capacity: -1 },
    oldest: { createdAt: 1 },
  };

  const rooms = await Room.find(filter)
    .sort(sortMap[sort] || { createdAt: -1 })
    .lean();

  res.json({ success: true, count: rooms.length, data: rooms });
}));

router.get('/rooms/:id', asyncHandler(async (req, res) => {
  if (!req.params.id.match(/^[a-f\d]{24}$/i)) throw AppError.notFound('Room not found');

  const room = await Room.findById(req.params.id).lean();
  if (!room) throw AppError.notFound('Room not found');

  const upcoming = await Booking.find({
    room: room._id,
    status: { $in: ACTIVE_STATUSES },
    checkOut: { $gte: new Date() },
  })
    .select('checkIn checkOut -_id')
    .sort({ checkIn: 1 })
    .lean();

  res.json({ success: true, data: { ...room, bookedRanges: upcoming } });
}));

router.get('/availability', asyncHandler(async (req, res) => {
  const { room: roomId, checkIn, checkOut } = req.query;
  const guests = Number(req.query.guests || 1);

  if (!roomId || !roomId.match(/^[a-f\d]{24}$/i)) throw AppError.badRequest('Choose a room to check');

  const room = await Room.findById(roomId);
  if (!room) throw AppError.notFound('Room not found');

  const serviceType = room.type === 'hall' ? 'hall' : 'room';

  try {
    assertListingBookable(room, { guests, serviceType });
    const dates = assertDatesBookable(checkIn, checkOut, { serviceType });
    const conflict = await Booking.exists(overlapFilter(room._id, dates.checkIn, dates.checkOut));

    if (conflict) {
      return res.json({ success: true, available: false, reason: 'Those dates are already reserved.' });
    }

    const quote = buildQuote({ serviceType, price: room.price, ...dates });
    return res.json({ success: true, available: true, quote });
  } catch (error) {
    return res.json({ success: true, available: false, reason: error.message });
  }
}));

// ── Hall, menu, gallery, hero, content ──────────────────────────────────
router.get('/hall', asyncHandler(async (req, res) => {
  const hall = await Room.findOne({ type: 'hall' }).lean();
  if (!hall) throw AppError.notFound('Hall information is being updated');

  res.json({ success: true, data: hall });
}));

router.get('/menu', asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = { isAvailable: true };
  if (category) filter.category = category;

  const items = await MenuItem.find(filter).sort({ category: 1, order: 1, name: 1 }).lean();
  res.json({ success: true, count: items.length, data: items });
}));

router.get('/gallery', asyncHandler(async (req, res) => {
  const { category } = req.query;
  const filter = category ? { category } : {};
  const images = await Gallery.find(filter).sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, count: images.length, data: images });
}));

router.get('/hero-slides', asyncHandler(async (req, res) => {
  const slides = await HeroSlide.find({ isActive: true }).sort({ order: 1 }).lean();
  res.json({ success: true, count: slides.length, data: slides });
}));

const DEFAULT_CONTENT = {
  about: {
    eyebrow: 'The property',
    title: 'A hilltop house at the entrance to Shangla',
    paragraphs: [
      'Green Hilton Hotel stands at the top of the hill where the main road comes up into Shangla. To one side the Swat valley opens out; to the other, the hills and mountains of Shangla rise ridge behind ridge.',
      'It is a working house on the road: families break their journey here, wedding parties fill the hall, and guests stay for the mornings. The terrace faces both valleys. Breakfast arrives with the light.',
    ],
    principles: [
      { title: 'Two views', body: 'Every window chooses a side — the Swat valley on the west, the Shangla hills on the east.' },
      { title: 'Local', body: 'Produce from Shangla farms, staff from Shangla families, and work given to the masons and carpenters of the district.' },
      { title: 'Honest', body: 'One rate card, deposits verified by hand, and no surprise charges at check-out.' },
    ],
  },
  contact: {
    address: env.hotel.address,
    phone: env.hotel.phone,
    email: env.hotel.email,
    hours: 'Reception open 24 hours',
    coordinates: env.hotel.coordinates,
  },
};

router.get('/content/:page', asyncHandler(async (req, res) => {
  const page = req.params.page;
  if (!DEFAULT_CONTENT[page]) throw AppError.notFound('That page does not exist');

  const stored = await StaticContent.findOne({ page }).lean();
  res.json({ success: true, data: { page, content: stored?.content || DEFAULT_CONTENT[page] } });
}));

router.get('/overview', asyncHandler(async (req, res) => {
  const [roomCount, cheapest, hall, menuCount] = await Promise.all([
    Room.countDocuments({ type: 'room', isAvailable: true }),
    Room.findOne({ type: 'room', isAvailable: true }).sort({ price: 1 }).select('price').lean(),
    Room.findOne({ type: 'hall' }).select('name capacity price').lean(),
    MenuItem.countDocuments({ isAvailable: true }),
  ]);

  res.json({
    success: true,
    data: {
      rooms: roomCount,
      lowestRoomRate: cheapest?.price || null,
      hall,
      menuItems: menuCount,
      coordinates: env.hotel.coordinates,
    },
  });
}));

// ── Inquiries ───────────────────────────────────────────────────────────
router.post('/inquiries', optionalProtect, writeLimiter, validate(inquiryValidators.createInquiry), asyncHandler(async (req, res) => {
  const inquiry = await inquiryService.createInquiry({ payload: req.body, user: req.user });
  res.status(201).json({
    success: true,
    data: { _id: inquiry._id, status: inquiry.status, createdAt: inquiry.createdAt },
    message: 'Your message reached the front desk. We reply within one working day.',
  });
}));

router.get('/inquiries/my', protect, asyncHandler(async (req, res) => {
  const inquiries = await Inquiry.find({
    $or: [{ user: req.user._id }, { email: req.user.email }],
  })
    .populate('respondedBy', 'name role')
    .sort({ createdAt: -1 })
    .lean();

  res.json({ success: true, count: inquiries.length, data: inquiries });
}));

// ── Bookings ────────────────────────────────────────────────────────────
router.post(
  '/bookings',
  optionalProtect,
  writeLimiter,
  paymentUpload.single('paymentProof'),
  validate(bookingValidators.createBooking),
  asyncHandler(async (req, res) => {
    const booking = await bookingService.createBooking({
      payload: req.body,
      user: req.user,
      proofFile: req.file,
    });

    res.status(201).json({
      success: true,
      data: {
        code: booking.code,
        status: booking.status,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        nights: booking.nights,
        totalPrice: booking.totalPrice,
        depositAmount: booking.depositAmount,
      },
      message: 'Request received. We verify deposits by hand and confirm by email.',
    });
  })
);

router.get('/bookings/my', protect, asyncHandler(async (req, res) => {
  const bookings = await bookingService.listBookingsForUser(req.user._id);
  res.json({ success: true, count: bookings.length, data: bookings });
}));

router.get('/bookings/track', asyncHandler(async (req, res) => {
  const code = String(req.query.code || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!code || !email) throw AppError.badRequest('Enter your booking reference and email');

  const booking = await Booking.findOne({ code, guestEmail: email })
    .populate('room', 'name type')
    .lean();

  if (!booking) throw AppError.notFound('No booking matches that reference and email');

  res.json({
    success: true,
    data: {
      code: booking.code,
      status: booking.status,
      serviceType: booking.serviceType,
      room: booking.room?.name || null,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      nights: booking.nights,
      guests: booking.guests,
      totalPrice: booking.totalPrice,
      depositAmount: booking.depositAmount,
      rejectionReason: booking.rejectionReason || null,
      createdAt: booking.createdAt,
    },
  });
}));

router.get('/bookings/:id/proof', protect, asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) throw AppError.notFound('Booking not found');

  const isOwner = booking.user?.toString() === req.user._id.toString();
  if (!isOwner && req.user.role === 'guest') throw AppError.forbidden();

  const url = bookingService.getPaymentProofUrl(booking);
  if (!url) throw AppError.notFound('No payment proof was uploaded');

  res.redirect(url);
}));

router.put('/bookings/:id/cancel', protect, validate(bookingValidators.cancelBooking), asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!booking) throw AppError.notFound('Booking not found');

  await bookingService.cancelBooking({ booking, user: req.user });
  await notifyBookingCancelled(booking);

  res.json({ success: true, message: 'Booking cancelled', data: { code: booking.code, status: booking.status } });
}));

module.exports = router;
