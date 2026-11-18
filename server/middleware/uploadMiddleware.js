const multer = require('multer');
const AppError = require('../utils/AppError');
const { env } = require('../config/env');

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

const imageFilter = (req, file, cb) => {
  if (!ALLOWED_MIME.has(file.mimetype)) {
    return cb(AppError.badRequest('Only JPG, PNG, WebP or AVIF images are accepted'));
  }
  cb(null, true);
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.uploads.maxBytes, files: env.uploads.maxImages },
  fileFilter: imageFilter,
});

module.exports = {
  imageUpload: upload,
  galleryUpload: upload,
  roomUpload: upload,
  menuUpload: upload,
  heroUpload: upload,
  paymentUpload: upload,
};
