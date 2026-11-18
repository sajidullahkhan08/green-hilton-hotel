const test = require('node:test');
const assert = require('node:assert/strict');
const { generateBookingCode } = require('../utils/bookingCode');

test('booking codes follow the GHH-YYYY-XXXXXX format', () => {
  for (let i = 0; i < 50; i += 1) {
    const code = generateBookingCode(2026);
    assert.match(code, /^GHH-2026-[A-HJ-NP-Z2-9]{6}$/);
  }
});

test('booking codes avoid ambiguous characters', () => {
  for (let i = 0; i < 200; i += 1) {
    const suffix = generateBookingCode().split('-')[2];
    assert.doesNotMatch(suffix, /[O0I1]/);
  }
});

test('booking codes are effectively unique', () => {
  const codes = new Set(Array.from({ length: 2000 }, () => generateBookingCode()));
  assert.equal(codes.size, 2000);
});
