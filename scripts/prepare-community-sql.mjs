// Assemble the reviewed, production-only SQL Editor transaction. This tool has no network or database access.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const marker='-- TryhardNames community release.';
const validationPath='node_modules/tryhardnames-validate.txt';
const releasePath='node_modules/tryhardnames-release.txt';

export async function buildTransaction({managed=false}={}){
const dir='supabase/migrations';
const files=(await readdir(dir)).filter(f=>f.startsWith('20261222') && f.endsWith('.sql')).sort();
assert.deepEqual(files.map(f=>f.slice(0,14)),[0,1,2,3,5,6,7,8].map(n=>'20261222000'+n+'00'));
let sql=`begin;
set local lock_timeout='2s';
set local statement_timeout='20s';
do $guard$
begin
  if (select count(*) from supabase_migrations.schema_migrations) <> 13
    or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261016071741'
    or to_regclass('private.passport_discovery') is not null
    or to_regclass('private.passport_progress') is not null
    or auth.uid() is not null
    or to_regprocedure('private.read_public_passport(text)') is null
    or to_regprocedure('private.public_steam_activity(jsonb,jsonb)') is null
    or to_regclass('private.passport_public_accounts') is null
    or current_user<>'postgres' then raise exception 'Unexpected migration baseline'; end if;
end;
$guard$;
`;
for(const file of files){
  assert.match(file,/^\d{14}_[a-z0-9_]+\.sql$/);
  const body=(await readFile(dir+'/'+file,'utf8')).replaceAll('\r\n','\n').trim();
  assert(!/^(?:begin|commit|rollback);/im.test(body));
  sql+='\n-- '+file+'\n'+body+'\n';
  const version=file.slice(0,14),name=file.slice(15,-4);
  if (!managed) sql+="insert into supabase_migrations.schema_migrations(version,name) values ('"+version+"','"+name+"');\n";
}
sql+=`
do $checks$
declare r regclass; n text; ns text; output jsonb;
begin
  ${managed ? '' : `if (select count(*) from supabase_migrations.schema_migrations) <> 21
    or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222000800'
    then raise exception 'Unexpected migration result'; end if;`}
  foreach r in array array['private.passport_progress'::regclass,'private.passport_xp'::regclass,
    'private.passport_positions'::regclass,'public.public_profile_reports'::regclass,
    'private.social_preferences'::regclass,'private.social_follows'::regclass,'private.social_blocks'::regclass,
    'private.social_notices'::regclass,'private.social_challenges'::regclass,'private.passport_archive'::regclass,
    'private.season_participation'::regclass,'private.passport_seasons'::regclass,'private.passport_metrics'::regclass,'private.home_copy_counts'::regclass,
    'private.passport_discovery'::regclass,'private.community_limits'::regclass] loop
    if has_table_privilege('anon',r,'select,insert,update,delete') or has_table_privilege('authenticated',r,'select,insert,update,delete')
      or not (select relrowsecurity from pg_class where oid=r) then raise exception 'Unexpected table privilege on %',r; end if;
  end loop;
  foreach ns in array array['public','private'] loop
    if not has_schema_privilege('anon',ns,'USAGE') or not has_schema_privilege('authenticated',ns,'USAGE')
      then raise exception 'Missing schema usage on %',ns; end if;
    foreach n in array array['passport_progress_action(uuid,text,text)','community_social(text,text,boolean,text,integer)',
      'discovery_preferences(uuid,boolean,boolean)'] loop
      if has_function_privilege('anon',ns||'.'||n,'EXECUTE') or not has_function_privilege('authenticated',ns||'.'||n,'EXECUTE')
        then raise exception 'Unexpected owner grant on %.%',ns,n; end if;
    end loop;
    foreach n in array array['discover_players(text,text,text,integer)','home_name_picks(integer)','passport_event(text)','submit_public_profile_report(text,text,text)'] loop
      if not has_function_privilege('anon',ns||'.'||n,'EXECUTE') or not has_function_privilege('authenticated',ns||'.'||n,'EXECUTE')
        then raise exception 'Missing public grant on %.%',ns,n; end if;
    end loop;
  end loop;
  foreach n in array array['private.passport_progress_data(uuid,boolean)','private.recognize_founder(uuid,uuid)',
    'private.review_community_report(uuid,text)','private.directory_projection(text,text,text,integer)',
    'private.close_passport_seasons()','private.community_budget(text,integer,integer)'] loop
    if has_function_privilege('anon',n,'EXECUTE') or has_function_privilege('authenticated',n,'EXECUTE')
      then raise exception 'Unexpected internal grant on %',n; end if;
  end loop;
  if public.submit_public_profile_report(null,null,null)->>'error' is distinct from 'invalid_report'
    then raise exception 'Invalid report accepted'; end if;
  -- Check the owner gates themselves without impersonating a user.
  begin
    perform public.discovery_preferences(null::uuid);
    raise exception 'Consent accepted without session';
  exception when insufficient_privilege then if sqlerrm <> 'sign_in_required' then raise; end if; end;
  begin
    perform public.passport_progress_action(null::uuid);
    raise exception 'Progress accepted without session';
  exception when insufficient_privilege then if sqlerrm <> 'sign_in_required' then raise; end if; end;
  begin
    perform public.community_social();
    raise exception 'Social accepted without session';
  exception when insufficient_privilege then if sqlerrm <> 'sign_in_required' then raise; end if; end;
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
`;
  return managed ? sql.slice('begin;\n'.length) : sql;
}

