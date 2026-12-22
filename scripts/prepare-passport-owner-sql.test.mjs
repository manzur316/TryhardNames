import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareOwnerChecks } from './prepare-passport-owner-sql.mjs';

const trial = await prepareOwnerChecks();
const original = await readFile('supabase/migrations/20260623190000_gaming_passport_core.sql','utf8');
const compact = text => text.replace(/\s+/g,' ').replace(/\( /g,'(').replace(/ \)/g,')').trim();

test('each ALTER changes only evaluation of the session owner in the original predicate', () => {
  const baseline = new Map([...original.matchAll(/create policy "([a-z_]+_own)"\s+on public\.(\w+)\s+for \w+\s+to authenticated\s+([^;]+);/g)]
    .map(([,name,table,filter]) => [table + '.' + name, compact(filter)]));
  const changes = [...trial.query.matchAll(/alter policy (\w+) on public\.(\w+)\s+([^;]+);/g)];
  assert.equal(baseline.size,13);
  assert.equal(changes.length,baseline.size);
  for (const [,name,table,filter] of changes) {
    const key = table + '.' + name;
    assert.equal(compact(filter),baseline.get(key)?.replaceAll('auth.uid()', '(select auth.uid())'),key);
    assert.ok(baseline.delete(key));
  }
  assert.equal(baseline.size,0);
});

test('catalog drift, lock contention and a missing InitPlan prevent installation', () => {
  assert.match(trial.query,/access exclusive mode nowait/);
  assert.match(trial.query,/current_rules is distinct from\s+replace\(original::text/);
  assert.match(trial.query,/20261222144151/);
  assert.match(trial.query,/if not row_security_active/);
  assert.match(trial.query,/explain \(format json\) select owner_id/);
  assert.match(trial.query,/Parent Relationship" == "InitPlan"/);
  assert.doesNotMatch(trial.query,/^\s*(?:insert |update |delete |grant |revoke |drop |alter table |commit|rollback)/im);
});

test('installation requires the exact rehearsal hash',async () => {
  const stop = "raise exception '"+trial.marker+"' using errcode='Z0002';";
  assert.ok(trial.query.includes(stop));
  await assert.rejects(prepareOwnerChecks('stale'));
  assert.equal((await prepareOwnerChecks(trial.id)).query,trial.query.replace(stop,''));
});
