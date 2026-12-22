// Assemble the managed migration. This module does not connect to Postgres.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

export async function prepareArchiveMigration(validatedId) {
  const sql = (await readFile('supabase/migrations/20261223000200_community_season_archive.sql', 'utf8')).replaceAll('\r\n','\n').trim();
  assert(!/^(?:begin|commit|rollback);|\$tn_archive\$/im.test(sql));
  // Compare the installed bodies with the four functions in the original release.
  const body = `set local lock_timeout='2s';
set local statement_timeout='20s';
if current_user<>'postgres' or auth.uid() is not null
   or (select count(*) from supabase_migrations.schema_migrations)<>15
   or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222050852'
   or to_regprocedure('private.season_write_month()') is not null
   or (select jsonb_object_agg(proname,md5(prosrc)) from pg_proc
     where pronamespace='private'::regnamespace and proname in
       ('withdraw_season','close_passport_seasons','passport_progress_action','discover_players'))
     is distinct from '{"withdraw_season":"79b14d3ea4bb26f763fe625a8f27b917",
        "close_passport_seasons":"18561d84e4237e6435fa332cfcfb24b0",
        "passport_progress_action":"bf96d4777af631e6e2e6e1001baac708",
        "discover_players":"82f80743e8eea23a0a1e59d035259ed0"}'::jsonb
   then raise exception 'Unexpected season baseline'; end if;
${sql}
do $archive_checks$
declare role_name text; board text; payload jsonb;
begin
  if (select count(*) from pg_trigger where tgfoid='private.reconcile_season_entry()'::regprocedure
    and tgdeferrable and tginitdeferred and tgenabled='O')<>3 then raise exception 'Missing eligibility trigger'; end if;
  foreach role_name in array array['anon','authenticated'] loop
    if has_function_privilege(role_name,'private.season_write_month()','execute')
      or has_function_privilege(role_name,'private.reconcile_season_entry()','execute')
      or has_function_privilege(role_name,'private.withdraw_season()','execute')
      or has_function_privilege(role_name,'private.close_passport_seasons()','execute')
      or not has_function_privilege(role_name,'public.discover_players(text,text,text,integer)','execute')
      or not has_function_privilege(role_name,'private.discover_players(text,text,text,integer)','execute')
      or has_function_privilege(role_name,'private.passport_progress_action(uuid,text,text)','execute')<>(role_name='authenticated')
      or has_table_privilege(role_name,'private.passport_archive','select,insert,update,delete')
      then raise exception 'Unexpected access to season data'; end if;
  end loop;
  begin
    if private.season_write_month()<>date_trunc('month',clock_timestamp() at time zone 'UTC')::date
      then raise exception 'Wrong UTC month'; end if;
    begin
      perform private.passport_progress_action(null,'check_in','');
      raise exception 'Accepted anonymous progress';
    exception when insufficient_privilege then
      if sqlerrm<>'sign_in_required' then raise; end if;
    end;
    foreach board in array array['archive:2026-13','archive:2026-1','archive:0000-01','archive:','archive:2026-01-01'] loop
      begin
        perform public.discover_players(board);
        raise exception 'Accepted invalid season';
      exception when invalid_parameter_value then
        if sqlerrm<>'invalid_request' then raise; end if;
      end;
    end loop;
    foreach board in array array['recent','featured','rank','platform_rank','xp','monthly','weekly','season','following',
      'popular','trending','rising','archive','archive:2001-01','archive:9999-12'] loop
      payload:=public.discover_players(board,'',case when board='platform_rank' then 'steam' else '' end,0);
      if jsonb_typeof(payload->'players') is distinct from 'array' or payload->'me' is distinct from 'null'::jsonb
         or exists(select from jsonb_array_elements(payload->'players') a where a ?| array['owner_id','id','passport_id','history','email'])
         or (board='following' and payload->>'total'<>'0') then raise exception 'Unsafe projection %',board; end if;
      if board like 'archive%' then
        if jsonb_typeof(payload->'seasons') is distinct from 'array' or not (payload ? 'season')
           or exists(select from jsonb_array_elements_text(payload->'seasons') a
             where a>=to_char(statement_timestamp() at time zone 'UTC','YYYY-MM'))
           or (board='archive' and (payload->>'season') is distinct from (payload->'seasons'->>0))
           or (board<>'archive' and (payload->>'season' is distinct from substr(board,9) or payload->>'total'<>'0'))
           then raise exception 'Unexpected archive %',board; end if;
      elsif payload ? 'seasons' then raise exception 'Unrelated archive data'; end if;
    end loop;
    -- Undo all effects from the verification reads, even on the final release.
    raise exception 'Discard checks' using errcode='Z0001';
  exception when sqlstate 'Z0001' then null; end;
end;
$archive_checks$;`;
  const id = createHash('sha256').update(body).digest('hex');
  if (validatedId !== undefined) assert.equal(validatedId,id,'Revalidate the archive package');
  const marker = 'TN_ROLLBACK_' + id;
  const stop = validatedId === undefined ? "raise exception '" + marker + "' using errcode='Z0002';" : '';
  return { id, marker, name: 'community_season_archive',
    query: `do $tn_archive$\nbegin\n${body}\n${stop}\nend;\n$tn_archive$;` };
}