// apply_migration owns the ledger. One outer DO block makes the eight dependent files
// atomic even if a client submits each top-level SQL statement independently.
export async function prepareManagedMigration(validatedId) {
  const body=await buildTransaction({managed:true});
  assert(!body.includes('$tn_release$'));
  const id=createHash('sha256').update(body).digest('hex');
  if (validatedId!==undefined) assert(validatedId===id,'Revalidate the changed migration');
  const marker='TN_ROLLBACK_'+id;
  const stop=validatedId===undefined ? "raise exception '"+marker+"' using errcode='Z0002';" : '';
  const query=`do $tn_release$\nbegin\n${body}${stop}\nend;\n$tn_release$;`;
  return {id,marker,query,name:'passport_community_and_privacy'};
}

export function preparePackage(body, args, validationCopy){
  const id=createHash('sha256').update(body).digest('hex');
  function render(commit){
    return `${marker} ${commit?'SAVE':'VALIDATE'} reviewed changes in a single transaction.
${body}${commit?'commit;':'rollback;'}
select '${commit?'COMMITTED':'REVERTED'}' as transaction_mode, '${id}' as validation_id,
  max(version) as last_migration, count(*) as migrations,
  to_regclass('private.passport_progress') is not null as progress from supabase_migrations.schema_migrations;
`;
  }
  const validation=render(false);
  if (!args.length) return validation;
  assert(args.length===2 && args[0]==='--commit','Expected --commit <validation_id> after successful ROLLBACK');
  assert(args[1]===id && validationCopy===validation,'Migration package changed or validation_id mismatch. Revalidate before release.');
  return render(true);
}

async function main(args){
  // Invalidate our own old output even if a missing migration or a stale ID aborts this run.
  const prior=await readFile(releasePath,'utf8').catch(e=>{if(e.code!=='ENOENT') throw e;});
  if (prior!==undefined) {
    assert(prior.startsWith(marker),'Refusing to overwrite an unrecognized release file');
    await writeFile(releasePath,marker+' DISABLED. Revalidate the current package before release.\n');
  }
  const body=await buildTransaction();
  const validationCopy=args.length ? await readFile(validationPath,'utf8') : undefined;
  const target=args.length ? releasePath : validationPath;
  const sql=preparePackage(body,args,validationCopy);
  await writeFile(target,sql);
  console.log(target,Buffer.byteLength(sql),'bytes');
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2));
