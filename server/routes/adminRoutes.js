const express = require('express');
const router = express.Router();
const Room = require('../models/Room');
const Booking = require('../models/Booking');
const Inquiry = require('../models/Inquiry');
const Gallery = require('../models/Gallery');
const MenuItem = require('../models/MenuItem');
const StaticContent = require('../models/StaticContent');
const HeroSlide = require('../models/HeroSlide');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/rbacMiddleware');
const { galleryUpload, roomUpload, menuUpload, createUploader } = require('../middleware/uploadMiddleware');
const { notifyBookingConfirmed, notifyBookingRejected } = require('../utils/notifications');
const cloudinary = require('../config/cloudinary');

// Hero slides upload
const heroUpload = createUploader('hero-slides');

// All admin routes require authentication
router.use(protect);

// ==================== DASHBOARD (All Staff) ====================

router.get('/dashboard', authorize('owner', 'manager', 'receptionist'), async (req, res, next) => {
  try {
    const totalBookings = await Booking.countDocuments();
    const pendingBookings = await Booking.countDocuments({ status: 'Pending Confirmation' });
    const confirmedBookings = await Booking.countDocuments({ status: 'Confirmed' });
    const totalRooms = await Room.countDocuments({ type: 'room' });
    const newInquiries = await Inquiry.countDocuments({ status: 'new' });
    const totalGuests = await User.countDocuments({ role: 'guest' });

    // Revenue stats
    const completedBookings = await Booking.find({ status: { $in: ['Confirmed', 'Completed'] } });
    const totalRevenue = completedBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const totalDeposits = completedBookings.reduce((sum, b) => sum + (b.depositAmount || 0), 0);

    const recentBookings = await Booking.find()
      .populate('room', 'name type')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        totalBookings,
        pendingBookings,
        confirmedBookings,
        totalRooms,
        newInquiries,
        totalGuests,
        totalRevenue,
        totalDeposits,
        recentBookings,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ==================== BOOKINGS (Manager + Receptionist) ====================

// Get all bookings
router.get('/bookings', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const { status, sort } = req.query;
    const filter = {};
    if (status) filter.status = status;

    let query = Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('room', 'name type price');

    if (sort === 'oldest') query = query.sort({ createdAt: 1 });
    else query = query.sort({ createdAt: -1 });

    const bookings = await query;
    res.json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    next(error);
  }
});

// Confirm booking
router.put('/bookings/:id/confirm', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    if (booking.status !== 'Pending Confirmation') {
      return res.status(400).json({ success: false, message: 'Booking is not pending' });
    }

    booking.status = 'Confirmed';
    await booking.save();

    // Send notifications
    await notifyBookingConfirmed(booking);

    res.json({ success: true, data: booking, message: 'Booking confirmed and guest notified' });
  } catch (error) {
    next(error);
  }
});

// Reject booking
router.put('/bookings/:id/reject', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

    booking.status = 'Rejected';
    booking.rejectionReason = req.body.reason || 'Payment verification failed';
    await booking.save();

    await notifyBookingRejected(booking);

    res.json({ success: true, data: booking, message: 'Booking rejected and guest notified' });
  } catch (error) {
    next(error);
  }
});

// Complete booking
router.put('/bookings/:id/complete', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    booking.status = 'Completed';
    await booking.save();
    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
});

// ==================== ROOMS CRUD (Manager + Receptionist) ====================

router.get('/rooms', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const rooms = await Room.find({ type: 'room' }).sort({ createdAt: -1 });
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    next(error);
  }
});

router.post('/rooms', authorize('manager', 'receptionist'), roomUpload.array('images', 5), async (req, res, next) => {
  try {
    const roomData = { ...req.body, type: 'room' };
    if (req.body.amenities && typeof req.body.amenities === 'string') {
      roomData.amenities = req.body.amenities.split(',').map(a => a.trim()).filter(Boolean);
    }
    if (req.files && req.files.length > 0) {
      roomData.images = req.files.map(f => ({ url: f.path, publicId: f.filename }));
    }
    const room = await Room.create(roomData);
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});

router.put('/rooms/:id', authorize('manager', 'receptionist'), roomUpload.array('images', 5), async (req, res, next) => {
  try {
    const existing = await Room.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Room not found' });

    const updateData = { ...req.body };
    if (req.body.amenities && typeof req.body.amenities === 'string') {
      updateData.amenities = req.body.amenities.split(',').map(a => a.trim()).filter(Boolean);
    }

    // Handle removal of specific images
    let existingImages = existing.images || [];
    const removePublicIds = req.body.removeImages ? JSON.parse(req.body.removeImages) : [];
    if (removePublicIds.length > 0) {
      for (const pid of removePublicIds) {
        if (pid) {
          try { await cloudinary.uploader.destroy(pid); } catch (e) {}
        }
      }
      existingImages = existingImages.filter(img => !removePublicIds.includes(img.publicId));
    }

    // Append newly uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => ({ url: f.path, publicId: f.filename }));
      updateData.images = [...existingImages, ...newImages];
    } else {
      updateData.images = existingImages;
    }

    const room = await Room.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    res.json({ success: true, data: room });
  } catch (error) {
    next(error);
  }
});


