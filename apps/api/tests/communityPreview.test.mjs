import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import handler, { renderCommunity } from '../src/services/communityPage.mjs';

test('archive HTML links to the canonical leaderboard and exposes closed months without indexing filters', () => {
  const shell = '<head></head><div id="root"></div>';
  const archive = data => renderCommunity(shell,'rank',{players:[],...data},true,'archive');
  const seasons = ['2026-10','2026-09','<bad>'];
  const html = archive({seasons,season:'2026-09',players:[{slug:'alpha',rank:5,score:120,providers:[]}]});
  assert.match(html,/rel="canonical" href="https:\/\/www.tryhardnames.com\/leaderboards"/);
  assert.match(html,/noindex, nofollow/);
  assert.match(html,/Season archive · September 2026/);
  assert.match(html,/Closed season <select name="season">/);
  assert.match(html,/value="2026-09" selected>September 2026/);
  assert.match(html,/#5 .*120 XP/);
  assert.doesNotMatch(html,/<bad>|No players found/);
  assert.match(archive({seasons,season:'2026-09'}),/No public players in this season/);
  assert.match(archive({seasons,season:'2026-06'}),/June 2026 is not available in the archive/);
  assert.match(archive({seasons:[],season:null}),/No seasons have closed yet/);
  const filtered = renderCommunity(shell,'rank',{players:[],seasons,season:'2026-09'},true,'archive',
    {page:3,platform:'steam',query:'"><script>'});
  assert.match(filtered,/No players found/);
  assert.match(filtered,/name="platform" value="steam"/);
  assert.doesNotMatch(filtered,/name="page"|<script>/);
});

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

test('public JSON-LD, metadata and markup never include private progress or injected HTML', () => {
  const shell='<head><title>Old</title><meta name="robots" content="index"></head><div id="root"></div>';
  const visitor={slug:'alpha',indexable:true,alias:'<A & B>',bio:'</script><img src=x>',progress:{title:'PRIVATE_DATA'}};
  const html=renderCommunity(shell,'profile',visitor);
  assert.match(html,/rel="canonical" href="https:\/\/www.tryhardnames.com\/id\/alpha"/);
  assert.match(html,/<h1>&lt;A &amp; B&gt;<\/h1>/);
  assert.match(html,/name="twitter:card" content="summary_large_image"/);
  assert.match(html,/"@type":"ProfilePage"/);
  assert.match(html,/"@type":"Person"/);
  assert.doesNotMatch(html,/PRIVATE_DATA|<img src=x>|<title>Old/);
  const hidden=renderCommunity(shell,'profile',{...visitor,indexable:false});
  assert.match(hidden,/noindex/);
  assert.doesNotMatch(hidden,/PRIVATE_DATA|&amp; B|application\/ld\+json|alpha/);
  assert.match(renderCommunity(shell,'rank',{players:[]},true),/noindex/);
});

test('canonical redirects, methods and sitemap boundaries fail closed', async t => {
  const original={ ...process.env };
  t.after(()=>{ process.env=original; });
  process.env.VITE_SUPABASE_URL='https://test.invalid';
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY='sb_publishable_fixture';
  let fail=false;
  const fetchMock=t.mock.method(globalThis,'fetch', async ()=>fail ? Response.error() : Response.json({total:1001,players:['alpha']}));
  async function send(query,method='GET'){
    const res={code:200,headers:{},setHeader(k,v){this.headers[k]=v;},end(content){this.content=content;},
      status(code){this.code=code;return this;},redirect(code,url){this.code=code;this.url=url;}};
    await handler({query,method},res);
    assert.match(res.headers['Cache-Control'],/no-store/);
    return res;
  }
  const redirect=await send({view:'profile',slug:'Alpha'});
  assert.equal(redirect.code,301);
  assert.equal(redirect.url,'/id/alpha');
  assert.equal((await send({view:'profile',slug:['alpha']})).code,404);
  assert.equal((await send({view:'sitemap'},'POST')).code,405);
  assert.equal((await send({view:'sitemap',part:'0'})).code,404);
  assert.equal(fetchMock.mock.calls.length,0);
  assert.match((await send({view:'sitemap'})).content,/sitemapindex/);
  assert.match((await send({view:'sitemap',part:'2'})).content,/\/id\/alpha/);
  assert.equal((await send({view:'sitemap',part:'3'})).code,404);
  fail=true;
  const offline=await send({view:'sitemap'});
  assert.equal(offline.code,503);
  assert.equal(offline.headers['Retry-After'],'120');
});
