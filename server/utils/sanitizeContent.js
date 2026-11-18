const MAX_DEPTH = 6;
const MAX_KEYS = 80;
const MAX_ARRAY = 60;
const MAX_STRING = 5000;
const MAX_TOTAL_BYTES = 100 * 1024;

const isPlainObject = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

const sanitize = (value, depth = 0) => {
  if (depth > MAX_DEPTH) return null;

  if (value === null) return null;

  if (typeof value === 'string') return value.slice(0, MAX_STRING);

  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  if (typeof value === 'boolean') return value;

  if (Array.isArray(value)) {
    return value.slice(0, MAX_ARRAY).map((item) => sanitize(item, depth + 1));
  }

  if (isPlainObject(value)) {
    const output = {};
    Object.entries(value)
      .slice(0, MAX_KEYS)
      .forEach(([key, item]) => {
        if (key.startsWith('$') || key.includes('.')) return;
        output[key] = sanitize(item, depth + 1);
      });
    return output;
  }

  return null;
};

const sanitizeContent = (content) => {
  if (!isPlainObject(content)) {
    throw new Error('Content must be a JSON object');
  }

  const cleaned = sanitize(content);
  if (Buffer.byteLength(JSON.stringify(cleaned), 'utf8') > MAX_TOTAL_BYTES) {
    throw new Error('Content is too large to save');
  }

  return cleaned;
};

module.exports = { sanitizeContent, MAX_TOTAL_BYTES };
