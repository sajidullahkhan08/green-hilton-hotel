const express = require('express');
const Gallery = require('../../models/Gallery');
const HeroSlide = require('../../models/HeroSlide');
const MenuItem = require('../../models/MenuItem');
const StaticContent = require('../../models/StaticContent');
const asyncHandler = require('../../utils/asyncHandler');
const AppError = require('../../utils/AppError');
const validate = require('../../middleware/validate');
const { authorize } = require('../../middleware/rbacMiddleware');
const { imageUpload } = require('../../middleware/uploadMiddleware');
const adminValidators = require('../../validators/adminValidators');
const { sanitizeContent } = require('../../utils/sanitizeContent');
const { uploadImages, destroyAsset, toImageRecord } = require('../../utils/cloudinaryUpload');
const { parseBoolean, requireParamId } = require('../../utils/requestHelpers');

const router = express.Router();
const MANAGE = authorize('manager', 'owner');

const uploadOne = async (file, folder, alt = '') => {
  const [result] = await uploadImages([file], {
    folder,
    transformation: [{ width: 1600, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
  });
  return { result, record: toImageRecord(result, { fallbackAlt: alt }) };
};

// ── Gallery ─────────────────────────────────────────────────────────────
router.get('/gallery', MANAGE, asyncHandler(async (req, res) => {
  const images = await Gallery.find().sort({ order: 1, createdAt: -1 }).lean();
  res.json({ success: true, count: images.length, data: images });
}));

router.post('/gallery', MANAGE, imageUpload.single('image'), validate(adminValidators.galleryUpdate), asyncHandler(async (req, res) => {
  if (!req.file) throw AppError.badRequest('Choose a photo to upload');

  const { record } = await uploadOne(req.file, 'hotel-gallery', req.body.alt || req.body.caption);

  try {
    const image = await Gallery.create({
      imageUrl: record.url,
      publicId: record.publicId,
      caption: req.body.caption || '',
      alt: req.body.alt || req.body.caption || '',
      category: req.body.category || 'other',
      order: req.body.order || 0,
    });
    res.status(201).json({ success: true, data: image });
  } catch (error) {
    await destroyAsset(record.publicId);
    throw error;
  }
}));

router.put('/gallery/:id', MANAGE, validate(adminValidators.galleryUpdate), asyncHandler(async (req, res) => {
  const image = await Gallery.findById(requireParamId(req.params.id));
  if (!image) throw AppError.notFound('Photo not found');

  ['caption', 'alt', 'category', 'order'].forEach((field) => {
    if (req.body[field] !== undefined) image[field] = req.body[field];
  });

  await image.save();
  res.json({ success: true, data: image });
}));

router.delete('/gallery/:id', MANAGE, asyncHandler(async (req, res) => {
  const image = await Gallery.findById(requireParamId(req.params.id));
  if (!image) throw AppError.notFound('Photo not found');

  await destroyAsset(image.publicId);
  await image.deleteOne();
  res.json({ success: true, message: 'Photo removed' });
}));

// ── Hero slides ─────────────────────────────────────────────────────────
router.get('/hero-slides', MANAGE, asyncHandler(async (req, res) => {
  const slides = await HeroSlide.find().sort({ order: 1 }).lean();
  res.json({ success: true, count: slides.length, data: slides });
}));

router.post('/hero-slides', MANAGE, imageUpload.single('image'), validate(adminValidators.heroSlideUpdate), asyncHandler(async (req, res) => {
  if (!req.file) throw AppError.badRequest('Choose a photo for the slide');

  const { record } = await uploadOne(req.file, 'hero-slides', req.body.title || req.body.caption);
  const count = await HeroSlide.countDocuments();

  try {
    const slide = await HeroSlide.create({
      imageUrl: record.url,
      publicId: record.publicId,
      eyebrow: req.body.eyebrow || '',
      title: req.body.title || '',
      subtitle: req.body.subtitle || '',
      caption: req.body.caption || '',
      order: req.body.order ?? count,
      isActive: req.body.isActive === undefined ? true : parseBoolean(req.body.isActive),
    });
    res.status(201).json({ success: true, data: slide });
  } catch (error) {
    await destroyAsset(record.publicId);
    throw error;
  }
}));

router.put('/hero-slides/:id', MANAGE, validate(adminValidators.heroSlideUpdate), asyncHandler(async (req, res) => {
  const slide = await HeroSlide.findById(requireParamId(req.params.id));
  if (!slide) throw AppError.notFound('Slide not found');

  ['eyebrow', 'title', 'subtitle', 'caption', 'order'].forEach((field) => {
    if (req.body[field] !== undefined) slide[field] = req.body[field];
  });
  if (req.body.isActive !== undefined) slide.isActive = req.body.isActive;

  await slide.save();
  res.json({ success: true, data: slide });
}));

router.delete('/hero-slides/:id', MANAGE, asyncHandler(async (req, res) => {
  const slide = await HeroSlide.findById(requireParamId(req.params.id));
  if (!slide) throw AppError.notFound('Slide not found');

  await destroyAsset(slide.publicId);
  await slide.deleteOne();
  res.json({ success: true, message: 'Slide deleted' });
}));

// ── Menu ────────────────────────────────────────────────────────────────
router.get('/menu', asyncHandler(async (req, res) => {
  const items = await MenuItem.find().sort({ category: 1, order: 1, name: 1 }).lean();
  res.json({ success: true, count: items.length, data: items });
}));

router.post('/menu', MANAGE, imageUpload.single('image'), validate(adminValidators.createMenu), asyncHandler(async (req, res) => {
  const uploaded = req.file ? await uploadOne(req.file, 'menu', req.body.name) : null;

  try {
    const item = await MenuItem.create({
      name: req.body.name,
      description: req.body.description || '',
      price: req.body.price,
      category: req.body.category,
      isAvailable: req.body.isAvailable === undefined ? true : parseBoolean(req.body.isAvailable),
      isSignature: req.body.isSignature === undefined ? false : parseBoolean(req.body.isSignature),
      order: req.body.order || 0,
      ...(uploaded ? { imageUrl: uploaded.record.url, imagePublicId: uploaded.record.publicId } : {}),
    });
    res.status(201).json({ success: true, data: item });
  } catch (error) {
    if (uploaded) await destroyAsset(uploaded.record.publicId);
    throw error;
  }
}));

router.put('/menu/:id', MANAGE, imageUpload.single('image'), validate(adminValidators.updateMenu), asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(requireParamId(req.params.id));
  if (!item) throw AppError.notFound('Menu item not found');

  ['name', 'description', 'price', 'category', 'order'].forEach((field) => {
    if (req.body[field] !== undefined) item[field] = req.body[field];
  });
  if (req.body.isAvailable !== undefined) item.isAvailable = req.body.isAvailable;
  if (req.body.isSignature !== undefined) item.isSignature = req.body.isSignature;

  const previousPublicId = item.imagePublicId;
  const uploaded = req.file ? await uploadOne(req.file, 'menu', req.body.name || item.name) : null;
  if (uploaded) {
    item.imageUrl = uploaded.record.url;
    item.imagePublicId = uploaded.record.publicId;
  }

  try {
    await item.save();
  } catch (error) {
    if (uploaded) await destroyAsset(uploaded.record.publicId);
    throw error;
  }

  if (uploaded && previousPublicId) await destroyAsset(previousPublicId);
  res.json({ success: true, data: item });
}));

router.delete('/menu/:id', MANAGE, asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(requireParamId(req.params.id));
  if (!item) throw AppError.notFound('Menu item not found');

  if (item.imagePublicId) await destroyAsset(item.imagePublicId);
  await item.deleteOne();
  res.json({ success: true, message: 'Menu item deleted' });
}));

// ── Static content ──────────────────────────────────────────────────────
router.get('/content/:page', MANAGE, asyncHandler(async (req, res) => {
  const page = req.params.page;
  if (!['about', 'contact'].includes(page)) throw AppError.notFound('That content page does not exist');

  const content = await StaticContent.findOne({ page }).lean();
  res.json({ success: true, data: content });
}));

router.put('/content/:page', MANAGE, validate(adminValidators.updateContent), asyncHandler(async (req, res) => {
  const page = req.params.page;
  if (!['about', 'contact'].includes(page)) throw AppError.notFound('That content page does not exist');

  const content = await StaticContent.findOneAndUpdate(
    { page },
    { content: sanitizeContent(req.body.content), updatedBy: req.user._id },
    { new: true, upsert: true, runValidators: true }
  );

  res.json({ success: true, data: content });
}));

module.exports = router;
