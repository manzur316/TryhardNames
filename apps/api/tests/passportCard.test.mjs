import test from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import handler from '../src/services/communityPage.mjs';
import { passportCard } from '../src/services/passportCard.mjs';

const sample = { indexable: true, slug: 'orbit-frost', alias: 'OrbitFrost', platforms: 3 };

test('the renderer requires an indexable projection and a canonical public handle', async () => {
  for (const indexable of [false, undefined, 'true', 1]) {
    await assert.rejects(passportCard({ ...sample, indexable }), /Public preview unavailable/);
  }
  for (const slug of [null, '../not-a-slug', 'Orbit', 'x'.repeat(33), 'trailing-', 'x']) {
    await assert.rejects(passportCard({ ...sample, slug }), /Public preview unavailable/);
  }
});

test('only the shared artwork is reusable and every request projects its own public identity', async t => {
  t.mock.method(globalThis, 'fetch', () => { throw new Error('No network for artwork'); });
  const png = await passportCard(sample);
  const { format, width, height, hasAlpha } = await sharp(png).metadata();
  assert.deepEqual([format, width, height, hasAlpha], ['png', 1200, 630, false]);
  assert.ok(png.length < 1024 * 1024);
  const [extended, other, changed] = await Promise.all([
    passportCard({ ...sample, avatarUrl: 'https://example.invalid/image', bio: 'hidden', listed: false,
      progress: { xp: 1500, rank: 'diamond', badges: ['founder'] } }),
    passportCard({ ...sample, slug: 'other' }),
    passportCard({ ...sample, alias: '<Orbit & "Frost">' }),
  ]);
  assert.ok(png.equals(extended));
  assert.ok(!png.equals(other));
  assert.ok(!png.equals(changed));
  assert.equal(globalThis.fetch.mock.callCount(), 0);
});

test('missing glyphs fall back to a complete handle and supported accents normalize', async () => {
  const fallback = await passportCard({ ...sample, alias: sample.slug });
  for (const alias of [undefined, '   ', 'Orbit✨', '星空', 'A'.repeat(65)]) {
    assert.ok(fallback.equals(await passportCard({ ...sample, alias })));
  }
  const accented = await passportCard({ ...sample, alias: 'Réalité' });
  assert.ok(!fallback.equals(accented));
  assert.ok(accented.equals(await passportCard({ ...sample, alias: 'Re\u0301alite\u0301' })));
});

test('a 64-character alias occupies three visible rows above the handle at 300px', async () => {
  const png = await passportCard({ ...sample, slug: 'w'.repeat(32), alias: 'W'.repeat(64) });
  const thumb = await sharp(png).resize(300).raw().toBuffer({ resolveWithObject: true });
  const { data, info } = thumb;
  for (const [top, bottom] of [[36, 53], [53, 69], [69, 86], [90, 106]]) {
    let pixels = 0;
    for (let y = top; y < bottom; y++) {
      for (let x = 20; x < 186; x++) {
        const i = (y * info.width + x) * info.channels;
        if (data[i] > 150 && data[i + 1] > 150 && data[i + 2] > 150) pixels++;
      }
    }
    assert.ok(pixels > 30, 'Missing visible type in preview row starting at ' + top);
  }
});

test('a missing or invalid platform count cannot add a verification shield', async () => {
  const unverified = await passportCard({ ...sample, platforms: 0 });
  for (const platforms of [undefined, -1, 1.5, '4', Infinity]) {
    assert.ok(unverified.equals(await passportCard({ ...sample, platforms })));
  }
  const single = await passportCard({ ...sample, platforms: 1 });
  const all = await passportCard({ ...sample, platforms: 4 });
  assert.ok(!single.equals(unverified) && !all.equals(single));
});

test('a different slug or a withdrawn profile cannot reuse a previously returned image', async t => {
  const before = { ...process.env };
  t.after(() => { process.env = before; });
  process.env.VITE_SUPABASE_URL = 'https://test.invalid';
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture';
  let projection = sample;
  const rpc = t.mock.method(globalThis, 'fetch', async () => Response.json(projection));
  for (const [result, method, expected] of [
    [sample, 'GET', 200], [{ ...sample, slug: 'another' }, 'GET', 404],
    [{ ...sample, indexable: false }, 'HEAD', 404], [null, 'GET', 404],
  ]) {
    projection = result;
    const res = { code: 200, headers: {}, setHeader(k, v) { this.headers[k] = v; },
      status(code) { this.code = code; return this; }, end(bytes) { this.bytes = bytes; } };
    await handler({ method, query: { view: 'card', slug: sample.slug } }, res);
    assert.equal(res.code, expected);
    assert.equal(res.headers['Cache-Control'], 'private, no-store');
    assert.equal(res.headers['X-Robots-Tag'], 'noindex');
    if (expected === 404) assert.equal(res.bytes, undefined);
    else assert.equal(res.headers['Content-Type'], 'image/png');
  }
  assert.equal(rpc.mock.callCount(), 4);
});
