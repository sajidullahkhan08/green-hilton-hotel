const AppError = require('./AppError');

const parseJsonArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    throw AppError.badRequest('Image removal list is malformed');
  }
};

const parseIdList = (value) =>
  parseJsonArray(value)
    .filter((item) => typeof item === 'string' && item.trim())
    .slice(0, 20);

const parseAmenities = (value) => {
  if (value === undefined) return undefined;
  if (Array.isArray(value)) return value.map(String).map((s) => s.trim()).filter(Boolean).slice(0, 30);

  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 30);
};

const parseBoolean = (value) => value === true || value === 'true' || value === '1';

const requireParamId = (id) => {
  if (!String(id).match(/^[a-f\d]{24}$/i)) throw AppError.notFound('Resource not found');
  return id;
};

module.exports = { parseIdList, parseAmenities, parseBoolean, requireParamId };
