import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { prepareDiscoveryPrivacy } from './prepare-discovery-privacy-sql.mjs';

const trial = await prepareDiscoveryPrivacy();
test('only a reviewed body can be installed and validation does not touch live choices', async ()=>{
  const guard="raise exception '"+trial.marker+"' using errcode='Z0002';";
  assert.ok(trial.query.includes(guard));
  await assert.rejects(prepareDiscoveryPrivacy('wrong'));
  const release=await prepareDiscoveryPrivacy(trial.id);
  assert.equal(release.query,trial.query.replace(guard,''));
  assert.doesNotMatch(release.query,/^(?:begin|commit|rollback);|^drop |^grant /im);
  assert.doesNotMatch(release.query.split('do $check_preferences$')[1],/\b(insert into|update |delete from)\b/i);
});
test('installed discovery functions must still match the original release',async()=>{
  const original=(await readFile('supabase/migrations/20261222000000_passport_discovery.sql','utf8')).replaceAll('\r\n','\n');
  const functions=[...original.matchAll(/create function (private|public)\.discovery_preferences\([\s\S]*? as \$\$([\s\S]+?)\$\$;/g)];
  assert.equal(functions.length,2);
  for (const [,schema,body] of functions){
    assert.ok(trial.query.includes(schema+'.discovery_preferences(uuid,boolean,boolean)'));
    assert.ok(trial.query.includes(createHash('md5').update(body).digest('hex')));
  }
});
test('server merges after locking the published owner and a search-only update cannot fire listing triggers',()=>{
  assert.match(trial.query,/owner_id=auth.uid\(\)[\s\S]*?for update;[\s\S]*?select \* into pref from private.passport_discovery[\s\S]*?private.discovery_selection\(pref.listed,pref.searchable,p_listed,p_searchable\)/);
  assert.match(trial.query,/if choice.enabling then perform private.community_budget/);
  assert.match(trial.query,/elsif choice.searchable[\s\S]*?on conflict \(passport_id\) do update set searchable=excluded.searchable;/);
  assert.match(trial.query,/n<>81/);
});
