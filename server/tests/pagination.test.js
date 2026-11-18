const test = require('node:test');
const assert = require('node:assert/strict');
const { getPagination, buildPaginated } = require('../utils/pagination');

test('getPagination defaults to page 1 and the requested default limit', () => {
  assert.deepEqual(getPagination({}), { page: 1, limit: 20, skip: 0 });
  assert.deepEqual(getPagination({ page: '3', limit: '5' }), { page: 3, limit: 5, skip: 10 });
});

test('getPagination caps the limit and ignores junk values', () => {
  assert.equal(getPagination({ limit: '9999' }).limit, 100);
  assert.equal(getPagination({ page: '-2', limit: 'abc' }).page, 1);
});

test('buildPaginated reports pages and navigation flags', () => {
  const result = buildPaginated(['a', 'b'], 41, { page: 2, limit: 20 });
  assert.equal(result.pagination.total, 41);
  assert.equal(result.pagination.pages, 3);
  assert.equal(result.pagination.hasNext, true);
  assert.equal(result.pagination.hasPrev, true);
});
