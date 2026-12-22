-- Cache the session owner once per statement. Only the cost of evaluating
-- auth.uid() changes. Compare the catalog before and after while holding the
-- locks required by ALTER POLICY. Abort immediately if any table is busy.
do $owner_checks$
declare
  tables constant text[] := array[
    'gaming_passports','linked_provider_accounts','passport_featured_proofs',
    'passport_visibility_settings','verified_proofs'
  ];
  original jsonb;
  current_rules jsonb;
begin
  if (select provolatile from pg_proc where oid='auth.uid()'::regprocedure) is distinct from 's'
    or (select count(*) from pg_class where relnamespace='public'::regnamespace
      and relname=any(tables) and relkind='r' and relrowsecurity) <> 5
  then raise exception 'Expected stable uid and five RLS tables'; end if;

  lock table public.gaming_passports, public.linked_provider_accounts,
    public.passport_featured_proofs, public.passport_visibility_settings,
    public.verified_proofs in access exclusive mode nowait;
  for phase in 1..2 loop
    select jsonb_agg(jsonb_build_array(tablename,policyname,permissive,roles,cmd,
      qual,with_check) order by tablename,policyname)
    into current_rules
    from pg_policies where schemaname='public' and tablename=any(tables);

    if phase=2 then
      -- This checks the provider policies too, along with every USING,
      -- WITH CHECK, role, command and the private-draft creation conditions.
      if current_rules is distinct from
        replace(original::text,'auth.uid()','( SELECT auth.uid() AS uid)')::jsonb
      then raise exception 'Unexpected difference in Passport access rules'; end if;
      exit;
    end if;

    original := current_rules;
    if (select count(*) from pg_policies where schemaname='public' and tablename=any(tables)
      and roles='{authenticated}' and permissive='PERMISSIVE'
      and policyname=tablename||'_'||lower(cmd)||'_own'
      and (qual='(owner_id = auth.uid())' or with_check like '%owner_id = auth.uid()%')) <> 13
    then raise exception 'Review current Passport policies first'; end if;

    alter policy gaming_passports_select_own on public.gaming_passports
      using (owner_id = (select auth.uid()));
    alter policy gaming_passports_insert_own on public.gaming_passports
      with check (
        owner_id = (select auth.uid())
        and status = 'draft_private'
        and publication_consent is false
        and published_at is null
        and unpublished_at is null
        and suspended_at is null
      );
    alter policy gaming_passports_update_own on public.gaming_passports
      using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
    alter policy linked_provider_accounts_select_own on public.linked_provider_accounts
      using (owner_id = (select auth.uid()));
    alter policy verified_proofs_select_own on public.verified_proofs
      using (owner_id = (select auth.uid()));

    alter policy passport_featured_proofs_select_own on public.passport_featured_proofs
      using (owner_id = (select auth.uid()));
    alter policy passport_featured_proofs_insert_own on public.passport_featured_proofs
      with check (owner_id = (select auth.uid()));
    alter policy passport_featured_proofs_update_own on public.passport_featured_proofs
      using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
    alter policy passport_featured_proofs_delete_own on public.passport_featured_proofs
      using (owner_id = (select auth.uid()));

    alter policy passport_visibility_settings_select_own on public.passport_visibility_settings
      using (owner_id = (select auth.uid()));
    alter policy passport_visibility_settings_insert_own on public.passport_visibility_settings
      with check (owner_id = (select auth.uid()));
    alter policy passport_visibility_settings_update_own on public.passport_visibility_settings
      using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
    alter policy passport_visibility_settings_delete_own on public.passport_visibility_settings
      using (owner_id = (select auth.uid()));
  end loop;
end;
$owner_checks$;
