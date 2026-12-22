import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { prepareArchiveMigration } from './prepare-season-archive-sql.mjs';

const check = await prepareArchiveMigration();
const { query } = check;

test('the assembly defaults to rollback and only releases the same verified body', async () => {
  const stop = "raise exception '" + check.marker + "' using errcode='Z0002';";
  assert.ok(query.includes(stop));
  await assert.rejects(prepareArchiveMigration('different'));
  const release = await prepareArchiveMigration(check.id);
  assert.equal(release.query,query.replace(stop,''));
  assert.match(release.query,/when sqlstate 'Z0001' then null/);
  assert.doesNotMatch(query,/^(?:begin|rollback|commit);|^drop |^grant |insert into (?:public\.|auth\.)/im);
});

test('the deployment compares every replaced function against its original body', async () => {
  const names = [];
  for (const file of ['20261222000300_passport_progress.sql','20261222000600_community_boards.sql']) {
    const sql = (await readFile('supabase/migrations/'+file,'utf8')).replaceAll('\r\n','\n');
    for (const [,name,source] of sql.matchAll(/create function private\.(\w+)\([\s\S]*? as \$\$([\s\S]+?)\$\$;/g)) {
      if (!query.includes('create or replace function private.'+name+'(')) continue;
      const hash = createHash('md5').update(source).digest('hex');
      assert.ok(query.includes('"' + name + '":"' + hash + '"'));
      names.push(name);
    }
  }
  assert.deepEqual(names,['withdraw_season','close_passport_seasons','passport_progress_action','discover_players']);
});

test('season writes wait for the correct UTC month and final provider selection', () => {
  assert.match(query,/pg_advisory_xact_lock_shared\(171223111,m-date '2000-01-01'\)[\s\S]*?exit when m=date_trunc/);
  assert.match(query,/pg_advisory_xact_lock\(171223111,m-date '2000-01-01'\);\s*insert into private.passport_seasons/);
  assert.match(query,/perform private.season_write_month\(\);[\s\S]*?utc_day_changed[\s\S]*?insert into private.passport_xp/);
  assert.equal(query.match(/deferrable initially deferred for each row/g).length,3);
  assert.match(query,/where passport_id=pid and shared for update/);
  assert.match(query,/where month_start=m and passport_id=pid/);
});

test('public scoring retains consent, rank gaps, viewer eligibility and bounded reads', () => {
  assert.match(query,/if mode='following' and not exists\([\s\S]*?self.id=viewer and self.listed/);
  assert.match(query,/mode<>'season' or exists\(select from private.season_participation/);
  assert.match(query,/ar.month_start=archive_month and archive_month<this_month::date/);
  assert.match(query,/m.shared and[\s\S]*?ar.place is not null/);
  assert.match(query,/when mode='archive' then place else rank\(\)/);
  assert.match(query,/not private.community_blocked\(viewer,id\)/);
  assert.match(query,/page_no\*24 and seq<=\(page_no\+1\)\*24/);
});
