import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import handler, { renderCommunity } from '../../../api/community.mjs';

test('social image is gated on every request, including a previously shared URL', async t => {
  const original = { ...process.env };
  t.after(() => { process.env = original; });
  process.env.VITE_SUPABASE_URL = 'https://test.invalid';
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_fixture';
  let profile = { slug: 'alpha', alias: 'Gamer', platforms: 2, indexable: true };
  let status = 200;
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    assert.deepEqual(JSON.parse(init.body), { mode: 'profile', term: 'alpha', page_no: 0 });
    return Response.json(profile, { status });
  });
  const request = async () => {
    const res = { headers: {}, setHeader(k,v) { this.headers[k]=v; },
      status(v) { this.code=v; return this; }, end(bytes) { this.bytes=bytes; },
      redirect(v,url) { this.code=v; this.url=url; } };
    await handler({ query: { view:'card', slug:'alpha' } }, res);
    assert.match(res.headers['Cache-Control'], /no-store/);
    return res;
  };
  const shell = '<head></head><div id="root"></div>';
  assert.match(renderCommunity(shell,'profile',profile), /property="og:image" content="https:\/\/www.tryhardnames.com\/passport-preview\/alpha.png"/);
  const res = await request();
  assert.equal(res.headers['Content-Type'],'image/png');
  const { width, height } = await sharp(res.bytes).metadata();
  assert.deepEqual([width,height],[1200,630]);
  profile = { indexable: false };
  assert.doesNotMatch(renderCommunity(shell,'profile',profile), /passport-preview|Gamer|alpha/);
  assert.equal((await request()).code,404);
  profile = null;
  assert.equal((await request()).code,404);
  status = 429;
  assert.equal((await request()).code,429);
  status = 503;
  assert.match((await request()).url,/og-image.png$/);
});
