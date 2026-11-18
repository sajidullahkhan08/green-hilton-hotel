const test = require('node:test');
const assert = require('node:assert/strict');
const { countNights, buildQuote, toUtcDay, isSameDay, depositFor } = require('../utils/pricing');

test('countNights counts calendar nights for rooms', () => {
  assert.equal(countNights('2026-05-01', '2026-05-03'), 2);
  assert.equal(countNights('2026-05-01', '2026-05-02'), 1);
  assert.equal(countNights('2026-05-01', '2026-05-01'), 0);
  assert.equal(countNights('2026-05-03', '2026-05-01'), 0);
});

test('countNights treats hall bookings as a single event day', () => {
  assert.equal(countNights('2026-05-01', '2026-05-01', 'hall'), 1);
  assert.equal(countNights('2026-05-01', '2026-05-04', 'hall'), 1);
});

test('toUtcDay normalises timestamps to midnight UTC', () => {
  const date = toUtcDay('2026-05-01T18:45:00+05:00');
  assert.equal(date.toISOString(), '2026-05-01T00:00:00.000Z');
  assert.equal(toUtcDay('not-a-date'), null);
});

test('isSameDay compares calendar days, not timestamps', () => {
  assert.equal(isSameDay('2026-05-01T01:00:00Z', '2026-05-01T23:00:00Z'), true);
  assert.equal(isSameDay('2026-05-01', '2026-05-02'), false);
});

test('buildQuote prices rooms by night and takes a 25% deposit', () => {
  const quote = buildQuote({ serviceType: 'room', price: 10000, checkIn: '2026-05-01', checkOut: '2026-05-04' });
  assert.deepEqual(quote, {
    nights: 3,
    pricePerNight: 10000,
    totalPrice: 30000,
    depositAmount: 7500,
  });
});

test('buildQuote handles fractional prices and rounds the deposit up', () => {
  const quote = buildQuote({ serviceType: 'room', price: 999.5, checkIn: '2026-05-01', checkOut: '2026-05-02' });
  assert.equal(quote.nights, 1);
  assert.equal(quote.totalPrice, 1000);
  assert.equal(quote.depositAmount, 250);
});

test('buildQuote charges the hall once regardless of checkout date', () => {
  const quote = buildQuote({ serviceType: 'hall', price: 185000, checkIn: '2026-05-01', checkOut: '2026-05-05' });
  assert.equal(quote.nights, 1);
  assert.equal(quote.totalPrice, 185000);
  assert.equal(quote.depositAmount, 46250);
});

test('buildQuote rejects bookings with no nights', () => {
  assert.throws(() => buildQuote({ serviceType: 'room', price: 1000, checkIn: '2026-05-01', checkOut: '2026-05-01' }));
});

test('buildQuote rejects invalid prices', () => {
  assert.throws(() => buildQuote({ serviceType: 'room', price: -5, checkIn: '2026-05-01', checkOut: '2026-05-02' }));
  assert.throws(() => buildQuote({ serviceType: 'room', price: 'free', checkIn: '2026-05-01', checkOut: '2026-05-02' }));
});

test('depositFor always rounds up', () => {
  assert.equal(depositFor(1001), 251);
  assert.equal(depositFor(0), 0);
});