router.delete('/rooms/:id', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ success: false, message: 'Room not found' });

    // Delete images from Cloudinary
    if (room.images && room.images.length > 0) {
      for (const img of room.images) {
        if (img.publicId) {
          try { await cloudinary.uploader.destroy(img.publicId); } catch (e) { console.log('Cloudinary delete error:', e); }
        }
      }
    }

    await Room.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Room deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== HALL CONFIG (Manager + Receptionist) ====================

router.get('/hall', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    let hall = await Room.findOne({ type: 'hall' });
    if (!hall) {
      hall = await Room.create({
        name: 'Green Hilton Wedding Hall',
        type: 'hall',
        description: 'A beautiful wedding hall with stunning mountain views.',
        capacity: 500,
        price: 50000,
        amenities: ['Sound System', 'Stage', 'Lighting', 'Catering Area', 'Parking'],
      });
    }
    res.json({ success: true, data: hall });
  } catch (error) {
    next(error);
  }
});

router.put('/hall', authorize('manager', 'receptionist'), roomUpload.array('images', 5), async (req, res, next) => {
  try {
    let hall = await Room.findOne({ type: 'hall' });
    const updateData = { type: 'hall' };

    if (req.body.name)        updateData.name        = req.body.name;
    if (req.body.description) updateData.description = req.body.description;
    if (req.body.price)       updateData.price       = Number(req.body.price);
    if (req.body.capacity)    updateData.capacity    = Number(req.body.capacity);
    if (req.body.amenities && typeof req.body.amenities === 'string') {
      updateData.amenities = req.body.amenities.split(',').map(a => a.trim()).filter(Boolean);
    }

    // Handle image removals
    let existingImages = hall ? (hall.images || []) : [];
    const removePublicIds = req.body.removeImages
      ? JSON.parse(req.body.removeImages)
      : [];

    if (removePublicIds.length > 0) {
      for (const pid of removePublicIds) {
        if (pid) {
          try { await cloudinary.uploader.destroy(pid); } catch (e) {}
        }
      }
      existingImages = existingImages.filter(img => !removePublicIds.includes(img.publicId));
    }

    // Append new uploads
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => ({ url: f.path, publicId: f.filename }));
      updateData.images = [...existingImages, ...newImages];
    } else {
      updateData.images = existingImages;
    }

    if (hall) {
      hall = await Room.findByIdAndUpdate(hall._id, updateData, { new: true, runValidators: true });
    } else {
      hall = await Room.create(updateData);
    }
    res.json({ success: true, data: hall });
  } catch (error) {
    next(error);
  }
});


// ==================== GALLERY (Manager Only) ====================

router.get('/gallery', authorize('manager'), async (req, res, next) => {
  try {
    const images = await Gallery.find().sort({ createdAt: -1 });
    res.json({ success: true, count: images.length, data: images });
  } catch (error) {
    next(error);
  }
});

router.post('/gallery', authorize('manager'), galleryUpload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload an image' });

    const image = await Gallery.create({
      imageUrl: req.file.path,
      publicId: req.file.filename,
      caption: req.body.caption || '',
      category: req.body.category || 'other',
    });
    res.status(201).json({ success: true, data: image });
  } catch (error) {
    next(error);
  }
});

