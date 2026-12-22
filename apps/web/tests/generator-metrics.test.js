import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createGeneratorRecorder, isGeneratorAction } from '../src/community/generatorMetrics.js';

const start = Date.UTC(2026, 11, 23, 8);
const actions = ['home_generate', 'home_copy', 'home_save', 'home_passport_open'];
const steps = ['home_generate_start', 'home_copy_after_generate', 'home_save_after_copy', 'home_passport_after_save'];
const key = 'tn-generator-progress';

function tab(t) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  const data = new Map();
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true, value: {
      getItem: name => data.get(name) ?? null,
      setItem: (name, value) => data.set(name, value),
    },
  });
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'sessionStorage', original);
    else delete globalThis.sessionStorage;
  });
  return data;
}

test('a generation starts one ordered path per tab, with independent actions before and after it', async t => {
  const data = tab(t);
  const sent = [];
  const send = async event => { sent.push(event); return true; };
  const record = createGeneratorRecorder(send);
  for (const event of ['home_copy', 'home_save', 'home_passport_open']) await record(event, start);
  assert.equal(data.size, 0);
  await Promise.all(['home_generate', 'home_generate', 'home_save', 'home_copy', 'home_copy'].map(e => record(e, start)));
  const resume = createGeneratorRecorder(send); // Reload with the same tab storage.
  await resume('home_save', start + 10);
  await resume('nav_passport_open', start + 20);
  await resume('home_passport_open', start + 30);
  assert.deepEqual(sent, ['home_copy', 'home_save', 'home_passport_open', steps[0], 'home_generate', 'home_save',
    steps[1], 'home_copy', steps[2], 'nav_passport_after_save', 'home_passport_open']);
  assert.deepEqual([...data], [[key, start + ':4']]);
});

test('expired, future or malformed markers cannot advance a path, including across UTC midnight', async t => {
  const data = tab(t);
  const sent = [];
  const record = createGeneratorRecorder(async event => { sent.push(event); return true; });
  const midnight = Date.UTC(2026, 11, 24);
  await record('home_generate', start);
  await record('home_copy', start + 1800000);
  await record('home_generate', midnight - 1);
  await record('home_copy', midnight);
  data.set(key, start + 100 + ':3');
  await record('home_passport_open', start);
  data.set(key, 'bad-value');
  await record('home_save', start);
  assert.deepEqual(sent, [steps[0], 'home_copy', steps[0], 'home_copy', 'home_passport_open', 'home_save']);
});

test('rejected, failed or fabricated events do not advance the path', async t => {
  const data = tab(t);
  const sent = [];
  const record = createGeneratorRecorder(async event => {
    sent.push(event);
    if (sent.length === 1) throw new Error('offline');
    return sent.length !== 3;
  });
  for (const invalid of [null, 'home_generate:example', 'constructor', ...steps]) {
    assert.equal(isGeneratorAction(invalid), false);
    await record(invalid, start);
  }
  await Promise.all(['home_generate', 'home_copy', 'home_generate', 'home_copy'].map(e => record(e, start)));
  assert.deepEqual(sent, [steps[0], 'home_copy', steps[0], 'home_copy']);
  assert.equal(data.size, 0);
  await Promise.all(actions.map(e => record(e, start)));
  assert.deepEqual(sent.slice(4), steps);
  Object.defineProperty(globalThis, 'sessionStorage', { get() { throw new Error('storage unavailable'); } });
  await record('home_generate', start);
  assert.equal(sent.at(-1), 'home_generate');
});

test('repeated actions are bounded while later milestones and navigation stay observable', async t => {
  tab(t);
  const sent = [];
  const record = createGeneratorRecorder(async event => { sent.push(event); return true; });
  for (let n = 0; n < 75; n++) await record('home_generate', start);
  assert.equal(sent.length, 31);
  await Promise.all(actions.slice(1).map(e => record(e, start)));
  await record('nav_passport_open', start + 1);
  await record('home_generate', start + 60000);
  assert.deepEqual(sent.slice(31), [...steps.slice(1), 'nav_passport_open', 'home_generate']);
});

test('SQL allows only the new actions and milestones, preserving existing controls and action totals', async () => {
  const read = async file => (await readFile(new URL('../../../' + file, import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
  const previous = await read('supabase/migrations/20261222143501_passport_entry_metrics.sql');
  const sql = await read('supabase/migrations/20261223000300_home_generator_metrics.sql');
  const report = await read('scripts/check-passport-growth.sql');
  const before = source => source.replace(/^ *--.*\n/gm, '').split('insert into private.passport_metrics')[0].split('create or replace')[1];
  const allow = /not in \(([^)]+)\)/;
  const names = sql => Array.from(sql.match(allow)[1].matchAll(/'([a-z_]+)'/g), match => match[1]);
  assert.equal(before(sql).replace(allow, ''), before(previous).replace(allow, ''));
  assert.doesNotMatch(sql, /^(?:grant|revoke|drop|alter|create table) /im);
  const milestones = [...steps, 'nav_passport_after_save'];
  const all = [...actions, 'nav_passport_open'];
  assert.deepEqual(names(sql), [...names(previous), ...all.slice(0, 3), ...milestones]);
  for (const [index, event] of all.entries()) {
    assert.ok(isGeneratorAction(event));
    assert.ok(sql.includes("when '" + milestones[index] + "' then '" + event + "'"));
    assert.ok(report.includes("'" + event + "'"));
    assert.ok(report.includes("'" + milestones[index] + "'"));
  }
  assert.ok(report.includes('nullif(generator_starts,0)'));
});
