import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTransaction, preparePackage, prepareManagedMigration } from './prepare-community-sql.mjs';

const body = await buildTransaction();
const validation = preparePackage(body, []);
const id = validation.match(/'([0-9a-f]{64})' as validation_id/)?.[1];

test('the December transaction contains eight versions, history and bounded locks', () => {
  assert.match(body, /^begin;\nset local lock_timeout='2s';\nset local statement_timeout='20s';/);
  assert.equal(body.match(/insert into supabase_migrations\.schema_migrations/g).length, 8);
  assert.match(body, /create table private\.passport_positions/);
  assert.match(body, /schema_migrations\) <> 13/);
  assert.match(body, /schema_migrations\) <> 21/);
  assert.doesNotMatch(body, /^(?:commit|rollback);/im);
  assert.match(validation, /\nrollback;\nselect 'REVERTED'/);
  assert.doesNotMatch(validation, /^commit;/im);
});

test('a release needs a matching identifier and an unmodified validation copy', () => {
  assert.ok(id);
  for (const args of [['--commit'], ['--commit', 'stale'], ['--commit',id,'extra'], ['--save',id]]) {
    assert.throws(() => preparePackage(body, args, validation));
  }
  const args = ['--commit', id];
  assert.throws(() => preparePackage(body, args));
  assert.throws(() => preparePackage(body, args, validation + ' '));
  const changed = body.replace('create table private.passport_positions', 'create table private.changed');
  assert.throws(() => preparePackage(changed, args, validation));
  assert.throws(() => preparePackage(changed, args, preparePackage(changed, [])));
});

test('the release has exactly the validated transaction before COMMIT', () => {
  const release = preparePackage(body, ['--commit', id], validation);
  assert.equal(release, validation.replace('. VALIDATE ', '. SAVE ')
    .replace("\nrollback;\nselect 'REVERTED'", "\ncommit;\nselect 'COMMITTED'"));
  assert.equal(release.match(/^commit;$/gm).length, 1);
});

test('the transaction tests both privileges and session gates with no synthetic users', () => {
  for (const name of ['discovery_preferences', 'passport_progress_action', 'community_social']) {
    assert.ok(body.includes('perform public.' + name + '('));
  }
  assert.equal(body.match(/if sqlerrm <> 'sign_in_required' then raise/g).length, 3);
  assert.match(body, /if has_function_privilege\('anon',ns\|\|'\.'\|\|n,'EXECUTE'\)/);
  assert.doesNotMatch(body, /insert\s+into\s+(?:auth\.users|public\.gaming_passports)\b/i);
});

test('managed migration uses one block, rolls back by default and delegates history to Supabase', async () => {
  const rehearsal = await prepareManagedMigration();
  assert.match(rehearsal.query, /^do \$tn_release\$\nbegin\n/);
  assert.match(rehearsal.query, /raise exception 'TN_ROLLBACK_[a-f0-9]{64}' using errcode='Z0002';\nend;\n\$tn_release\$;$/);
  assert.doesNotMatch(rehearsal.query, /insert into supabase_migrations|^(?:commit|rollback);/im);
  assert.match(rehearsal.query, /create table if not exists public.public_profile_reports/);
  assert.match(rehearsal.query, /alter table public.public_profile_reports enable row level security/);
  assert.match(rehearsal.query, /Invalid report accepted/);
  await assert.rejects(() => prepareManagedMigration('stale'));
  const release = await prepareManagedMigration(rehearsal.id);
  assert.equal(release.query, rehearsal.query.replace("raise exception '" + rehearsal.marker + "' using errcode='Z0002';", ''));
  assert.equal(release.query.match(/^-- 20261222.*\.sql$/gm).length, 8);
});
