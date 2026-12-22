import test from 'node:test';
import assert from 'node:assert/strict';
import { firstPick, drawPicks, formatPick } from '../src/components/identity/generatorModel.js';

test('the initial name is stable and switches are reversible', () => {
  assert.equal(formatPick(firstPick, false, true), '✨VenomFatal✨');
  assert.equal(formatPick(firstPick, true, true), '✨VenomFatal27✨');
  assert.equal(formatPick(firstPick, true, false), 'VenomFatal27');
  assert.equal(formatPick(firstPick, false, false), 'VenomFatal');
  assert.equal(formatPick(firstPick, false, true), '✨VenomFatal✨');
});

test('formatting preserves variation selectors and zero', () => {
  const pick = { base: 'Player', symbol: '⚔️', digits: '0' };
  assert.equal(formatPick(pick, true, true), '⚔️Player0⚔️');
});

test('generate again and generate 10 always change the base and remain unique with switches off', () => {
  let current = firstPick.base;
  for (let round = 0; round < 40; round++) {
    const batch = round % 2 === 1;
    const picks = drawPicks(batch, current);
    assert.equal(picks.length, batch ? 10 : 1);
    assert.equal(new Set([current, ...picks.map(pick => pick.base)]).size, picks.length + 1);
    for (const pick of picks) {
      assert.match(pick.base, /^[A-Za-z]+$/);
      assert.match(pick.symbol, /^[^a-z0-9]+$/i);
      assert.match(pick.digits, /^\d+$/);
      assert.equal(formatPick(pick, true, false), pick.base + pick.digits);
      assert.equal(formatPick(pick, false, true), pick.symbol + pick.base + pick.symbol);
    }
    current = picks[0].base;
  }
});
