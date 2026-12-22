import test from 'node:test';
import assert from 'node:assert/strict';
import { formats, profileCode, shareCards, shareTarget } from '../../src/community/shareCard.js';
import { achievement } from '../../src/community/achievements.js';
import { readSharingVisibility, watchSharingReturn } from '../../src/community/sharingVisibility.js';

test('one review per return even when visibility, focus and pageshow overlap', () => {
  const tab = new EventTarget(), page = new EventTarget();
  let reads = 0;
  const stop = watchSharingReturn(() => reads++, tab, page);
  const signal = name => tab.dispatchEvent(new Event(name));
  signal('pageshow');
  signal('focus');
  assert.equal(reads, 0);
  signal('blur');
  page.hidden = true;
  page.dispatchEvent(new Event('visibilitychange'));
  signal('focus');
  assert.equal(reads, 0);
  page.hidden = false;
  page.dispatchEvent(new Event('visibilitychange'));
  signal('focus');
  signal('pageshow');
  assert.equal(reads, 1);
  signal('blur');
  signal('focus');
  assert.equal(reads, 2);
  stop();
  signal('pagehide');
  signal('pageshow');
  assert.equal(reads, 2);
});

test('on return the owner and publication must still match before reading the exact public XP grant', async () => {
  const passport = { id:'current', ownerId:'owner', slug:'my-name', updatedAt:'latest' };
  const row = { id:'current', owner_id:'owner', slug:'my-name', updated_at:'latest',
    status:'published', publication_consent:true, suspended_at:null };
  const cached = { listed:true, shared:true, rank:'bronze', position:2, platforms:3 };
  let owner = row, listed = true, profile = { indexable:false, progress:{ shared:true, rank:'bronze' } };
  const projection = { slug:'my-name', alias:'Test', games:[] };
  let lookups = 0;
  const client = {
    from(name) { assert.equal(name, 'gaming_passports'); return this; },
    select() { return this; },
    eq(key,value) { assert.equal(row[key],value); return this; },
    maybeSingle() { return { data:owner }; },
    rpc(name,args) {
      if (name === 'get_public_gaming_passport_projection') {
        assert.deepEqual(args,{ public_slug:passport.slug });
        return { data:projection };
      }
      if (name === 'discovery_preferences') {
        assert.deepEqual(args, { p_id:passport.id });
        return { data:{ listed } };
      }
      assert.equal(name,'discover_players');
      assert.deepEqual(args,{ mode:'profile', term:passport.slug });
      lookups++;
      return { data:profile };
    },
  };
  const read = () => readSharingVisibility(client, passport, cached);
  const cards = async () => {
    const progress = await read();
    return shareCards({ ...passport, progress, position:progress.position, platforms:progress.platforms });
  };
  for (const mismatch of [{ owner_id:'other' },{ id:'other' },{ slug:'other' },{ updated_at:'changed' },
    { status:'draft' },{ publication_consent:false },{ suspended_at:'now' }]) {
    owner = { ...row, ...mismatch };
    await assert.rejects(read);
  }
  owner = row;
  listed = false;
  const linkOnly = await cards();
  assert.equal(linkOnly[0].id,'profile');
  assert.equal(linkOnly[0].rank,null);
  assert.ok(!linkOnly.some(card => card.id === 'position'));
  assert.equal(lookups,0);

  listed = true;
  assert.equal((await cards())[0].rank,'bronze');
  profile = { indexable:false };
  assert.equal((await cards())[0].rank,null);
  assert.equal((await read()).position,null);
  projection.games = ['osu','steam','roblox','osu'].map(provider => ({ provider }));
  assert.equal((await read()).position,2);
  profile = { indexable:true, slug:'my-name', platforms:3 };
  assert.equal((await cards())[0].rank,null);
  assert.equal((await read()).position,2);
  for (profile of [null, {}, { indexable:true, slug:'other' }, { indexable:false, slug:'other' }]) {
    await assert.rejects(read);
  }
});

test('only explicit known grants resolve to local art, never paths from player data',()=>{
  for(const id of ['season','season_2026-13','season_2026-02/../founder','toString',null,{},'../collector','Founder']){
    assert.equal(achievement(id),null);
  }
  assert.deepEqual(achievement('season_2026-12'),{label:'Season 2026-12',icon:'/passport/badges/season.small.webp',art:'/passport/badges/season.webp'});
  const cards=shareCards({slug:'aster',alias:'Founder',progress:{xp:8000,rank:'immortal',archive:[{id:'2026-12',rank:1,xp:500}]}});
  assert.ok(cards.every(card=>!card.id.startsWith('badge-')));
});

test('profile rank requires explicit public sharing or a deliberate choice for this image',()=>{
  const input={slug:'player-name',progress:{rank:'silver',level:4,xp:300,shared:false}};
  assert.equal(shareCards(input)[0].rank,null);
  assert.equal(shareCards({...input,includePrivateRank:'yes'})[0].rank,null);
  assert.equal(shareCards({...input,includePrivateRank:true})[0].rank,'silver');
  assert.equal(shareCards({...input,progress:{rank:'silver',shared:true}})[0].rank,'silver');
  assert.equal(shareCards({...input,progress:{rank:'silver',shared:'true'}})[0].rank,null);
  assert.equal(shareCards(input).find(c=>c.id==='level').rank,'silver');
});

test('only public handles yield QR matrices with a four-module clear border',async()=>{
  for(const slug of ['ab','player-name','a'.repeat(32)]){
    const {size,data}=await profileCode(slug);
    assert.equal(data.length,size);
    for (const [i,row] of data.entries()) {
      assert.equal(row.length,size);
      assert.ok(row.some(Boolean) || (i<4 || i>=size-4));
      for(const [j,on] of row.entries()) if(on) assert.ok(Math.min(i,j,size-i-1,size-j-1)>=4);
    }
  }
  for(const unsafe of ['','../x','a?test','https://example.org','a'.repeat(33),null]){
    await assert.rejects(profileCode(unsafe),/Missing public link/);
  }
});

test('invalid handles and incomplete owner data never produce invented ranks',()=>{
  for(const slug of [null,'','../other','a?ref=test','CAPS','hello/world']){
    assert.equal(shareTarget(slug),null);
    assert.deepEqual(shareCards({slug}),[]);
  }
  const profile={slug:'aster',platforms:0,position:2,progress:null};
  assert.equal(shareTarget(profile.slug),'https://www.tryhardnames.com/id/aster?ref=passport');
  assert.deepEqual(shareCards(profile).map(c=>c.id),['profile']);
  assert.deepEqual(shareCards({...profile,progress:{badges:['unknown'],rank:'../../',archive:[{id:'internal'}]}}),shareCards(profile));
});
test('only whitelisted awards, aggregate counts and closed season summaries are available',()=>{
  const cards=shareCards({
    slug:'aster',alias:'a'.repeat(80),platforms:4,position:12,
    progress:{badges:['collector','collector','secret'],rank:'diamond',level:5,xp:2000,
      history:[{key:'secret'}],season:{id:'2026-12'},archive:[{id:'2026-11',rank:2,xp:1000}]},
  });
  assert.deepEqual(cards.map(c=>c.id),['profile','position','badge-collector','level','season-2026-11']);
  assert.equal(cards[0].hero.length,64);
  assert.equal(cards[4].hero,'#2');
  assert.equal(cards[4].rank,null);
  assert.doesNotMatch(JSON.stringify(cards),/secret|2026-12/);
  assert.deepEqual(formats,{Wide:[1200,630],Post:[1080,1080],Story:[1080,1920]});
});
