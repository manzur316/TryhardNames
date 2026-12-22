// Managed follow-up to the December community release. Never executes SQL.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const files = ['20261223000000_saved_names_owner_sync.sql', '20261223000100_community_lookup_keys.sql'];
export async function prepareSavedNamesMigration(validatedId) {
  const changes = await Promise.all(files.map(async file => {
    const sql = (await readFile('supabase/migrations/' + file, 'utf8')).replaceAll('\r\n', '\n').trim();
    assert(!/^(?:begin|commit|rollback);|\$tn_update\$/im.test(sql));
    return '-- ' + file + '\n' + sql;
  }));
  const body = `set local lock_timeout='2s';
set local statement_timeout='20s';
if current_user <> 'postgres' or auth.uid() is not null
   or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222050558'
   or (select count(*) from supabase_migrations.schema_migrations) <> 14
   or to_regclass('public.saved_names') is not null or to_regclass('public.account_saved_names') is not null
   or to_regclass('private.passport_discovery') is null
   then raise exception 'Unexpected account schema'; end if;
${changes.join('\n')}
if not (select relrowsecurity from pg_class where oid='public.account_saved_names'::regclass)
   or (select count(*) from pg_policy where polrelid='public.account_saved_names'::regclass)<>4
   or has_table_privilege('anon','public.account_saved_names','select,insert,update,delete')
   or has_any_column_privilege('anon','public.account_saved_names','select,insert,update')
   or has_column_privilege('authenticated','public.account_saved_names','owner_id','update')
   or not has_table_privilege('authenticated','public.account_saved_names','select')
   or not has_table_privilege('authenticated','public.account_saved_names','delete')
   or not has_column_privilege('authenticated','public.account_saved_names','name','insert')
   or not has_column_privilege('authenticated','public.account_saved_names','name','update')
   or exists(select from public.account_saved_names)
   or not exists(select from pg_index where indrelid='private.social_challenges'::regclass and indisprimary)
   or to_regclass('private.season_participation_passport') is null
   then raise exception 'Account privacy or key verification failed'; end if;`;
  const id = createHash('sha256').update(body).digest('hex');
  if (validatedId !== undefined) assert.equal(validatedId, id, 'Revalidate the saved names package');
  const marker = 'TN_ROLLBACK_' + id;
  const stop = validatedId === undefined ? "raise exception '" + marker + "' using errcode='Z0002';" : '';
  return { id, marker, name: 'saved_names_owner_sync_and_lookup_keys',
    query: `do $tn_update$\nbegin\n${body}\n${stop}\nend;\n$tn_update$;` };
}
