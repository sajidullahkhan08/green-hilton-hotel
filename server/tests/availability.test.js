const test = require('node:test');
const assert = require('node:assert/strict');
const {
  assertDatesBookable,
  assertListingBookable,
  overlapFilter,
  rangesOverlap,
  hasOverlap,
} = require('../utils/availability');

const NOW = new Date('2026-05-01T08:00:00Z');

test('assertDatesBookable rejects past check-in dates', () => {
  assert.throws(
    () => assertDatesBookable('2026-04-30', '2026-05-02', { now: NOW }),
    /Check-in cannot be in the past/
  );
});

test('assertDatesBookable rejects reversed ranges', () => {
  assert.throws(
    () => assertDatesBookable('2026-05-05', '2026-05-03', { now: NOW }),
    /Check-out must be after check-in/
  );
});

test('assertDatesBookable allows today as check-in', () => {
  const range = assertDatesBookable('2026-05-01', '2026-05-03', { now: NOW });
  assert.equal(range.checkIn.toISOString(), '2026-05-01T00:00:00.000Z');
  assert.equal(range.checkOut.toISOString(), '2026-05-03T00:00:00.000Z');
});

test('assertDatesBookable allows same-day hall events', () => {
  const range = assertDatesBookable('2026-06-15', '2026-06-15', { serviceType: 'hall', now: NOW });
  assert.equal(range.checkIn.toISOString(), '2026-06-15T00:00:00.000Z');
  assert.equal(range.checkOut.toISOString(), '2026-06-16T00:00:00.000Z');
});

test('assertDatesBookable rejects hall events in the past', () => {
  assert.throws(
    () => assertDatesBookable('2026-04-01', '2026-04-01', { serviceType: 'hall', now: NOW }),
    /cannot be in the past/
  );
});

test('assertListingBookable enforces capacity for rooms', () => {
  const room = { type: 'room', isAvailable: true, capacity: 2 };
  assert.doesNotThrow(() => assertListingBookable(room, { guests: 2, serviceType: 'room' }));
  assert.throws(() => assertListingBookable(room, { guests: 3, serviceType: 'room' }), /sleeps up to 2/);
});

test('assertListingBookable rejects unavailable listings and wrong service types', () => {
  assert.throws(
    () => assertListingBookable({ type: 'room', isAvailable: false, capacity: 2 }, { guests: 1, serviceType: 'room' }),
    /not accepting bookings/
  );
  assert.throws(
    () => assertListingBookable({ type: 'hall', isAvailable: true, capacity: 500 }, { guests: 1, serviceType: 'room' }),
    /cannot be booked/
  );
});

test('overlapFilter targets active bookings on the same room', () => {
  const filter = overlapFilter('abc', new Date('2026-05-01'), new Date('2026-05-03'));
  assert.deepEqual(filter.status, { $in: ['Pending Confirmation', 'Confirmed'] });
  assert.equal(filter.room, 'abc');
});

test('rangesOverlap detects touching and overlapping ranges', () => {
  const day = (value) => new Date(value);
  assert.equal(
    rangesOverlap({ start: day('2026-05-01'), end: day('2026-05-03') }, { start: day('2026-05-03'), end: day('2026-05-05') }),
    false
  );
  assert.equal(
    rangesOverlap({ start: day('2026-05-01'), end: day('2026-05-03') }, { start: day('2026-05-02'), end: day('2026-05-05') }),
    true
  );
});

test('hasOverlap checks a requested stay against existing bookings', () => {
  const existing = [{ checkIn: '2026-05-04', checkOut: '2026-05-06' }];
  assert.equal(hasOverlap(existing, '2026-05-01', '2026-05-04'), false);
  assert.equal(hasOverlap(existing, '2026-05-03', '2026-05-05'), true);
});
