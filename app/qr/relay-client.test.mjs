import assert from 'node:assert/strict';
import test from 'node:test';
import { ALPHABET, makeKey, normalizeRelay, phoneURL, pollURL, pollOnce } from './relay-client.js';

test('makes unique keys from the relay alphabet', () => {
  const keys = Array.from({ length: 1000 }, () => makeKey());
  assert.equal(new Set(keys).size, 1000);
  for (const key of keys) {
    assert.equal(key.length, 10);
    assert.match(key, new RegExp(`^[${ALPHABET}]+$`));
  }
});

test('normalizes relay addresses', () => {
  assert.equal(normalizeRelay('https://qr.example.com'), 'https://qr.example.com');
  assert.equal(normalizeRelay('http://192.168.1.5:8080/'), 'http://192.168.1.5:8080');
  for (const value of ['', 'ftp://x', 'https://', 'https://a b.example.com', 'javascript:alert(1)']) assert.equal(normalizeRelay(value), null);
});

test('builds phone and polling URLs', () => {
  assert.equal(phoneURL('https://qr.example.com', 'AB2DE4GH7J'), 'https://qr.example.com/k/AB2DE4GH7J');
  assert.equal(pollURL('https://qr.example.com', 'AB2DE4GH7J'), 'https://qr.example.com/poll/AB2DE4GH7J');
});

test('polls expected and failed responses', async () => {
  const request = async () => ({ ok: true, status: 200, json: async () => ({ text: 'hello' }) });
  assert.deepEqual(await pollOnce(request, 'https://qr.example.com', 'AB2DE4GH7J'), { text: 'hello', error: null });
  assert.deepEqual(await pollOnce(async () => ({ ok: true, json: async () => ({ text: null }) }), '', ''), { text: null, error: null });
  assert.deepEqual(await pollOnce(async () => ({ ok: true, json: async () => ({}) }), '', ''), { text: null, error: 'unexpected response' });
  assert.deepEqual(await pollOnce(async () => ({ ok: false, status: 404 }), '', ''), { text: null, error: 'HTTP 404' });
  assert.deepEqual(await pollOnce(async () => { throw new Error('offline'); }, '', ''), { text: null, error: 'offline' });
});
