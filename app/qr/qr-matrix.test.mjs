import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { qrMatrix } from './qr-matrix.js';

function digest(value) {
  const { count, isDark } = qrMatrix(value);
  const rows = Array.from({ length: count }, (_, row) =>
    Array.from({ length: count }, (_, col) => isDark(row, col) ? '1' : '0').join('')
  ).join('\n');
  return { count, dark: rows.split('').filter((cell) => cell === '1').length, sha: createHash('sha256').update(rows).digest('hex'), isDark };
}

test('encodes the short relay URL deterministically', () => {
  const value = 'https://qr.example.com/k/AB2DE4GH7J';
  const first = digest(value);
  const second = digest(value);
  assert.equal(first.count, 29);
  assert.equal(first.dark, 410);
  assert.equal(first.sha, '0993456c0b8c9a26dd7d6a8a6d8827a355cb37841c12f222ea2ba8c68f815f1a');
  assert.equal(first.sha, second.sha);
  assert.equal(first.isDark(0, 0), true);
  assert.equal(first.isDark(0, 6), true);
  assert.equal(first.isDark(6, 0), true);
  assert.equal(first.isDark(1, 1), false);
});

test('encodes the long relay URL', () => {
  const value = 'https://a-very-long-relay-hostname.example.co.uk/k/Q7TN4RM9ZP?a=1&b=2&c=some%20padding%20to%20push%20the%20version%20up%20significantly%20x';
  const result = digest(value);
  assert.equal(result.count, 49);
  assert.equal(result.dark, 1240);
  assert.equal(result.sha, 'f29b1c59aee43c386358d46bb100adae1d140c7fb981a455f93314286a1fa391');
});
