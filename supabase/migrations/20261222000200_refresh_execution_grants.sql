-- The original ACL statements ran after postgres lost the owning role.
-- On a non-superuser Supabase database they emitted warnings without changing ACLs.
do $$
declare
  already_member boolean := pg_has_role(current_user,'passport_refresh_executor','MEMBER');
  fn regprocedure;
begin
  if not already_member then
    execute format('grant passport_refresh_executor to %I',current_user);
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
  if not already_member then
    execute format('revoke passport_refresh_executor from %I',current_user);
  end if;
end;
$$;
