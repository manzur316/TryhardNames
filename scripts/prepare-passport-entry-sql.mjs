// Assemble the two reviewed, backward-compatible changes without opening a database connection.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

export async function preparePassportEntry(validatedId) {
  const files = [
    '20261222143501_passport_entry_metrics.sql',
    '20261222143506_directory_moonlit_portrait.sql',
  ];
  const sql = (await Promise.all(files.map(async file =>
    (await readFile('supabase/migrations/' + file,'utf8')).replaceAll('\r\n','\n').trim()
  ))).join('\n');
  assert(!/^(?:begin|commit|rollback);|\$tn_entry\$/im.test(sql));
  const body = `set local lock_timeout='2s';
set local statement_timeout='15s';
if current_user<>'postgres' or auth.uid() is not null
   or (select count(*) from supabase_migrations.schema_migrations)<>17
   or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222141716'
   or (select md5(prosrc) from pg_proc where oid='public.passport_event(text)'::regprocedure)
     is distinct from '1d706923e1cec7aed114818fda488bd1'
   or (select md5(prosrc) from pg_proc where oid='private.passport_event(text)'::regprocedure)
     is distinct from '2e6479076a996e3fc5a915c3bd315fdf'
   or (select md5(prosrc) from pg_proc where oid='private.community_budget(text,integer,integer)'::regprocedure)
     is distinct from '668a392dd53a66a2815aa982020f6c56'
   or (select md5(prosrc) from pg_proc where oid='private.directory_card(uuid)'::regprocedure)
     is distinct from 'de69f244a596f8c14c49ca4eb46ef865'
  then raise exception 'Unexpected entry baseline'; end if;
${sql}
do $check_entry$
declare
  label text;
  item text;
begin
  if not (select relrowsecurity from pg_class where oid='private.passport_metrics'::regclass)
    or not (select prosecdef from pg_proc where oid='private.passport_event(text)'::regprocedure)
    or (select prosecdef from pg_proc where oid='public.passport_event(text)'::regprocedure)
    or (select prosecdef from pg_proc where oid='private.directory_card(uuid)'::regprocedure)
    then raise exception 'Unexpected security context'; end if;
  foreach label in array array['anon','authenticated'] loop
    if has_table_privilege(label,'private.passport_metrics','select,insert,update,delete')
      or has_function_privilege(label,'private.directory_card(uuid)','execute')
      or not has_function_privilege(label,'private.passport_event(text)','execute')
      or not has_function_privilege(label,'public.passport_event(text)','execute')
      then raise exception 'Unexpected entry grants'; end if;
  end loop;
  -- Only rejected requests. No valid events, profiles or progress actions are submitted.
  foreach item in array array[null::text,'','home_passport_seen:invalid','HOME_ALIAS_USED'] loop
    begin
      perform public.passport_event(item);
      raise exception 'Unknown event accepted';
    exception when invalid_parameter_value then
      if sqlerrm<>'invalid_event' then raise; end if;
    end;
  end loop;
  foreach item in array array['copy','download','share','editor_open'] loop
    begin
      perform public.passport_event(item);
      raise exception 'Unauthenticated action accepted';
    exception when insufficient_privilege then
      if sqlerrm<>'owner_required' then raise; end if;
    end;
  end loop;
  if private.directory_card(null) is not null or exists (
    select from (select id from private.directory_members where listed order by id limit 24) m
    join public.gaming_passports p on p.id=m.id
    cross join lateral (select private.directory_card(m.id) as card) c
    where c.card->'moonlit' is distinct from to_jsonb(coalesce(p.scene_config->>'themeId'='theme.obsidian-pulse',false))
      or c.card - array['avatarUrl','backgroundId','avatarFrameId','gameTitles','moonlit'] <> '{}'::jsonb
  ) then raise exception 'Invalid public card'; end if;
end;
$check_entry$;`;
  const id = createHash('sha256').update(body).digest('hex');
  if (validatedId !== undefined) assert.equal(validatedId,id,'Rehearse the current SQL first');
  const marker = 'TN_ROLLBACK_' + id;
  const stop = validatedId === undefined ? "raise exception '"+marker+"' using errcode='Z0002';" : '';
  return {id,marker,name:'passport_entry_metrics_and_directory_portrait',
    query:`do $tn_entry$\nbegin\n${body}\n${stop}\nend;\n$tn_entry$;`};
}
