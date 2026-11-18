const test = require('node:test');
const assert = require('node:assert/strict');
const { sanitizeContent } = require('../utils/sanitizeContent');
const escapeHtml = require('../utils/escapeHtml');

test('sanitizeContent removes mongo operators and dotted keys', () => {
  const cleaned = sanitizeContent({
    title: 'About',
    $where: 'malicious()',
    nested: { 'a.b': 1, keep: true },
  });

  assert.deepEqual(cleaned, { title: 'About', nested: { keep: true } });
});

test('sanitizeContent drops functions and unsupported values', () => {
  const cleaned = sanitizeContent({
    fn: () => {},
    date: new Date(),
    list: [1, 'two', null, { deep: true }],
  });

  assert.deepEqual(cleaned, { fn: null, date: null, list: [1, 'two', null, { deep: true }] });
});

test('sanitizeContent caps long strings and arrays', () => {
  const long = 'x'.repeat(6000);
  const cleaned = sanitizeContent({ body: long, list: Array.from({ length: 100 }, (_, i) => i) });

  assert.equal(cleaned.body.length, 5000);
  assert.equal(cleaned.list.length, 60);
});

test('sanitizeContent rejects non-object content', () => {
  assert.throws(() => sanitizeContent('string'), /JSON object/);
  assert.throws(() => sanitizeContent([1, 2]), /JSON object/);
});

test('sanitizeContent rejects documents beyond the size limit', () => {
  const big = { list: Array.from({ length: 60 }, () => 'y'.repeat(5000)) };
  assert.throws(() => sanitizeContent(big), /too large/);
});

test('escapeHtml neutralises every dangerous character', () => {
  assert.equal(
    escapeHtml(`<script>alert("x") & 'y'</script>`),
    '&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;'
  );
  assert.equal(escapeHtml(null), '');
});
