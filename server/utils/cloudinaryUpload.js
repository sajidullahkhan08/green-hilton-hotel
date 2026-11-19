const cloudinary = require('../config/cloudinary');
const AppError = require('./AppError');
const { env } = require('../config/env');

const assertConfigured = () => {
  if (!env.cloudinaryEnabled) {
    throw new AppError('Image uploads are not configured on this server', 503);
  }
};

const uploadBuffer = (buffer, { folder, transformation, type = 'upload' }) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `green-hilton-hotel/${folder}`,
        resource_type: 'image',
        type,
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
        ...(transformation ? { transformation } : {}),
      },
      (error, result) => {
        if (error) return reject(AppError.badRequest(`Image upload failed: ${error.message}`));
        resolve(result);
      }
    );
    stream.end(buffer);
  });

const uploadImages = async (files, { folder, transformation, type = 'upload' }) => {
  assertConfigured();
  const list = Array.isArray(files) ? files : [];
  return Promise.all(list.map((file) => uploadBuffer(file.buffer, { folder, transformation, type })));
};

const destroyAsset = async (publicId, type = 'upload') => {
  if (!publicId || publicId.startsWith('local/') || !env.cloudinaryEnabled) return;
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true, type });
  } catch (error) {
    console.warn(`[cloudinary] could not delete ${publicId}: ${error.message}`);
  }
};

const destroyAssets = async (publicIds, type = 'upload') => {
  await Promise.all((publicIds || []).filter(Boolean).map((id) => destroyAsset(id, type)));
};

const privateDownloadUrl = (publicId, format = 'jpg') => {
  assertConfigured();
  return cloudinary.utils.private_download_url(publicId, format, { type: 'private', resource_type: 'image' });
};

const toImageRecord = (result, { fallbackAlt = '' } = {}) => ({
  url: result.secure_url,
  publicId: result.public_id,
  alt: fallbackAlt,
});

module.exports = {
  uploadImages,
  destroyAsset,
  destroyAssets,
  privateDownloadUrl,
  toImageRecord,
};
