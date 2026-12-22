-- Sharing a link does not imply consent to listing or search engine indexing.
create table private.passport_discovery (
  passport_id uuid primary key references public.gaming_passports(id) on delete cascade,
  listed boolean not null,
  searchable boolean not null,
  listed_at timestamptz
);
alter table private.passport_discovery enable row level security;
revoke all on private.passport_discovery from public, anon, authenticated;

create function private.clear_passport_discovery() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from private.passport_discovery where passport_id = old.id;
  return new;
end;
$$;
revoke all on function private.clear_passport_discovery() from public, anon, authenticated;
create trigger clear_passport_discovery after update on public.gaming_passports
for each row when (new.status is distinct from 'published' or new.publication_consent is not true
  or new.suspended_at is not null or old.slug is distinct from new.slug or old.owner_id is distinct from new.owner_id)
execute function private.clear_passport_discovery();

-- Bound work even for direct PostgREST calls. The aggregate ceiling is independent
-- of client headers. Anonymous hints are only used to subdivide that budget.
create table private.community_limits (
  bucket text primary key,
  window_start timestamptz not null,
  hits integer not null
);
alter table private.community_limits enable row level security;
revoke all on private.community_limits from public, anon, authenticated;

create function private.community_budget(action text, per_minute integer, ceiling integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
  stamp timestamptz := date_trunc('minute',clock_timestamp());
  headers jsonb := coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb;
  actor text := coalesce(auth.uid()::text, 'guest:' || coalesce(headers->>'cf-connecting-ip',headers->>'x-real-ip','shared'));
  counter integer;
  k text;
begin
  -- Check actor first so rejected requests do not consume shared capacity.
  foreach k in array array[action || ':' || md5(stamp::text || actor),action] loop
    insert into private.community_limits as b values (k,stamp,1)
    on conflict(bucket) do update set window_start=stamp,
      hits=case when b.window_start=stamp then b.hits+1 else 1 end
    returning hits into counter;
    if counter > (case when k=action then ceiling else per_minute end) then
      raise exception 'community_rate_limited' using errcode='PT429';
    end if;
  end loop;
  if counter=1 then delete from private.community_limits where window_start < stamp - interval '5 minutes'; end if;
end;
$$;
revoke all on function private.community_budget(text,integer,integer) from public,anon,authenticated;

create function private.discovery_preferences(p_id uuid, p_listed boolean, p_searchable boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare pref private.passport_discovery;
begin
  if not exists (select 1 from auth.sessions where user_id = auth.uid()
    and id = (auth.jwt()->>'session_id')::uuid and (not_after is null or not_after > now()))
    then raise exception 'sign_in_required' using errcode='42501'; end if;
  perform 1 from public.gaming_passports where id=p_id and owner_id=auth.uid()
    and status='published' and publication_consent and suspended_at is null and published_at is not null for update;
  if not found then raise exception 'published_owner_required' using errcode='42501'; end if;
  if p_listed is not null and p_searchable is not null then
    -- Never throttle withdrawal. Re-enabling a listing keeps its original position.
    if (p_listed or p_searchable) and not exists (
      select 1 from private.passport_discovery where passport_id=p_id
        and (listed or not p_listed) and (searchable or not p_searchable)
    ) then perform private.community_budget('opt_in',8,600); end if;
    insert into private.passport_discovery as d values (p_id,p_listed,p_searchable,case when p_listed then now() end)
    on conflict (passport_id) do update set listed=p_listed, searchable=p_searchable,
      listed_at=case when p_listed then coalesce(d.listed_at,now()) else d.listed_at end;
  end if;
  select * into pref from private.passport_discovery where passport_id=p_id;
  return jsonb_build_object('listed',coalesce(pref.listed,false),'searchable',coalesce(pref.searchable,false));
end;
$$;
create function public.discovery_preferences(p_id uuid, p_listed boolean default null, p_searchable boolean default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.discovery_preferences(p_id,p_listed,p_searchable);
$$;
revoke all on function private.discovery_preferences(uuid,boolean,boolean), public.discovery_preferences(uuid,boolean,boolean) from public,anon;
grant execute on function private.discovery_preferences(uuid,boolean,boolean), public.discovery_preferences(uuid,boolean,boolean) to authenticated;

-- Reuse the publication gate, including provider revocation and link epoch checks.
create function private.discover_players(mode text, term text, platform text, page_no integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare result jsonb; profile jsonb; batch integer := case when mode='sitemap' then 1000 else 24 end;
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  if mode is null or term is null or length(term)>65 or platform is null or platform not in ('','osu','bungie','roblox','steam')
    then raise exception 'invalid_request' using errcode='22023'; end if;
  if mode='profile' then
    perform private.community_budget('preview',240,2400);
    profile := private.read_public_passport(term);
    if profile is null then return null; end if;
    if jsonb_array_length(profile->'games') > 0 and exists (
      select 1 from private.passport_discovery d join public.gaming_passports p on p.id=d.passport_id
      where p.slug=term and d.searchable and btrim(p.alias)<>''
    ) then
      return jsonb_build_object('indexable',true,'alias',profile->>'alias','slug',profile->>'slug','bio',profile->>'bio',
        'platforms',(select count(distinct g->>'provider') from jsonb_array_elements(profile->'games') g));
    end if;
    return '{"indexable":false}'::jsonb;
  end if;
  if mode not in ('recent','rank','sitemap') or page_no is null or page_no < 0 or page_no > 100000 then
    raise exception 'invalid_request'; end if;
  perform private.community_budget('browse',90,1200);
  with candidates as materialized (
    select p.slug,p.alias,d.listed_at,p.owner_id=auth.uid() as mine,
      private.read_public_passport(p.slug) as projection
    from private.passport_discovery d join public.gaming_passports p on p.id=d.passport_id
    where btrim(p.alias)<>'' and case when mode='sitemap' then d.searchable else d.listed end
  ), eligible as (
    select slug,alias,listed_at,mine,array(select distinct g->>'provider'
      from jsonb_array_elements(projection->'games') g order by 1) as providers
    from candidates where jsonb_array_length(projection->'games') > 0
  ), ranked as materialized (
    select *,rank() over(order by cardinality(providers) desc) as position
    from eligible
  ), matches as (
    select *,row_number() over(order by case when mode='rank' then position end,
      case when mode='recent' then listed_at end desc,slug) as seq
    from ranked where mode='sitemap' or (
      (platform='' or platform=any(providers)) and
      strpos(lower(slug||' '||alias),lower(left(trim(term),64)))>0)
  )
  select jsonb_build_object('total',count(*),
    'me',case when mode<>'sitemap' then (select jsonb_build_object('slug',slug,'rank',position) from ranked where mine order by position,slug limit 1) end,
    'players',coalesce(jsonb_agg(case when mode='sitemap' then to_jsonb(slug)
      else jsonb_build_object('slug',slug,'alias',alias,'providers',providers,'rank',position) end order by seq)
      filter(where seq>page_no*batch and seq<=(page_no+1)*batch),'[]'::jsonb))
  into result from matches;
  return result;
end;
$$;
create function public.discover_players(mode text, term text default '', platform text default '', page_no integer default 0)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.discover_players(mode,term,platform,page_no);
$$;
revoke all on function private.discover_players(text,text,text,integer), public.discover_players(text,text,text,integer) from public;
grant execute on function private.discover_players(text,text,text,integer), public.discover_players(text,text,text,integer) to anon, authenticated;
notify pgrst, 'reload schema';
