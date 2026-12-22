import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sharp from 'sharp';

// Compile only this component in memory. Never use a project build, server or credentials.
function component(path) {
  const src = new URL('../../src/', import.meta.url);
  const { outputFiles } = buildSync({
    entryPoints:[fileURLToPath(new URL(path,src))], platform:'node', format:'cjs', bundle:true,
    packages:'external', write:false, loader:{'.css':'empty'}, alias:{'@':fileURLToPath(src)},
  });
  const componentModule = { exports:{} };
  new Function('module','require', outputFiles[0].text)(componentModule,createRequire(import.meta.url));
  return componentModule.exports.default;
}
const ProgressPanel = component('community/ProgressPanel.jsx');
const render = (data,owner=false) => renderToStaticMarkup(React.createElement(ProgressPanel, { data,owner,onAction:async () => {} }));

const rank = { rank:'diamond', xp:1550, minXp:1500, nextXp:2400, nextRank:'master', level:16, shared:true };
test('global position observations are private and need separate valid UTC dates for a comparison', () => {
  const current = { day:'2026-12-21',rank:2,platforms:3 };
  const before = { day:'2026-12-18',rank:6,platforms:1 };
  const data = { ...rank, listed:true, position:2, positionHistory:[current,before] };
  assert.match(render(data,true),/Up 4 places/);
  assert.doesNotMatch(render(data,false),/Global position|Up 4 places|Dec 18/);
  assert.doesNotMatch(render({...data,listed:false},true),/Global position/);
  for (const row of [null, current, {...before,rank:0}, {...before,day:'2026-11-31'}]) {
    assert.doesNotMatch(render({...data,positionHistory:[current,row]},true),/pp-change/);
  }
});
const missions = [
  { key:'check_in',period:'day',xp:10,done:false },
  { key:'weekly',period:'week',xp:20,done:false },
  { key:'season',period:'once',xp:40,done:false },
];

test('no panel or image path without usable data and a known rank', () => {
  for (const value of [null,undefined,{}, { ...rank,shared:false }, { ...rank,rank:'../private' },{ ...rank,xp:-1 }]) assert.equal(render(value),'');
});

test('rank bar starts at the current threshold, and the final rank has no next threshold', () => {
  const out = render(rank);
  assert.match(out,/value="50" max="900"/);
  assert.match(out,/850 XP to Master/);
  assert.match(out,/diamond\.webp/);
  assert.match(out,/rookie\.small\.webp/);
  assert.doesNotMatch(out,/Founder|Missions|Season archive|Rewards|XP history/);
  const max = render({ ...rank,rank:'immortal',nextRank:null,nextXp:null });
  assert.match(max,/Highest Passport rank/);
  assert.doesNotMatch(max,/<progress/);
});

test('omit owner controls and unrecognized event, badge or reward identifiers', () => {
  const data = { ...rank, missions, eligible:false, weekDays:2, seasonDays:6,
    rewards:[{ id:'title_scout', type:'title', label:'Scout', unlocked:false },{ id:'unknown_id',type:'frame',label:'unknown_id' }],
    badges:['founder','early_adopter','season_2026-12','unknown_id'],
    history:[{key:'unknown_id',at:'2026-12-02',xp:50},{key:'verify_steam',at:'2026-12-01',xp:10}],
    archive:[{id:'2026-11',xp:150,rank:24}],
  };
  const visitor = render(data);
  assert.doesNotMatch(visitor,/unknown_id|<button|Missions|Rewards|Scout/);
  assert.match(visitor,/Founder/);
  assert.match(visitor,/\/passport\/badges\/founder\.small\.webp/);
  assert.match(visitor,/\/passport\/badges\/season\.small\.webp/);
  assert.match(visitor,/Season 2026-12/);
  assert.match(visitor,/#24/);
  assert.match(visitor,/href="\/leaderboards\?board=archive&amp;season=2026-11"/);
  const privateMonth = { ...rank, archive:[{id:'2026-10', xp:40, rank:null}, {id:'0000-12', xp:1, rank:1}] };
  assert.match(render(privateMonth,true),/Season 2026-10/);
  assert.doesNotMatch(render(privateMonth,true),/board=archive|0000-12/);
  assert.doesNotMatch(render(privateMonth),/Season archive|2026-10/);
  assert.doesNotMatch(visitor,/Verify Steam/);
  const owner = render(data,true);
  assert.match(owner,/Verify Steam/);
  assert.doesNotMatch(owner,/unknown_id/);
  assert.match(owner,/Connect a verified game account/);
  assert.match(owner,/2 \/ 3/);
  assert.match(owner,/6 \/ 8/);
  assert.match(owner,/disabled=""[^>]*>Check in/);
  assert.match(owner,/disabled=""[^>]*aria-label="Locked Scout"/);
});

test('all rank icons and reward art exist at their production sizes', async () => {
  const art = name => sharp(fileURLToPath(new URL('../../public/passport/'+name+'.webp',import.meta.url)));
  for (const id of ['founder','early_adopter','collector','season']) {
    for (const [ext,size] of [['',384],['.small',96]]) {
      const item = await art('badges/'+id+ext).metadata();
      assert.deepEqual([item.width,item.height,item.hasAlpha],[size,size,true]);
    }
  }
  for (const id of ['rookie','bronze','silver','gold','platinum','diamond','master','grandmaster','legend','immortal']) {
    for (const [ext,size] of [['',384],['.small',96]]) {
      const item = await art('ranks/'+id+ext).metadata();
      assert.deepEqual([item.width,item.height,item.hasAlpha],[size,size,true]);
    }
  }
  const background = await art('rewards/background_eclipse').metadata();
  assert.deepEqual([background.width,background.height],[2160,720]);
  const pixels = await art('rewards/frame_aurora').extractChannel('alpha').raw().toBuffer();
  assert.equal(pixels.length,640*640);
  assert.equal(pixels[0],0);
  assert.equal(pixels[320*640+320],0);
  assert.ok(pixels[72*640+320] > 200);
});

test('equipped artwork respects sharing and never modifies the editable look', () => {
  const Scene = component('gaming-passport/components/PassportIdentityScene.jsx');
  const scene = Object.freeze({ avatarFrameId:'glacier', backgroundId:'sky-islands' });
  const progress = Object.freeze({ title:'Scout', cosmetic:{frame:'frame_aurora',background:'background_eclipse'} });
  const draw = props => renderToStaticMarkup(React.createElement(Scene, { scene, progress, ...props }));
  const base = html => {
    assert.match(html,/data-frame="glacier"/);
    assert.match(html,/data-background="sky-islands"/);
    assert.doesNotMatch(html,/passport\/rewards/);
  };
  const equipped = html => {
    assert.match(html,/data-frame="frame_aurora"/);
    assert.match(html,/data-background="background_eclipse"/);
    assert.match(html,/>Scout</);
  };
  equipped(draw({privatePreview:true}));
  base(draw({privatePreview:true,previewBase:true}));
  base(draw({privatePreview:true,localOnly:true}));
  for (const shared of [undefined,false,'true']) {
    const html = draw({publicPresentation:true,progress:{...progress,shared}});
    base(html);
    assert.doesNotMatch(html,/Scout/);
  }
  equipped(draw({publicPresentation:true,progress:{...progress,shared:true}}));
  const invalid = draw({publicPresentation:true,progress:{shared:true,title:'invalid',cosmetic:{frame:'../../invalid',background:'invalid'}}});
  base(invalid);
  assert.doesNotMatch(invalid,/invalid/);
});
