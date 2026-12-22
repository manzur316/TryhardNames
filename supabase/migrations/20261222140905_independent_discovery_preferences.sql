-- A missing key preserves the latest value, even if another tab has changed
-- the other permission since the dialog opened. Never trust a cached sibling.
create function private.discovery_selection(
  old_listed boolean, old_searchable boolean, new_listed boolean, new_searchable boolean
) returns table(listed boolean, searchable boolean, enabling boolean)
language sql immutable security invoker set search_path='' as $$
  select coalesce(new_listed,old_listed,false),coalesce(new_searchable,old_searchable,false),
    (new_listed is true and old_listed is not true) or (new_searchable is true and old_searchable is not true);
$$;
revoke all on function private.discovery_selection(boolean,boolean,boolean,boolean) from public,anon,authenticated;

-- Keep the existing public invoker's defaults, two-key calls and EXECUTE grants.
create or replace function private.discovery_preferences(p_id uuid, p_listed boolean, p_searchable boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pref private.passport_discovery;
  choice record;
begin
  if not exists (select 1 from auth.sessions where user_id=auth.uid()
    and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now()))
    then raise exception 'sign_in_required' using errcode='42501'; end if;
  -- Publication, consent changes and suspension serialize on this same row.
  perform 1 from public.gaming_passports where id=p_id and owner_id=auth.uid()
    and status='published' and publication_consent and suspended_at is null and published_at is not null for update;
  if not found then raise exception 'published_owner_required' using errcode='42501'; end if;
  select * into pref from private.passport_discovery where passport_id=p_id;
  select * into choice from private.discovery_selection(pref.listed,pref.searchable,p_listed,p_searchable);
  if choice.enabling then perform private.community_budget('opt_in',8,600); end if;
  if choice.listed<>coalesce(pref.listed,false) then
    -- Only a real change in listing may run the listing withdrawal triggers.
    insert into private.passport_discovery as d (passport_id,listed,searchable,listed_at)
      values(p_id,choice.listed,choice.searchable,case when choice.listed then now() end)
    on conflict (passport_id) do update set listed=excluded.listed,searchable=excluded.searchable,
      listed_at=coalesce(d.listed_at,excluded.listed_at);
  elsif choice.searchable<>coalesce(pref.searchable,false) then
    insert into private.passport_discovery (passport_id,listed,searchable)
      values(p_id,choice.listed,choice.searchable)
    on conflict (passport_id) do update set searchable=excluded.searchable;
  end if;
  return jsonb_build_object('listed',choice.listed,'searchable',choice.searchable);
end;
$$;
