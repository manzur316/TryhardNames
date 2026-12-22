// Pure assembly of a reviewed, project-specific managed change. No connection.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

export async function prepareDiscoveryPrivacy(validatedId) {
  const sql = (await readFile('supabase/migrations/20261222140905_independent_discovery_preferences.sql','utf8')).replaceAll('\r\n','\n').trim();
  assert(!/^(?:begin|commit|rollback);|\$tn_privacy\$/im.test(sql));
  const body = `set local lock_timeout='2s';
set local statement_timeout='20s';
if current_user<>'postgres' or auth.uid() is not null
   or (select count(*) from supabase_migrations.schema_migrations)<>16
   or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222053711'
   or to_regprocedure('private.discovery_selection(boolean,boolean,boolean,boolean)') is not null
   or (select md5(prosrc) from pg_proc where oid='public.discovery_preferences(uuid,boolean,boolean)'::regprocedure)
     is distinct from 'a1f04cf16327a29f9b6d90504800484b'
   or (select md5(prosrc) from pg_proc where oid='private.discovery_preferences(uuid,boolean,boolean)'::regprocedure)
     is distinct from 'ffba9fb4f89c96e437cd297e2cae6b96'
   then raise exception 'Unexpected discovery baseline'; end if;
${sql}
do $check_preferences$
declare
  label text;
  flag boolean;
  options boolean[]:=array[null,true,false]::boolean[];
  a boolean; b boolean; x boolean; y boolean; choice record;
  n integer:=0;
begin
  if not (select relrowsecurity from pg_class where oid='private.passport_discovery'::regclass)
    or not (select prosecdef from pg_proc where oid='private.discovery_preferences(uuid,boolean,boolean)'::regprocedure)
    or (select prosecdef from pg_proc where oid='public.discovery_preferences(uuid,boolean,boolean)'::regprocedure)
    then raise exception 'Unexpected access model'; end if;
  foreach label in array array['anon','authenticated'] loop
    if has_function_privilege(label,'private.discovery_selection(boolean,boolean,boolean,boolean)','execute')
      or has_table_privilege(label,'private.passport_discovery','select,insert,update,delete')
      or has_function_privilege(label,'public.discovery_preferences(uuid,boolean,boolean)','execute')<>(label='authenticated')
      or has_function_privilege(label,'private.discovery_preferences(uuid,boolean,boolean)','execute')<>(label='authenticated')
      then raise exception 'Unexpected discovery grants'; end if;
  end loop;
  -- Only an immutable projection is exercised. No users, toggles or fixtures.
  foreach a in array options loop
    foreach b in array options loop
      foreach x in array options loop
        foreach y in array options loop
          select * into strict choice from private.discovery_selection(a,b,x,y);
          if choice.listed is distinct from (case when x is null then a is true else x end)
            or choice.searchable is distinct from (case when y is null then b is true else y end)
            or choice.enabling is distinct from ((choice.listed and a is not true) or (choice.searchable and b is not true))
            then raise exception 'Preference independence failed'; end if;
          n:=n+1;
        end loop;
      end loop;
    end loop;
  end loop;
  if n<>81 then raise exception 'Incomplete input coverage'; end if;
  foreach flag in array options loop
    begin
      perform public.discovery_preferences(null,p_listed=>flag);
      raise exception 'Accepted unauthenticated listing';
    exception when insufficient_privilege then
      if sqlerrm<>'sign_in_required' then raise; end if;
    end;
    begin
      perform public.discovery_preferences(null,p_searchable=>flag);
      raise exception 'Accepted unauthenticated indexing';
    exception when insufficient_privilege then
      if sqlerrm<>'sign_in_required' then raise; end if;
    end;
  end loop;
end;
$check_preferences$;`;
  const id=createHash('sha256').update(body).digest('hex');
  if (validatedId!==undefined) assert.equal(validatedId,id,'Revalidate the privacy package');
  const marker='TN_ROLLBACK_'+id;
  const stop=validatedId===undefined ? "raise exception '"+marker+"' using errcode='Z0002';" : '';
  return { id, marker, name:'independent_discovery_preferences',
    query:`do $tn_privacy$\nbegin\n${body}\n${stop}\nend;\n$tn_privacy$;` };
}
