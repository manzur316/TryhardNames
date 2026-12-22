// Run from the repository root after the web build. All RPC responses are in memory.
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'parse5';
import handler from '../api/index.mjs';
import { communityEnabled } from '../apps/web/src/config/communityRelease.js';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const dist = config.outputDirectory;
const origin = 'https://www.tryhardnames.com';
if (!communityEnabled) {
  const robots = await readFile(join(dist,'robots.txt'), 'utf8');
  assert.doesNotMatch(robots,/passport-sitemap/);
  assert.equal(config.rewrites.find(rule => rule.source.startsWith('/id/:slug')).destination,'/_app.html');
  assert.equal(config.rewrites.find(rule => rule.source==='/leaderboards').destination,'/_app.html');
  assert.ok(!config.rewrites.some(rule => rule.destination.includes('?view=') || rule.source==='/players'));
  assert.equal(Object.keys(config.functions).length,1);
  const home = await readFile(join(dist,'index.html'),'utf8');
  const guide = await readFile(join(dist,'gaming-passport.html'),'utf8');
  assert.doesNotMatch(home + guide,/href="\/(?:players|leaderboards)"|Most copied from these picks/);
  assert.match(home,/Featured Tryhard Names/);
  assert.match(guide,/How Gaming Passport works/);
  console.log('PASS · existing profile route, no pending community endpoints or listings');
  process.exit(0);
}
const include = config.functions['api/index.mjs'].includeFiles;
assert.ok(include.includes(dist + '/_app.html'));
assert.ok(include.includes('rajdhani-latin-700-normal.woff'));
assert.ok(include.includes('apps/web/src/community/horizon.webp'));
await access('apps/web/src/community/horizon.webp');
await access(join(dist, '_app.html'));
assert.match(await readFile(join(dist, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/www\.tryhardnames\.com\/passport-sitemap\.xml/i);

// Follow only this function's rewrite patterns, including the slug constraints.
const routes = config.rewrites.filter(rule => rule.destination.startsWith('/api/index.mjs?view='));
function queryFor(path) {
  const { pathname, searchParams } = new URL(path, origin);
  for (const {source, destination} of routes) {
    const pattern = source.replaceAll('.', '\\.').replace(':slug(', '(?<slug>');
    const match = new RegExp('^' + pattern + '$').exec(pathname);
    if (match) {
      const target = new URL(destination.replace(':slug', match.groups?.slug), origin);
      return {...Object.fromEntries(searchParams), ...Object.fromEntries(target.searchParams)};
    }
  }
  assert.fail('Missing community rewrite for ' + pathname);
}

function nodes(node, tag) {
  return [...(node.tagName === tag ? [node] : []), ...(node.childNodes || []).flatMap(n => nodes(n, tag))];
}
const attr = (node, key) => node.attrs.find(a => a.name === key)?.value;
const text = node => node.childNodes.map(n => n.value ?? text(n)).join('');
function html(res) {
  assert.equal(res.headers['content-type'], 'text/html; charset=utf-8');
  const doc = parse(res.body);
  const meta = key => nodes(doc,'meta').filter(n => (attr(n,'name') || attr(n,'property')) === key).map(n => attr(n,'content'));
  const canonical = nodes(doc,'link').filter(n => attr(n,'rel') === 'canonical').map(n => attr(n,'href'));
  const schemas = nodes(doc,'script').filter(n => attr(n,'type') === 'application/ld+json').map(n => JSON.parse(text(n)));
  assert.equal(nodes(doc,'title').length,1);
  assert.equal(meta('description').length,1);
  assert.equal(meta('robots').length,1);
  return { doc, meta, canonical, schemas };
}
const profile = { slug:'mock-hero', alias:'A <b> " & $& </script>', bio:'</p><img src=x> $&', indexable:true, platforms:2, progress:{private:'NOT_FOR_HTML'} };
const url = '/id/mock-hero';
const oldFetch = globalThis.fetch;
const oldEnv = process.env;
process.env = { ...oldEnv, VITE_SUPABASE_URL:'https://local.invalid', VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_mock' };
let calls = 0;

async function request(path, data, status = 200, { upstream = 200, method = 'GET', rpc = true, filters = {} } = {}) {
  const query = queryFor(path);
  let received;
  globalThis.fetch = async (url, options) => {
    received = {url:String(url), options};
    return Response.json(data, {status:upstream});
  };
  const res = {
    code:200, headers:{},
    setHeader(k,v) { this.headers[k.toLowerCase()] = v; },
    status(code) { this.code = code; return this; },
    redirect(code, target) { this.code = code; this.target = target; },
    end(body) { this.body = body; },
  };
  await handler({query, method},res);
  assert.equal(res.code,status,method + ' ' + path);
  assert.match(res.headers['cache-control'], /private, no-store/);
  if (rpc) {
    assert.equal(received?.url,'https://local.invalid/rest/v1/rpc/discover_players');
    assert.equal(received.options.method,'POST');
    assert.equal(received.options.headers.apikey,'sb_publishable_mock');
    assert.deepEqual(JSON.parse(received.options.body), {
      mode:query.view === 'card' ? 'profile' : query.view, term:query.slug || '', page_no:Number(query.part || 1)-1, ...filters,
    });
  } else assert.equal(received,undefined);
  calls++;
  return res;
}

try {
  const res = await request(url + '?ref=passport',profile);
  const {doc,meta,canonical,schemas} = html(res);
  const title = profile.alias + ' | TryhardNames Gaming Passport';
  assert.equal(text(nodes(doc,'title')[0]),title);
  assert.deepEqual(meta('description'),[profile.alias + ' (@mock-hero) · ' + profile.bio]);
  assert.deepEqual(meta('robots'),['index, follow']);
  assert.deepEqual(canonical,[origin+url]);
  assert.deepEqual(meta('og:type'),['profile']);
  const image = '/passport-preview/mock-hero.png';
  for (const prefix of ['og:', 'twitter:']) {
    assert.deepEqual(meta(prefix+'title'),[title]);
    assert.deepEqual(meta(prefix+'url'),canonical);
    assert.deepEqual(meta(prefix+'description'),meta('description'));
    assert.deepEqual(meta(prefix+'image'),[origin+image]);
  }
  assert.deepEqual(nodes(doc,'h1').map(text),[profile.alias]);
  assert.deepEqual(nodes(doc,'p').map(text),['@mock-hero',profile.bio]);
  assert.equal(nodes(doc,'img').length,0);
  assert.doesNotMatch(res.body,/NOT_FOR_HTML/);
  assert.deepEqual(schemas.map(s=>s['@type']),['ProfilePage']);
  assert.deepEqual(schemas[0].mainEntity,{'@type':'Person',name:profile.alias,alternateName:'@mock-hero'});
  assert.equal(schemas[0].url,origin+url);
  for (const [tag,key] of [['script','src'],['link','href']]) {
    const assets = nodes(doc,tag).map(n=>attr(n,key)).filter(path=>path?.startsWith('/assets/'));
    assert.ok(assets.length);
    for (const path of assets) await access(join(dist,path));
  }

  const png = await request(image,profile);
  assert.equal(png.headers['content-type'],'image/png');
  assert.equal(png.headers['x-robots-tag'],'noindex');
  assert.deepEqual([png.body.readUInt32BE(16),png.body.readUInt32BE(20)],[1200,630]);
  await request(image,{...profile,indexable:false},404);
  await request(image,{...profile,indexable:'false'},404);
  assert.equal((await request(image,null,302,{upstream:503})).target,origin+'/og-image.png');

  const listing = {players:[{...profile,providers:['osu','steam']},{slug:'bad/slug'},null,{}]};
  assert.equal((await request('/players',{},503)).headers['retry-after'],'120');
  for (const path of ['/players','/leaderboards']) {
    const list = html(await request(path,listing));
    assert.deepEqual(list.canonical,[origin+path]);
    assert.deepEqual(nodes(list.doc,'a').map(a=>[attr(a,'href'),text(a)]),[[url,profile.alias]]);
    assert.deepEqual(list.meta('robots'),['index, follow']);
    const filtered = html(await request(path+'?q=mock',listing,200,{ filters: { term: 'mock' } }));
    assert.deepEqual(filtered.canonical,list.canonical);
    assert.deepEqual(filtered.meta('robots'),['noindex, nofollow']);
  }

  const noMatches = await request('/players?q=%40Nobody&platform=steam&page=2',{players:[]},200,
    { filters:{ term:'Nobody', platform:'steam',page_no:1 } });
  assert.match(noMatches.body,/No players found/);
  assert.doesNotMatch(noMatches.body,/mock-hero/);
  const xp = await request('/leaderboards?board=xp',{players:[{...profile,providers:['osu'],score:320,rank:1}]},200,
    { filters:{mode:'xp'} });
  assert.match(xp.body,/320 XP/);
  assert.doesNotMatch(xp.body,/1 platform/);
  await request('/players?tab=featured&search=games&q=Space',{players:[]},200,
    { filters:{mode:'featured',term:'game:Space'} });
  await request('/leaderboards?scope=platform&platform=osu',{players:[]},200,
    { filters:{mode:'platform_rank',platform:'osu'} });
  const archive = await request('/leaderboards?board=archive&season=2026-12&platform=osu&q=mock&page=2',
    {players:[{...profile,providers:['osu'],score:30,rank:25}],season:'2026-12',seasons:['2027-01','2026-12']},200,
    {filters:{mode:'archive:2026-12',term:'mock',platform:'osu',page_no:1}});
  const closed = html(archive);
  assert.deepEqual(closed.canonical,[origin+'/leaderboards']);
  assert.deepEqual(closed.meta('robots'),['noindex, nofollow']);
  assert.match(text(nodes(closed.doc,'h1')[0]),/December 2026/);
  assert.match(text(nodes(closed.doc,'li')[0]),/#25 .*30 XP/);
  assert.deepEqual(nodes(closed.doc,'option').map(opt=>attr(opt,'value')),['2027-01','2026-12']);
  assert.equal(nodes(closed.doc,'option')[1].attrs.some(a=>a.name==='selected'),true);
  assert.doesNotMatch(archive.body,/NOT_FOR_HTML|name="page"/);
  const missing = await request('/leaderboards?board=archive&season=9999-12',
    {players:[],season:'9999-12',seasons:[]},200,{filters:{mode:'archive:9999-12'}});
  assert.match(missing.body,/December 9999 is not available in the archive/);
  const site = '/passport-sitemap.xml';
  const page = {total:1001,players:['mock-hero','bad/slug',null]};
  const index = await request(site,page);
  assert.equal(index.headers['content-type'],'application/xml; charset=utf-8');
  assert.match(index.body,/<sitemapindex /);
  const locs = r => [...r.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  assert.deepEqual(locs(index),[origin+site+'?part=1',origin+site+'?part=2']);
  const first = [origin+'/leaderboards',origin+'/players',origin+url];
  assert.deepEqual(locs(await request(site+'?part=1',page)),first);
  assert.deepEqual(locs(await request(site+'?part=2',{total:1001,players:['next']})),[origin+'/id/next']);
  assert.deepEqual(locs(await request(site,{...page,total:1000})),first);
  await request(site+'?part=3',page,404);
  await request(site+'?part=0',page,404,{rpc:false});
  await request(site,null,503,{upstream:503});
  await request(site,{players:[]},503);
  assert.equal((await request('/id/Mock-Hero',null,301,{rpc:false})).target,url);
  assert.equal((await request(url,null,405,{method:'POST',rpc:false})).headers.allow,'GET, HEAD');
  assert.equal((await request(url,null,429,{upstream:429})).headers['retry-after'],'60');
  for (const [data,status,upstream] of [[{...profile,indexable:false},200,200],[{...profile,indexable:'false'},200,200],[null,404,200],[{...profile,slug:'other'},404,200],[null,503,503]]) {
    const hidden = await request(url,data,status,{upstream});
    const page = html(hidden);
    assert.equal(hidden.headers['x-robots-tag'],'noindex');
    assert.deepEqual(page.meta('robots'),['noindex, nofollow']);
    assert.deepEqual(page.canonical,[]);
    assert.deepEqual(page.schemas,[]);
    assert.doesNotMatch(hidden.body,/mock-hero|NOT_FOR_HTML|passport-preview/);
    if (status===503) assert.equal(hidden.headers['retry-after'],'120');
  }
  for (const [path,data] of [[url,profile],[site,page],[image,profile]]) {
    assert.equal((await request(path,data,200,{method:'HEAD'})).body,undefined);
  }
  console.log('PASS · community build · ' + calls + ' offline requests');
} finally {
  globalThis.fetch = oldFetch;
  process.env = oldEnv;
}
