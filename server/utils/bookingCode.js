const crypto = require('crypto');

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const generateBookingCode = (year = new Date().getUTCFullYear()) => {
  const bytes = crypto.randomBytes(6);
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `GHH-${year}-${suffix}`;
};

module.exports = { generateBookingCode, CODE_ALPHABET };
