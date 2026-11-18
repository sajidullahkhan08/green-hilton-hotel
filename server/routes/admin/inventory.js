const express = require('express');
const Room = require('../../models/Room');
const Booking = require('../../models/Booking');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const { authorize } = require('../../middleware/rbacMiddleware');
const { imageUpload } = require('../../middleware/uploadMiddleware');
const adminValidators = require('../../validators/adminValidators');
const { uploadListingImages, applyImageChanges, cleanupUploaded } = require('../../services/listingImages');
const { destroyAssets } = require('../../utils/cloudinaryUpload');
const { parseIdList, parseAmenities, parseBoolean, requireParamId } = require('../../utils/requestHelpers');
const { ACTIVE_STATUSES } = require('../../utils/availability');

const router = express.Router();
const MANAGE = authorize('manager', 'owner');

const listingFieldsFrom = (body) => {
  const fields = {};
  if (body.name !== undefined) fields.name = body.name;
  if (body.description !== undefined) fields.description = body.description;
  if (body.price !== undefined) fields.price = Number(body.price);
  if (body.capacity !== undefined) fields.capacity = Number(body.capacity);
  if (body.roomNumber !== undefined) fields.roomNumber = body.roomNumber;
  if (body.amenities !== undefined) fields.amenities = parseAmenities(body.amenities);
  if (body.isAvailable !== undefined) fields.isAvailable = parseBoolean(body.isAvailable);
  return fields;
};

// ── Rooms ───────────────────────────────────────────────────────────────
router.get('/rooms', asyncHandler(async (req, res) => {
  const rooms = await Room.find({ type: 'room' }).sort({ createdAt: -1 }).lean();
  res.json({ success: true, count: rooms.length, data: rooms });
}));

router.post('/rooms', MANAGE, imageUpload.array('images', 5), validate(adminValidators.createListing), asyncHandler(async (req, res) => {
  const images = await uploadListingImages(req.files || [], { folder: 'rooms', alt: req.body.name });

  try {
    const room = await Room.create({
      ...listingFieldsFrom({ ...req.body, isAvailable: req.body.isAvailable ?? true }),
      type: 'room',
      images,
    });
    res.status(201).json({ success: true, data: room });
  } catch (error) {
    await cleanupUploaded(images);
    throw error;
  }
}));

router.put('/rooms/:id', MANAGE, imageUpload.array('images', 5), validate(adminValidators.updateListing), asyncHandler(async (req, res) => {
  const room = await Room.findById(requireParamId(req.params.id));
  if (!room) throw AppError.notFound('Room not found');

  const changes = await applyImageChanges({
    currentImages: room.images,
    removeIds: parseIdList(req.body.removeImages),
    files: req.files || [],
    folder: 'rooms',
    alt: req.body.name || room.name,
  });

  Object.assign(room, listingFieldsFrom(req.body), { images: changes.images });

  try {
    await room.save();
  } catch (error) {
    await cleanupUploaded(changes.added);
    throw error;
  }

  await destroyAssets(changes.removed.map((image) => image.publicId));
  res.json({ success: true, data: room });
}));

router.delete('/rooms/:id', MANAGE, asyncHandler(async (req, res) => {
  const room = await Room.findById(requireParamId(req.params.id));
  if (!room) throw AppError.notFound('Room not found');

  const upcoming = await Booking.exists({
    room: room._id,
    status: { $in: ACTIVE_STATUSES },
    checkOut: { $gte: new Date() },
  });
  if (upcoming) {
    throw AppError.conflict('This room has upcoming or pending bookings. Resolve them before deleting it.');
  }

  await destroyAssets(room.images.map((image) => image.publicId));
  await room.deleteOne();

  res.json({ success: true, message: 'Room deleted' });
}));

// ── Wedding hall ────────────────────────────────────────────────────────
router.get('/hall', asyncHandler(async (req, res) => {
  const hall = await Room.findOne({ type: 'hall' }).lean();

  res.json({
    success: true,
    data: hall || {
      name: 'Green Hilton Wedding Hall',
      description: '',
      capacity: 500,
      price: 0,
      amenities: [],
      images: [],
      isAvailable: true,
      type: 'hall',
    },
  });
}));

router.put('/hall', MANAGE, imageUpload.array('images', 5), validate(adminValidators.updateListing), asyncHandler(async (req, res) => {
  let hall = await Room.findOne({ type: 'hall' });
  const base = hall || new Room({ type: 'hall', name: 'Green Hilton Wedding Hall', description: '', price: 0, capacity: 500 });

  const changes = await applyImageChanges({
    currentImages: base.images,
    removeIds: parseIdList(req.body.removeImages),
    files: req.files || [],
    folder: 'hall',
    alt: req.body.name || base.name,
  });

  Object.assign(base, listingFieldsFrom(req.body), { images: changes.images });

  try {
    await base.save();
  } catch (error) {
    await cleanupUploaded(changes.added);
    throw error;
  }

  await destroyAssets(changes.removed.map((image) => image.publicId));
  hall = base;

  res.json({ success: true, data: hall });
}));

module.exports = router;
