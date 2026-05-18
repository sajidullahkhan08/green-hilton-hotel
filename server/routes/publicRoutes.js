const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Inquiry = require('../models/Inquiry');
const Gallery = require('../models/Gallery');
const MenuItem = require('../models/MenuItem');
const StaticContent = require('../models/StaticContent');
const HeroSlide = require('../models/HeroSlide');
const { protect, optionalProtect } = require('../middleware/authMiddleware');
const { paymentUpload } = require('../middleware/uploadMiddleware');

// ==================== ROOMS ====================

// @route   GET /api/rooms
router.get('/rooms', async (req, res, next) => {
  try {
    const { minPrice, maxPrice, capacity, sort } = req.query;
    const filter = { type: 'room', isAvailable: true };

    if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
    if (capacity) filter.capacity = { $gte: Number(capacity) };

    let query = Room.find(filter);
    if (sort === 'price_asc') query = query.sort({ price: 1 });
    else if (sort === 'price_desc') query = query.sort({ price: -1 });
    else query = query.sort({ createdAt: -1 });

    const rooms = await query;
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/rooms/:id
router.get('/rooms/:id', async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});

// ==================== FLATS ====================

// @route   GET /api/flats
router.get('/flats', async (req, res, next) => {
  try {
    const { minPrice, maxPrice, capacity, sort } = req.query;
    const filter = { type: 'flat', isAvailable: true };

    if (minPrice) filter.price = { ...filter.price, $gte: Number(minPrice) };
    if (maxPrice) filter.price = { ...filter.price, $lte: Number(maxPrice) };
    if (capacity) filter.capacity = { $gte: Number(capacity) };

    let query = Room.find(filter);
    if (sort === 'price_asc') query = query.sort({ price: 1 });
    else if (sort === 'price_desc') query = query.sort({ price: -1 });
    else query = query.sort({ createdAt: -1 });

    const flats = await query;
    res.json({ success: true, count: flats.length, data: flats });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/flats/:id
router.get('/flats/:id', async (req, res, next) => {
  try {
    const flat = await Room.findById(req.params.id);
    if (!flat) return res.status(404).json({ success: false, message: 'Flat not found' });
    res.json({ success: true, data: flat });
  } catch (error) {
    next(error);
  }
});

// ==================== HALL ====================

// @route   GET /api/hall
router.get('/hall', async (req, res, next) => {
  try {
    // Hall is stored as a room with type 'hall' or static content
    const hall = await Room.findOne({ type: 'hall' });
    if (!hall) {
      return res.json({
        success: true,
        data: {
          name: 'Green Hilton Wedding Hall',
          description: 'A beautiful wedding hall with stunning mountain views at Shangla Top.',
          capacity: 500,
          price: 50000,
          amenities: ['Sound System', 'Stage', 'Lighting', 'Catering Area', 'Parking'],
          images: [],
        },
      });
    }
    res.json({ success: true, data: hall });
  } catch (error) {
    next(error);
  }
});

// ==================== MENU ====================

// @route   GET /api/menu
router.get('/menu', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isAvailable: true };
    if (category) filter.category = category;

    const items = await MenuItem.find(filter).sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
});

// ==================== GALLERY ====================

// @route   GET /api/gallery
router.get('/gallery', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = {};
    if (category) filter.category = category;

    const images = await Gallery.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: images.length, data: images });
  } catch (error) {
    next(error);
  }
});

// ==================== HERO SLIDES ====================

// @route   GET /api/hero-slides
router.get('/hero-slides', async (req, res, next) => {
  try {
    const slides = await HeroSlide.find({ isActive: true }).sort({ order: 1 });
    res.json({ success: true, count: slides.length, data: slides });
  } catch (error) {
    next(error);
  }
});

// ==================== STATIC CONTENT ====================

// @route   GET /api/content/:page
router.get('/content/:page', async (req, res, next) => {
  try {
    const content = await StaticContent.findOne({ page: req.params.page });
    if (!content) {
      // Return default content
      const defaults = {
        about: {
          title: 'About Green Hilton Hotel',
          body: 'Nestled in the breathtaking mountains of Shangla Top, KPK, Pakistan, Green Hilton Hotel offers an unforgettable experience blending natural beauty with modern comfort. Our hotel features luxurious rooms, spacious flats, a fine-dining restaurant, and a grand wedding hall — all with panoramic mountain views.',
          mission: 'To provide world-class hospitality in the heart of nature.',
        },
        contact: {
          address: 'Shangla Top, Shangla, KPK, Pakistan',
          phone: '03481093662',
          email: 'sajiidullahkhan0348@gmail.com',
          hours: 'Open 24/7',
        },
      };
      return res.json({ success: true, data: { page: req.params.page, content: defaults[req.params.page] || {} } });
    }
    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
});

// ==================== INQUIRIES ====================

// @route   POST /api/inquiries
router.post('/inquiries', async (req, res, next) => {
  try {
    const inquiry = await Inquiry.create(req.body);
    res.status(201).json({ success: true, data: inquiry, message: 'Inquiry submitted successfully!' });
  } catch (error) {
    next(error);
  }
});

// ==================== BOOKINGS (No Login Required) ====================

// @route   POST /api/bookings — public with optional auth
router.post('/bookings', optionalProtect, paymentUpload.single('paymentProof'), async (req, res, next) => {
  try {
    const { room, serviceType, checkIn, checkOut, guests, totalPrice, specialRequests,
            guestName, guestEmail, guestPhone, guestCnic } = req.body;

    const depositAmount = Math.ceil(Number(totalPrice) * 0.25);

    const bookingData = {
      room,
      serviceType,
      checkIn,
      checkOut,
      guests: Number(guests),
      totalPrice: Number(totalPrice),
      depositAmount,
      guestName: guestName || (req.user ? req.user.name : ''),
      guestEmail: guestEmail || (req.user ? req.user.email : ''),
      guestPhone: guestPhone || (req.user ? req.user.phone : ''),
      guestCnic: guestCnic || '',
      specialRequests,
      status: 'Pending Confirmation',
    };

    // Link to user account if logged in
    if (req.user) {
      bookingData.user = req.user._id;
    }

    // If file was uploaded (Cloudinary)
    if (req.file) {
      bookingData.paymentProofUrl = req.file.path;
      bookingData.paymentProofPublicId = req.file.filename;
    }

    const booking = await Booking.create(bookingData);
    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking submitted! We will verify your payment and confirm shortly.',
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/bookings/my — requires login
router.get('/bookings/my', protect, async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('room', 'name type price images')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/bookings/:id/cancel
router.put('/bookings/:id/cancel', protect, async (req, res, next) => {
  try {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.status !== 'Pending Confirmation') {
      return res.status(400).json({ success: false, message: 'Only pending bookings can be cancelled' });
    }

    booking.status = 'Cancelled';
    await booking.save();
    res.json({ success: true, data: booking, message: 'Booking cancelled' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
