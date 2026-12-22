// Assemble the reviewed, production-only SQL Editor transaction. This tool has no network or database access.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const dir='supabase/migrations';
const files=(await readdir(dir)).filter(f=>f.startsWith('20261222') && f.endsWith('.sql')).sort();
assert.deepEqual(files.map(f=>f.slice(0,14)),[0,1,2,3,5,6,7,8].map(n=>'20261222000'+n+'00'));
const commit=process.argv[2]==='--commit';
let sql=`-- TryhardNames community release. ${commit?'SAVE':'VALIDATE'} reviewed changes in a single transaction.
begin;
set local lock_timeout='2s';
set local statement_timeout='20s';
do $guard$
begin
  if (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261016071741'
    or to_regclass('private.passport_discovery') is not null
    or to_regprocedure('private.read_public_passport(text)') is null
    or to_regprocedure('private.public_steam_activity(jsonb,jsonb)') is null
    or to_regclass('private.passport_public_accounts') is null
    or current_user<>'postgres' then raise exception 'Unexpected migration baseline'; end if;
end;
$guard$;
`;
for(const file of files){
  const body=(await readFile(dir+'/'+file,'utf8')).replaceAll('\r\n','\n').trim();
  assert(!/^(?:begin|commit|rollback);/im.test(body));
  sql+='\n-- '+file+'\n'+body+'\n';
  const version=file.slice(0,14),name=file.slice(15,-4);
  sql+="insert into supabase_migrations.schema_migrations(version,name) values ('"+version+"','"+name+"');\n";
}
sql+=`
do $checks$
declare r regclass; n text; output jsonb;
begin
  foreach r in array array['private.passport_progress'::regclass,'private.passport_xp'::regclass,
    'private.passport_positions'::regclass,
    'private.social_preferences'::regclass,'private.social_follows'::regclass,'private.social_blocks'::regclass,
    'private.social_notices'::regclass,'private.social_challenges'::regclass,'private.passport_archive'::regclass,
    'private.season_participation'::regclass,'private.passport_seasons'::regclass,'private.passport_metrics'::regclass,'private.home_copy_counts'::regclass,
    'private.passport_discovery'::regclass,'private.community_limits'::regclass] loop
    if has_table_privilege('anon',r,'select,insert,update,delete') or has_table_privilege('authenticated',r,'select,insert,update,delete')
      or not (select relrowsecurity from pg_class where oid=r) then raise exception 'Unexpected table privilege on %',r; end if;
  end loop;
  if has_function_privilege('anon','public.passport_progress_action(uuid,text,text)','EXECUTE')
    or has_function_privilege('anon','public.community_social(text,text,boolean,text,integer)','EXECUTE')
    or not has_function_privilege('authenticated','public.passport_progress_action(uuid,text,text)','EXECUTE')
    or not has_function_privilege('anon','public.discover_players(text,text,text,integer)','EXECUTE')
    or not has_schema_privilege('anon','private','USAGE')
    or has_function_privilege('authenticated','private.passport_progress_data(uuid,boolean)','EXECUTE')
    or has_function_privilege('authenticated','private.recognize_founder(uuid,uuid)','EXECUTE')
    then raise exception 'Unexpected function grants'; end if;
  if private.passport_tier(8000)->>'rank'<>'immortal' or private.passport_tier(0)->>'rank'<>'rookie'
    or (select count(*) from private.passport_missions(current_date))<>10
    or exists(select from private.passport_rewards(100) where id='frame_aurora' and unlocked)
    then raise exception 'XP checks failed'; end if;
  perform private.passport_progress_data(null::uuid,false);
  -- Roll back advisory counters in this subtransaction. No profiles or rewards are created.
  begin
    foreach n in array array['recent','featured','rank','platform_rank','sitemap','weekly','monthly','season','following','rising','trending','popular','archive','xp'] loop
      output:=public.discover_players(n,'',case when n='platform_rank' then 'steam' else '' end,0);
      if output->>'total' is distinct from '0' or output->'players' is distinct from '[]'::jsonb then raise exception 'Expected no initial opt-ins in %',n; end if;
    end loop;
    perform public.home_name_picks(null::integer);
    raise exception 'Discard counters' using errcode='Z0001';
  exception when sqlstate 'Z0001' then null; end;
end;
$checks$;
${commit?'commit;':'rollback;'}
select '${commit?'COMMITTED':'REVERTED'}' as transaction_mode, max(version) as last_migration, count(*) as migrations,
  to_regclass('private.passport_progress') is not null as progress from supabase_migrations.schema_migrations;
`;
const target='node_modules/tryhardnames-'+(commit?'release':'validate')+'.txt';
await writeFile(target,sql);
console.log(target,sql.length,createHash('sha256').update(sql).digest('hex'));
