import test from 'node:test';
import assert from 'node:assert/strict';
import { readFilters, compareRanks, publicAvatar, playerPortrait, scoreLabel, distinctions, archiveInfo, discoveryMode,
  filteredListing, personalRank, updateFilters } from '../../src/pages/discovery.js';

test('selects exactly one valid archive month without changing the UI board or other modes', () => {
  const params = new URLSearchParams('board=archive&season=2026-01');
  const filters = readFilters(false,params);
  assert.equal(filters.mode,'archive');
  assert.equal(filters.season,'2026-01');
  assert.equal(discoveryMode(filters),'archive:2026-01');
  assert.equal(discoveryMode(readFilters(true,params)),'recent');
  assert.equal(filteredListing(params),true);
  assert.equal(filteredListing(new URLSearchParams('season=')),true);
  assert.equal(filteredListing(new URLSearchParams()),false);
  params.append('season','2025-12');
  assert.equal(discoveryMode(readFilters(false,params)),'archive');
  for (const season of ['2026-00','2026-13','0000-01','0123-02','2026-1','2026-12-01','2026-12\n',' 2026-12','2026-02:profile']) {
    params.set('season',season);
    assert.equal(discoveryMode(readFilters(false,params)),'archive');
    assert.equal(readFilters(false,params).season,undefined);
  }
  params.set('season','2026-12');
  params.set('board','monthly');
  assert.equal(readFilters(false,params).season,undefined);
  assert.equal(discoveryMode(readFilters(false,params)),'monthly');
});

test('changing a season resets pagination and changing board drops the season', () => {
  const current = new URLSearchParams('board=archive&page=4&season=2026-09&q=alpha&platform=steam');
  const next = updateFilters(current,'season','2026-08');
  assert.equal(current.get('page'),'4');
  assert.equal(next.has('page'),false);
  assert.equal(discoveryMode(readFilters(false,next)),'archive:2026-08');
  assert.equal(updateFilters(next,'page',2).get('season'),'2026-08');
  const rank = updateFilters(next,'board','');
  assert.equal(rank.has('season'),false);
  assert.equal(rank.get('platform'),'steam');
  assert.equal(rank.get('q'),'alpha');
});

test('archive distinguishes pending closure, unavailable months and empty public standings', () => {
  const seasons = ['2026-10','2026-09','2026-09','2026-00',null];
  assert.equal(archiveInfo({season:null,seasons:[]}).empty,'No seasons have closed yet.');
  assert.equal(archiveInfo({season:'2026-08',seasons}).empty,'August 2026 is not available in the archive.');
  const data = archiveInfo({season:'2026-09',seasons});
  assert.equal(data.empty,'No public players in this season.');
  assert.deepEqual(data.options.map(o=>o.label),['October 2026','September 2026']);
});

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
test('only an explicit public Moonlit flag supplies the local portrait and automatic Obsidian frame', () => {
  for (const moonlit of [undefined, null, false, 1, 'true']) {
    const portrait = playerPortrait({ moonlit, themeId:'theme.obsidian-pulse', avatarFrameId:'auto' });
    assert.equal(portrait.src, null);
    assert.equal(portrait.frame.src, null);
  }
  for (const avatarFrameId of [undefined, 'auto']) {
    const portrait = playerPortrait({ moonlit:true, avatarUrl:null, avatarFrameId });
    assert.equal(portrait.src, '/art/moonlit-portrait.webp');
    assert.equal(portrait.frame.id, 'obsidian');
  }
});
test('approved avatar URLs and explicit or earned frames take priority over theme defaults', () => {
  const player = { moonlit:true, avatarUrl:'https://a.ppy.sh/14', avatarFrameId:'minimal' };
  assert.equal(playerPortrait(player).src, player.avatarUrl);
  assert.equal(playerPortrait(player).frame.src, null);
  assert.equal(playerPortrait({ ...player, avatarFrameId:'astral' }).frame.id, 'astral');
  assert.equal(playerPortrait({ ...player, cosmetic:{ frame:'frame_aurora' } }).frame.src, '/passport/rewards/frame_aurora.webp');
  assert.equal(playerPortrait({ ...player, avatarUrl:'https://untrusted.example/avatar' }).src, '/art/moonlit-portrait.webp');
});
test('a personal comparison requires a session, a public slug and a positive integer position', () => {
  const me = { slug:'alpha', rank:7 };
  assert.deepEqual(personalRank(me, 'viewer'), me);
  assert.equal(personalRank(me, null), null);
  for (const bad of [null, {}, { ...me, slug:'../alpha' }, ...[null, '1', -1, 0, 1.5, Infinity].map(rank => ({ ...me, rank }))]) {
    assert.equal(personalRank(bad, 'viewer'), null);
  }
});
test('tied positions stay tied and gaps reflect actual rank', () => {
  const first = { slug: 'alpha', rank: 1 };
  assert.equal(compareRanks(first, { slug: 'bravo', rank: 1 }), 'Tied at #1');
  assert.equal(compareRanks({ slug: 'charlie', rank: 3 }, first), '@alpha leads by 2 places');
});
