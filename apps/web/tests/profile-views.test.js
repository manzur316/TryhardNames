import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyViewToken, validCount } from '../src/community/profileViews.js';

function browser() {
  const values = new Map();
  return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
}

test('repeat visits reuse a token for only one profile, browser and UTC day', () => {
  const storage = browser();
  const before = new Date('2026-12-29T23:59:59Z');
  const after = new Date('2026-12-30T00:00:00Z');
  const token = dailyViewToken('first', storage, before);
  assert.notEqual(token, dailyViewToken('second', storage, before));
  assert.notEqual(token, dailyViewToken('first', browser(), before));
  assert.equal(token, dailyViewToken('first', storage, before));
  assert.notEqual(token, dailyViewToken('first', storage, after));
  assert.doesNotMatch(storage.getItem('tn-profile-visits'), /second/);
});

test('a genuine zero is distinct from unavailable counts', () => {
  for (const n of [0, 1, 3542]) assert.ok(validCount(n));
  for (const n of [null, undefined, '0', NaN, -1, Infinity, 2.5]) assert.equal(validCount(n), false);
});
