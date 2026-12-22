-- The original ACL statements ran after postgres lost the owning role.
-- On a non-superuser Supabase database they emitted warnings without changing ACLs.
do $$
declare
  needs_owner boolean := not pg_has_role(current_user,'passport_refresh_executor','USAGE');
  previous_membership jsonb;
  fn regprocedure;
begin
  if needs_owner then
    -- PostgreSQL 17 gives a role creator ADMIN without INHERIT or SET.
    -- Keep the existing grant from the database administrator unchanged.
    select jsonb_agg(to_jsonb(m) order by m.grantor) into previous_membership
      from pg_auth_members m where m.roleid='passport_refresh_executor'::regrole
        and m.member=current_user::regrole;
    if not exists(select from pg_auth_members where roleid='passport_refresh_executor'::regrole
        and member=current_user::regrole and admin_option)
      or exists(select from pg_auth_members where roleid='passport_refresh_executor'::regrole
        and member=current_user::regrole and grantor=current_user::regrole) then
      raise exception 'refresh_owner_grant_requires_review';
    end if;
    grant passport_refresh_executor to current_user with inherit true, set false granted by current_user;
  end if;
  foreach fn in array array['private.claim_passport_refresh(text)'::regprocedure,
      'private.finish_passport_refresh(text,uuid,uuid,jsonb)'::regprocedure] loop
    execute format('revoke all on function %s from public,anon,authenticated',fn);
    execute format('grant execute on function %s to steam_passport_writer,osu_linking_writer',fn);
    if has_function_privilege('anon',fn,'EXECUTE') or has_function_privilege('authenticated',fn,'EXECUTE')
      or not has_function_privilege('steam_passport_writer',fn,'EXECUTE')
      or not has_function_privilege('osu_linking_writer',fn,'EXECUTE') then
      raise exception 'refresh_permission_mismatch';
    end if;
  end loop;
  if needs_owner then
    revoke passport_refresh_executor from current_user granted by current_user;
    if previous_membership is distinct from (select jsonb_agg(to_jsonb(m) order by m.grantor)
      from pg_auth_members m where m.roleid='passport_refresh_executor'::regrole
        and m.member=current_user::regrole) then
      raise exception 'refresh_membership_not_restored';
    end if;
  end if;
end;
$$;
