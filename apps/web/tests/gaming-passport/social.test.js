import test from 'node:test';
import assert from 'node:assert/strict';
import { challengeChoices, socialError } from '../../src/community/social.js';

test('invitation controls require eligibility and respect the direction of an invite', () => {
  assert.deepEqual(challengeChoices(null,false), []);
  assert.deepEqual(challengeChoices(null,true).map(v => v[0]), ['invite']);
  assert.deepEqual(challengeChoices({state:'pending',sent:true}).map(v => v[0]), ['close']);
  assert.deepEqual(challengeChoices({state:'pending',sent:false}).map(v => v[0]), ['accept','close']);
});

test('players can confirm only once and cannot reopen a closed challenge', () => {
  const commands = pair => challengeChoices(pair,true).map(v => v[0]);
  assert.deepEqual(commands({state:'active',done:false}), ['finish','close']);
  assert.deepEqual(commands({state:'active',done:true}), ['close']);
  for (const state of ['completed','closed','unknown']) assert.deepEqual(commands({state}), []);
});

test('private or internal errors are never reflected as user text', () => {
  assert.match(socialError('PT429'), /minute/);
  assert.match(socialError('PT409'), /expired/);
  assert.match(socialError('42501'), /session/);
  assert.equal(socialError('database diagnostic'), socialError(null));
});
