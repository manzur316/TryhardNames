import test from 'node:test';
import assert from 'node:assert/strict';
import { firstPick, drawPicks, formatPick } from '../src/components/identity/generatorModel.js';

import { collectionBases, games, styles, namePool } from '../src/utils/nameCatalog.js';
import { sampleNames } from '../src/utils/nameGenerator.js';
import { getAllProgrammaticSlugs, getProgrammaticPageBySlug } from '../src/seo/programmatic/pages.js';
import { generateRandomNames, getNamesByCategory, getHubPicks } from '../src/features/nameGenerators/services/nameGeneratorService.js';
import { hubPicks } from '../src/utils/hubPicks.js';
import { formatFortnitePick, mixFortnitePicks, separators } from '../src/utils/fortniteFormats.js';

test('Fortnite formats keep the advertised sizes and distinct names across redraws', () => {
  for (const [keyword, size] of [['3-letter', 3], ['4-letter', 4]]) {
    const defaults = collectionBases('fortnite/' + keyword);
    for (const style of ['', ...Object.keys(styles)]) {
      const batch = sampleNames(16, { game: 'fortnite', keyword, style, exclude: defaults });
      assert.equal(batch.length, 16);
      assert.ok([...defaults, ...batch].every(name => name.length === size));
    }
  }
  for (const keyword of ['clan', 'duo', 'symbols']) {
    const slug = 'fortnite/' + keyword;
    let bases = [...collectionBases(slug), ...collectionBases(slug, true)];
    for (let i = 0; i < 20; i++) {
      const shown = bases.map(base => formatFortnitePick(base, keyword, separators.Dot));
      for (const [first, second] of shown) {
        if (keyword === 'duo') {
          assert.ok(second.startsWith(first.match(/^[A-Z][a-z]+/)[0]));
          assert.match(second, /^[A-Z][a-z]+[A-Z][a-z]+$/);
        } else if (keyword === 'clan') assert.equal(second, first.replace(/[a-z]/g, ''));
        else assert.match(first, /^[a-z]+\.[a-z]+$/i);
      }
      if (keyword === 'duo') assert.equal(new Set(shown.flat()).size, 44);
      const next = mixFortnitePicks(keyword, bases, () => i / 20);
      assert.equal(new Set([...bases, ...next]).size, 44);
      bases = next;
    }
  }
});

test('the HTML fallback is stable and switches are reversible', () => {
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


test('each game and style collection owns 16 initial and six additional bases', () => {
  const special = 'league-of-legends/korean';
  const used = new Set(getProgrammaticPageBySlug(special).names.map(name => name.toLowerCase()));
  for (const slug of getAllProgrammaticSlugs().filter(path => path !== special)) {
    const [game, keyword] = slug.split('/');
    const pool = namePool({ game, keyword });
    const { names } = getProgrammaticPageBySlug(slug);
    const more = collectionBases(slug, true);
    assert.equal(names.length, 16, slug);
    assert.equal(more.length, 6, slug);
    for (const name of [...names, ...more]) {
      assert.match(name, /^[a-z]{3,12}$/i);
      assert.ok(!used.has(name.toLowerCase()), slug + ' repeats ' + name);
      assert.ok(pool.includes(name), slug + ' omitted ' + name);
      used.add(name.toLowerCase());
    }
    const next = sampleNames(16, { game, keyword, exclude: [...names, ...more] });
    assert.equal(new Set(next).size, 16, slug);
    if (keyword === '3-letter' || keyword === '4-letter') assert.ok(next.every(n => n.length === Number(keyword[0])));
    if (keyword === 'one-word') assert.ok(next.every(n => /^[A-Z]?[a-z]+$/.test(n)));
  }
});

test('every game, style and length has fresh batches with strict display options', () => {
  for (const game of ['', ...Object.keys(games)]) {
    for (const style of ['', ...Object.keys(styles)]) {
      for (const [length, min, max] of [['',3,12],['three',3,3],['four',4,4],['short',3,5],['medium',6,8],['long',9,12]]) {
        const filters = { game, style, length };
        const previous = sampleNames(40, filters);
        const next = drawPicks(true, previous[0], filters, previous);
        assert.equal(new Set([...previous, ...next.map(p => p.base)].map(n => n.toLowerCase())).size, 50);
        for (const pick of next) {
          assert.ok(pick.base.length >= min && pick.base.length <= max);
          assert.match(formatPick(pick, true, false), /^[A-Za-z]+[0-9]{2}$/);
          assert.equal(formatPick(pick, false, true), pick.symbol + pick.base + pick.symbol);
        }
      }
    }
  }
});

test('the generator draws diverse bases without decoration, including with a constant RNG', () => {
  let seed = 12345;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const seen = new Set();
  let previous = [];
  for (let i = 0; i < 10000; i++) {
    previous = sampleNames(1, { exclude: previous, random });
    seen.add(previous[0].toLowerCase());
    random(); random(); // digits and symbol consumed by the home display
  }
  assert.ok(seen.size > 5000);
  for (const game of ['', ...Object.keys(games)]) {
    for (const name of namePool({ game })) assert.doesNotMatch(name, /^(.+)\1$|ttv|^kys$/i);
  }
  assert.equal(new Set(sampleNames(10, { random: () => 0 })).size, 10);
  assert.deepEqual(sampleNames(10, { minLength: 17 }), []);
});

test('Roblox and gamer generators use the catalogue and skip the previous draw', () => {
  for (const type of ['gamer', 'roblox']) for (const category of ['all', 'cool', 'funny']) {
    const first = generateRandomNames(type, category, 12);
    const second = generateRandomNames(type, category, 12, first);
    assert.equal(new Set([...first, ...second]).size, 24);
  }
});

test('hub picks are distinct across styles and never repeated by the interactive draw', () => {
  const used = new Set();
  for (const slug of getAllProgrammaticSlugs()) {
    for (const name of getProgrammaticPageBySlug(slug).names) used.add(name.toLowerCase());
    if (slug !== 'league-of-legends/korean') {
      for (const name of collectionBases(slug, true)) used.add(name.toLowerCase());
    }
  }
  assert.equal(Object.keys(hubPicks).length, 10);
  for (const [slug, picks] of Object.entries(hubPicks)) {
    const [root, category = 'all'] = slug.split('/');
    const type = root.split('-')[0];
    assert.deepEqual(getHubPicks(type, category), picks);
    assert.equal(picks.length, 14);
    const pool = getNamesByCategory(type, category);
    for (const name of picks) {
      assert.ok(pool.includes(name), slug + ' has an off-topic pick ' + name);
      assert.ok(!used.has(name.toLowerCase()), slug + ' repeats ' + name);
      used.add(name.toLowerCase());
    }
    const fresh = generateRandomNames(type, category, 12, [], () => pool.indexOf(picks[0]) / pool.length);
    assert.equal(new Set([...picks, ...fresh]).size, 26);
  }
});
