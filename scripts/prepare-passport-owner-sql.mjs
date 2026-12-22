import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

// Only a matching rehearsal hash removes the forced rollback. No user is
// impersonated. EXPLAIN without ANALYZE plans reads without fetching rows.
export async function prepareOwnerChecks(validatedId) {
  const source = new URL('../supabase/migrations/20261222145814_optimize_passport_owner_checks.sql', import.meta.url);
  const sql = (await readFile(source,'utf8')).replaceAll('\r\n','\n').trim();
  const body = `do $owner_history$
begin
  if (select count(*) from supabase_migrations.schema_migrations) <> 18
    or (select max(version) from supabase_migrations.schema_migrations) is distinct from '20261222144151'
  then raise exception 'Review migration history before applying'; end if;
end;
$owner_history$;
${sql}
do $verify_plans$
declare
  name text;
  plan json;
begin
  set local role authenticated;
  foreach name in array array['gaming_passports','linked_provider_accounts',
    'passport_featured_proofs','passport_visibility_settings','verified_proofs']
  loop
    if not row_security_active(format('public.%I',name)::regclass)
    then raise exception 'Expected active row security on %',name; end if;
    execute format('explain (format json) select owner_id from public.%I',name) into plan;
    if jsonb_path_exists(plan::jsonb,'$.** ? (@."Parent Relationship" == "InitPlan")') is not true
    then raise exception 'Expected owner lookup on %',name; end if;
  end loop;
  reset role;
end;
$verify_plans$;`;
  const id = createHash('sha256').update(body).digest('hex');
  if (validatedId !== undefined) assert.equal(validatedId,id,'Rehearse the current SQL first');
  const marker = 'TN_ROLLBACK_' + id;
  const stop = validatedId === undefined ? "raise exception '"+marker+"' using errcode='Z0002';" : '';
  return {id, marker, name:'optimize_passport_owner_checks',
    query:`do $tn_owner$\nbegin\n${body}\n${stop}\nend;\n$tn_owner$;`};
}
