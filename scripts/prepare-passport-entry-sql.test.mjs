import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { preparePassportEntry } from './prepare-passport-entry-sql.mjs';

const read = async path => (await readFile(path,'utf8')).replaceAll('\r\n','\n');
const trial = await preparePassportEntry();
test('production SQL is bound to the reviewed body and previous history',async()=>{
  const stop="raise exception '"+trial.marker+"' using errcode='Z0002';";
  assert.ok(trial.query.includes(stop));
  assert.ok(trial.query.includes('20261222141716'));
  await assert.rejects(preparePassportEntry('changed'));
  const ready=await preparePassportEntry(trial.id);
  assert.equal(ready.query,trial.query.replace(stop,''));
  assert.doesNotMatch(ready.query,/^(?:begin|commit|rollback);|^(?:drop|grant|revoke) /im);
  const checks=ready.query.split('do $check_entry$')[1];
  assert.doesNotMatch(checks,/\b(insert into|update |delete from)\b/i);
  assert.doesNotMatch(checks,/perform public\.passport_event\('/);
});
test('only the five closed action names change the previous counter body',async()=>{
  const previous=await read('supabase/migrations/20261222000700_passport_metrics.sql');
  const declaration=/function private\.passport_event\(event_name text\) returns void\n[\s\S]+? as \$\$([\s\S]+?)\$\$;/;
  const original=previous.match(declaration)[1];
  assert.ok(trial.query.includes(createHash('md5').update(original).digest('hex')));
  const current=trial.query.match(declaration)[1];
  const extra=['home_passport_seen','home_passport_open','home_alias_used','home_players_open','nav_passport_open'];
  assert.equal(current,original.replace("'empty_search')","'empty_search',\n    '"+extra.join("','")+"')"));
  const client=(await read('apps/web/src/community/metrics.js')).split('new Set([')[1].split('])')[0];
  const items=text=>Array.from(text.matchAll(/'([a-z_]+)'/g),m=>m[1]).sort();
  assert.deepEqual(items(client),items(current.split('not in (')[1].split(')')[0]));
});
test('the only new directory value is a boolean for the allowed theme',async()=>{
  const previous=await read('supabase/migrations/20261222000100_community_directory.sql');
  const declaration=/function private\.directory_card\(pid uuid\) returns jsonb\n[\s\S]+? as \$\$([\s\S]+?)\$\$;/;
  const original=previous.match(declaration)[1];
  assert.ok(trial.query.includes(createHash('md5').update(original).digest('hex')));
  assert.equal(trial.query.match(declaration)[1],original.replace("    'backgroundId'","    'moonlit',coalesce(scene_config->>'themeId'='theme.obsidian-pulse',false),\n    'backgroundId'"));
});
