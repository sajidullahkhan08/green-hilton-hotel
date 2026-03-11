const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// Create upload middleware for different folders
const createUploader = (folder) => {
  const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: `green-hilton-hotel/${folder}`,
      allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      transformation: [{ width: 1200, height: 800, crop: 'limit' }],
    },
  });

  return multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  });
};

// Memory storage for when Cloudinary is not configured
const memoryStorage = multer.memoryStorage();
const memoryUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const galleryUpload = createUploader('hotel-gallery');
const paymentUpload = createUploader('payment-proofs');
const roomUpload = createUploader('rooms');
const menuUpload = createUploader('menu');

module.exports = {
  galleryUpload,
  paymentUpload,
  roomUpload,
  menuUpload,
  memoryUpload,
  createUploader,
};
