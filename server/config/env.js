const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const toInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const splitList = (value) =>
  String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

const env = {
  nodeEnv,
  isProduction,
  isTest,
  port: toInt(process.env.PORT, 5000),
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET || (isProduction ? undefined : 'green-hilton-dev-secret'),
  jwtExpire: process.env.JWT_EXPIRE || '7d',
  cookieExpireDays: toInt(process.env.COOKIE_EXPIRE, 7),
  clientUrls: splitList(process.env.CLIENT_URL || 'http://localhost:5173'),
  adminStartUrl: process.env.ADMIN_START_URL || '/admin',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: toInt(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_EMAIL,
    password: process.env.SMTP_PASSWORD,
    fromEmail: process.env.FROM_EMAIL || process.env.SMTP_EMAIL,
    fromName: process.env.FROM_NAME || 'Green Hilton Hotel',
  },
  hotel: {
    name: 'Green Hilton Hotel',
    phone: process.env.HOTEL_PHONE || '03481093662',
    email: process.env.HOTEL_EMAIL || 'reservations@greenhilton.pk',
    address: process.env.HOTEL_ADDRESS || 'Shangla Top, at the entrance to Shangla, beside the main road, Khyber Pakhtunkhwa, Pakistan',
    coordinates: { latitude: 34.7685, longitude: 72.8381, elevation: '6,500 ft' },
  },
  uploads: {
    maxBytes: toInt(process.env.UPLOAD_MAX_BYTES, 5 * 1024 * 1024),
    maxImages: toInt(process.env.UPLOAD_MAX_IMAGES, 5),
  },
};

Object.defineProperty(env, 'cloudinaryEnabled', {
  get: () =>
    Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret),
});

Object.defineProperty(env, 'emailEnabled', {
  get: () => Boolean(env.smtp.host && env.smtp.user && env.smtp.password),
});

const assertValidEnv = () => {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGO_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  if (isProduction && env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production');
  }
};

module.exports = { env, assertValidEnv };
