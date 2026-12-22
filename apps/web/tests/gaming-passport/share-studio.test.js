import test from 'node:test';
import assert from 'node:assert/strict';
import { formats, shareCards, shareTarget } from '../../src/community/shareCard.js';
import { achievement } from '../../src/community/achievements.js';

test('only explicit known grants resolve to local art, never paths from player data',()=>{
  for(const id of ['season','season_2026-13','season_2026-02/../founder','toString',null,{},'../collector','Founder']){
    assert.equal(achievement(id),null);
  }
  assert.deepEqual(achievement('season_2026-12'),{label:'Season 2026-12',icon:'/passport/badges/season.small.webp',art:'/passport/badges/season.webp'});
  const cards=shareCards({slug:'aster',alias:'Founder',progress:{xp:8000,rank:'immortal',archive:[{id:'2026-12',rank:1,xp:500}]}});
  assert.ok(cards.every(card=>!card.id.startsWith('badge-')));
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
