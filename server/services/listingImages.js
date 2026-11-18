const AppError = require('../utils/AppError');
const { uploadImages, destroyAssets, toImageRecord } = require('../utils/cloudinaryUpload');
const { env } = require('../config/env');

const MAX_IMAGES = 8;

const assertImageBudget = (existingCount, newCount) => {
  if (existingCount + newCount > MAX_IMAGES) {
    throw AppError.badRequest(`Keep at most ${MAX_IMAGES} photos per listing`);
  }
};

const uploadListingImages = async (files = [], { folder, alt = '' }) => {
  if (!files.length) return [];
  if (files.length > env.uploads.maxImages) {
    throw AppError.badRequest(`Upload up to ${env.uploads.maxImages} photos at a time`);
  }

  const results = await uploadImages(files, {
    folder,
    transformation: [{ width: 1600, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
  });

  return results.map((result) => toImageRecord(result, { fallbackAlt: alt }));
};

/**
 * Apply a remove + append operation to a listing's image list.
 * Uploads first so a failed upload never leaves the record half-edited.
 */
const applyImageChanges = async ({ currentImages = [], removeIds = [], files = [], folder, alt = '' }) => {
  const kept = currentImages.filter((image) => !removeIds.includes(image.publicId));
  assertImageBudget(kept.length, files.length);

  const added = await uploadListingImages(files, { folder, alt });

  return {
    images: [...kept, ...added],
    added,
    removed: currentImages.filter((image) => removeIds.includes(image.publicId)),
  };
};

const cleanupUploaded = async (images = []) => {
  await destroyAssets(images.map((image) => image.publicId));
};

module.exports = {
  MAX_IMAGES,
  assertImageBudget,
  uploadListingImages,
  applyImageChanges,
  cleanupUploaded,
};