router.delete('/gallery/:id', authorize('manager'), async (req, res, next) => {
  try {
    const image = await Gallery.findById(req.params.id);
    if (!image) return res.status(404).json({ success: false, message: 'Image not found' });

    if (image.publicId) {
      try { await cloudinary.uploader.destroy(image.publicId); } catch (e) { console.log('Cloudinary delete error:', e); }
    }

    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Image deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== HERO SLIDES (Manager Only) ====================

router.get('/hero-slides', authorize('manager'), async (req, res, next) => {
  try {
    const slides = await HeroSlide.find().sort({ order: 1 });
    res.json({ success: true, count: slides.length, data: slides });
  } catch (error) {
    next(error);
  }
});

router.post('/hero-slides', authorize('manager'), heroUpload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Please upload an image' });

    const count = await HeroSlide.countDocuments();
    const slide = await HeroSlide.create({
      imageUrl: req.file.path,
      publicId: req.file.filename,
      caption: req.body.caption || '',
      order: req.body.order || count,
      isActive: req.body.isActive !== 'false',
    });
    res.status(201).json({ success: true, data: slide });
  } catch (error) {
    next(error);
  }
});

router.put('/hero-slides/:id', authorize('manager'), async (req, res, next) => {
  try {
    const { caption, order, isActive } = req.body;
    const updateData = {};
    if (caption !== undefined) updateData.caption = caption;
    if (order !== undefined) updateData.order = Number(order);
    if (isActive !== undefined) updateData.isActive = isActive === true || isActive === 'true';

    const slide = await HeroSlide.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!slide) return res.status(404).json({ success: false, message: 'Slide not found' });
    res.json({ success: true, data: slide });
  } catch (error) {
    next(error);
  }
});

router.delete('/hero-slides/:id', authorize('manager'), async (req, res, next) => {
  try {
    const slide = await HeroSlide.findById(req.params.id);
    if (!slide) return res.status(404).json({ success: false, message: 'Slide not found' });

    if (slide.publicId) {
      try { await cloudinary.uploader.destroy(slide.publicId); } catch (e) { console.log('Cloudinary delete error:', e); }
    }

    await HeroSlide.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Slide deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== INQUIRIES (Manager + Receptionist) ====================

router.get('/inquiries', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const inquiries = await Inquiry.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: inquiries.length, data: inquiries });
  } catch (error) {
    next(error);
  }
});

router.put('/inquiries/:id', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const { status, staffNotes, staffResponse } = req.body;
    const updateData = {};
    if (status !== undefined) updateData.status = status;
    if (staffNotes !== undefined) updateData.staffNotes = staffNotes;
    if (staffResponse !== undefined) {
      updateData.staffResponse = staffResponse;
      if (staffResponse.trim()) {
        updateData.respondedAt = new Date();
        updateData.respondedBy = req.user._id;
      }
    }
    const inquiry = await Inquiry.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('respondedBy', 'name role');
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });
    res.json({ success: true, data: inquiry });
  } catch (error) {
    next(error);
  }
});

// ==================== MENU (Manager + Receptionist) ====================

router.get('/menu', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const items = await MenuItem.find().sort({ category: 1, name: 1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    next(error);
  }
});

router.post('/menu', authorize('manager', 'receptionist'), menuUpload.single('image'), async (req, res, next) => {
  try {
    const itemData = { ...req.body };
    if (req.file) {
      itemData.imageUrl = req.file.path;
      itemData.imagePublicId = req.file.filename;
    }
    const item = await MenuItem.create(itemData);
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.put('/menu/:id', authorize('manager', 'receptionist'), menuUpload.single('image'), async (req, res, next) => {
  try {
    const updateData = { ...req.body };
    if (req.file) {
      updateData.imageUrl = req.file.path;
      updateData.imagePublicId = req.file.filename;
    }
    const item = await MenuItem.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
});

router.delete('/menu/:id', authorize('manager', 'receptionist'), async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
    if (item.imagePublicId) {
      try { await cloudinary.uploader.destroy(item.imagePublicId); } catch (e) {}
    }
    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== STATIC CONTENT (Manager Only) ====================

router.get('/content/:page', authorize('manager'), async (req, res, next) => {
  try {
    const content = await StaticContent.findOne({ page: req.params.page });
    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
});

router.put('/content/:page', authorize('manager'), async (req, res, next) => {
  try {
    const content = await StaticContent.findOneAndUpdate(
      { page: req.params.page },
      { content: req.body.content, updatedBy: req.user._id, updatedAt: Date.now() },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
});

// ==================== USERS (Manager Only) ====================

router.get('/users', authorize('manager'), async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
});

router.post('/users', authorize('manager'), async (req, res, next) => {
  try {
    const { name, email, phone, password, role } = req.body;
    const user = await User.create({ name, email, phone, password, role });
    res.status(201).json({ success: true, data: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role } });
  } catch (error) {
    next(error);
  }
});

router.put('/users/:id', authorize('manager'), async (req, res, next) => {
  try {
    const { name, email, phone, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, role },
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

router.delete('/users/:id', authorize('manager'), async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    next(error);
  }
});

// ==================== STAFF SELF-PROFILE (All Staff) ====================

// GET own profile
router.get('/profile', async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// Update own profile (name, email, phone)
router.put('/profile', async (req, res, next) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, email, phone },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user, message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

// Change own password
router.put('/profile/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new password' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save(); // triggers bcrypt pre-save hook
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
