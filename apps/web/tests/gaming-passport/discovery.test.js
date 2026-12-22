import test from 'node:test';
import assert from 'node:assert/strict';
import { readFilters, compareRanks, publicAvatar, scoreLabel, distinctions } from '../../src/pages/discovery.js';

test('ranking subsets require an explicit provider and scope', () => {
  const mode = search => readFilters(false, new URLSearchParams(search)).mode;
  assert.equal(mode('scope=platform'), 'rank');
  assert.equal(mode('scope=platform&platform=fake'), 'rank');
  assert.equal(mode('scope=platform&platform=steam'), 'platform_rank');
  assert.equal(mode('platform=steam'), 'rank');
  assert.equal(mode('tab=featured'), 'rank');
});

test('board selector limits modes while preserving platform filters', () => {
  for(const mode of ['xp','weekly','monthly','season','trending','rising','popular','following','archive']) {
    const params = new URLSearchParams({board:mode,platform:'steam',scope:'platform'});
    const filters = readFilters(false,params);
    assert.equal(filters.mode,mode);
    assert.equal(filters.platform,'steam');
    assert.equal(readFilters(true,params).mode,'recent');
  }
  assert.equal(readFilters(false,new URLSearchParams('board=__proto__')).mode,'rank');
  assert.equal(readFilters(false,new URLSearchParams('board=profile')).mode,'rank');
});

test('board scores label XP and followers without inventing scores', () => {
  const player = { providers:['steam'], score:1200 };
  assert.deepEqual(scoreLabel('platform_rank',player),{score:'1',unit:'platform'});
  assert.deepEqual(scoreLabel('monthly',player),{score:'1,200',unit:'XP'});
  assert.deepEqual(scoreLabel('popular',{score:1}),{score:'1',unit:'follower'});
  assert.deepEqual(scoreLabel('archive',{score:null}),{score:'—',unit:'XP'});
  assert.deepEqual(scoreLabel('season',{score:0}),{score:'0',unit:'XP'});
});

test('rank art, distinctions and cosmetics use explicit allowlists', () => {
  assert.deepEqual(distinctions({passportRank:'../a', badges:['fake'],cosmetic:{frame:'other'}}),
    {rank:null,badges:[],frame:false,background:false});
  assert.deepEqual(distinctions({passportRank:'diamond', badges:['founder','collector','collector','hidden'],
    cosmetic:{frame:'frame_aurora',background:'background_eclipse'}}),
    {rank:'diamond',badges:['founder','collector'],frame:true,background:true});
});
test('listing URL preserves featured mode and safely bounds searches', () => {
  const params = new URLSearchParams({ tab: 'featured', q: 'a'.repeat(100), page: '3', platform: 'osu' });
  assert.deepEqual(readFilters(true, params), { mode: 'featured', query: 'a'.repeat(64), page: 2, platform: 'osu', game:false, term:'a'.repeat(64) });
  params.set('search', 'games');
  assert.equal(readFilters(true, params).term, 'game:' + 'a'.repeat(100));
  assert.equal(readFilters(true,new URLSearchParams('page=-2')).page, 0);
});
test('avatars reject arbitrary hosts, credentials, insecure schemes, and non-image site paths', () => {
  for (const value of ['http://a.ppy.sh/1','https://a.ppy.sh.example.com/1','https://user@a.ppy.sh/2',
    'https://www.tryhardnames.com/api/example.png','https://rbxcdn.com:8000/a','https://untrusted.example/avatar.png', null]) {
    assert.equal(publicAvatar(value), null);
  }
  assert.equal(publicAvatar('https://a.ppy.sh/14'), 'https://a.ppy.sh/14');
  assert.equal(publicAvatar('https://www.tryhardnames.com/passport/moonlit-avatar.webp'), '/passport/moonlit-avatar.webp');
});
test('tied positions stay tied and gaps reflect actual rank', () => {
  const first = { slug: 'alpha', rank: 1 };
  assert.equal(compareRanks(first, { slug: 'bravo', rank: 1 }), 'Tied at #1');
  assert.equal(compareRanks({ slug: 'charlie', rank: 3 }, first), '@alpha leads by 2 places');
});
