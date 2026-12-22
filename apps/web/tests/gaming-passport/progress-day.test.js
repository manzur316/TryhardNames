import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { watchProgressDay } from '../../src/community/progressDay.js';

function watch(start) {
  let now = Date.parse(start);
  let calls = 0;
  let busy = false;
  const page = new EventTarget();
  const clock = new EventTarget();
  const tasks = new Map();
  clock.setTimeout = (callback, delay) => {
    assert.ok(delay > 0);
    tasks.set(callback, now + delay);
    return callback;
  };
  clock.clearTimeout = callback => tasks.delete(callback);
  const stop = watchProgressDay(() => calls++, () => busy, clock, page, () => now);
  return {
    calls: () => calls, tasks, stop,
    pending(value) { busy = value; },
    focus() { clock.dispatchEvent(new Event('focus')); },
    visible(value) { page.hidden = !value; page.dispatchEvent(new Event('visibilitychange')); },
    advance(ms) {
      now += ms;
      for (const [callback, due] of [...tasks]) if (due <= now) callback();
    },
  };
}

test('one visible refresh at midnight UTC across a year boundary, even with simultaneous focus', () => {
  const timer = watch('2026-12-31T18:59:59.500-05:00');
  timer.advance(499);
  assert.equal(timer.calls(), 0);
  timer.advance(1);
  timer.focus();
  timer.visible(true);
  assert.equal(timer.calls(), 1);
  assert.equal(timer.tasks.size, 1);
  timer.advance(86_400_000);
  assert.equal(timer.calls(), 2);
  timer.stop();
  timer.focus();
  timer.visible(true);
  assert.equal(timer.tasks.size, 0);
});

test('a hidden tab catches up once and waits for a pending user action', () => {
  const timer = watch('2028-02-28T23:59:59Z');
  timer.visible(false);
  timer.advance(3 * 86_400_000);
  timer.focus();
  assert.equal(timer.calls(), 0);
  timer.pending(true);
  timer.visible(true);
  timer.advance(1000);
  assert.equal(timer.calls(), 0);
  timer.pending(false);
  timer.advance(1000);
  timer.focus();
  assert.equal(timer.calls(), 1);
  timer.stop();
});

test('the owner rollover only requests sync and leaves errors to the existing manual retry', () => {
  const source = readFileSync(new URL('../../src/community/CommunityPanel.jsx', import.meta.url),'utf8');
  const rollover = source.slice(source.indexOf('const stopWatching ='), source.indexOf("window.addEventListener('passport-discovery-saved'"));
  assert.match(rollover, /act\('sync', '', true\)\.catch/);
  assert.doesNotMatch(rollover, /check_in|signOut|share|publish|hide|equip/);
  assert.match(source, /action === 'sync' && !rollover/);
  assert.match(source, /setError\(true\)/);
  assert.match(source, /role="alert".*Retry/);
});

test('check-in progress saturates at 3 and 8 without changing source counts or awarding a mission locally', () => {
  const {outputFiles} = buildSync({
    entryPoints: [fileURLToPath(new URL('../../src/community/ProgressPanel.jsx', import.meta.url))],
    bundle:true, platform:'node', format:'cjs', packages:'external', write:false, loader:{'.css':'empty'},
    alias:{ '@': fileURLToPath(new URL('../../src/', import.meta.url)) },
  });
  const compiled = { exports:{} };
  new Function('module','require', outputFiles[0].text)(compiled,createRequire(import.meta.url));
  const data = Object.freeze({
    xp:100, level:2, rank:'bronze', minXp:100, nextXp:250, nextRank:'silver', weekDays:7, seasonDays:31,
    missions:[{key:'weekly',period:'week',xp:30,done:true},{key:'season',period:'month',xp:75,done:true},
      {key:'check_in',period:'day',xp:10,done:false}],
  });
  const html = renderToStaticMarkup(React.createElement(compiled.exports.default, {data, owner:true, onAction:assert.fail}));
  assert.match(html,/3 \/ 3/);
  assert.match(html,/8 \/ 8/);
  assert.doesNotMatch(html,/7 \/ 3|31 \/ 8/);
  assert.match(html,/>Check in<\/button>/);
});
