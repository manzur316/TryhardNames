-- Only selected and still current links count. This relational subset avoids
-- building full Steam achievement JSON for everyone on every page.
create view private.directory_links with (security_invoker=true) as
select a.passport_id, a.provider, a.id as account_id, s.show_stats
from private.passport_public_accounts s
join public.linked_provider_accounts a on a.id=s.account_id and s.passport_id=a.passport_id
join public.gaming_passports p on p.id=a.passport_id and p.owner_id=a.owner_id
where p.status='published' and p.publication_consent and p.suspended_at is null
  and p.published_at is not null and p.slug is not null and btrim(p.alias)<>''
  and a.status in ('verified','stale') and a.verified_at is not null and a.revoked_at is null
  and s.link_epoch=a.metadata_safe->>'linkEpoch'
  and (a.provider, a.metadata_safe->>'normalizerVersion') in (
    ('steam','steam.identity.v1'),('osu','osu.private.v1'),
    ('bungie','bungie.identity.v1'),('roblox','roblox.identity.v1'));
revoke all on private.directory_links from public, anon, authenticated;

create function private.directory_games(pid uuid) returns text[]
language sql stable set search_path='' as $$
  select array(select distinct g->>'name'
    from private.directory_links l
    join public.linked_provider_accounts a on a.id=l.account_id
    cross join lateral jsonb_array_elements(private.public_steam_activity(
      a.metadata_safe->'snapshot',null)->'library'->'games') g
    where l.passport_id=pid and l.provider='steam' and l.show_stats order by 1);
$$;
revoke all on function private.directory_games(uuid) from public,anon,authenticated;

create view private.directory_members with (security_invoker=true) as
select p.id,p.owner_id,p.slug,p.alias,d.listed_at,d.listed,d.searchable,
  array_agg(distinct l.provider order by l.provider) as providers
from private.passport_discovery d
join public.gaming_passports p on p.id=d.passport_id
join private.directory_links l on l.passport_id=p.id
where d.listed or d.searchable
group by p.id,d.passport_id;
revoke all on private.directory_members from public,anon,authenticated;

create function private.directory_card(pid uuid) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object(
    'avatarUrl', case when avatar_url like 'https://%' then avatar_url end,
    'backgroundId',left(scene_config->>'backgroundId',64),
    'avatarFrameId',left(scene_config->>'avatarFrameId',64),
    'gameTitles',private.directory_games(pid))
  from public.gaming_passports where id=pid and status='published'
    and publication_consent and suspended_at is null;
$$;
revoke all on function private.directory_card(uuid) from public,anon,authenticated;

-- Keep profile previews subject to the same projection as /id/:slug.
create or replace function private.discover_players(mode text, term text, platform text, page_no integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb; profile jsonb; needle text := lower(btrim(term)); only_games boolean := left(term,5)='game:';
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  if mode is null or mode not in ('recent','rank','platform_rank','featured','sitemap','profile')
    or term is null or length(term)>(case when only_games then 105 else 65 end) or platform is null or platform not in ('','osu','bungie','roblox','steam')
    or (mode='platform_rank' and platform='') or page_no is null or page_no not between 0 and 100000
    then raise exception 'invalid_request' using errcode='22023'; end if;
  if mode='profile' then
    perform private.community_budget('preview',240,2400);
    profile := private.read_public_passport(term);
    if profile is null then return null; end if;
    if jsonb_array_length(profile->'games') > 0 and btrim(profile->>'alias')<>'' and exists (
      select 1 from private.passport_discovery d join public.gaming_passports p on p.id=d.passport_id
      where p.slug=term and d.searchable
    ) then
      return jsonb_build_object('indexable',true,'alias',profile->>'alias','slug',profile->>'slug','bio',profile->>'bio',
        'platforms',(select count(distinct g->>'provider') from jsonb_array_elements(profile->'games') g));
    end if;
    return '{"indexable":false}'::jsonb;
  end if;
  if only_games then needle := btrim(substr(needle,6)); end if;
  perform private.community_budget('browse',90,1200);
  if mode='sitemap' then
    with pages as (
      select slug,row_number() over(order by slug) as seq from private.directory_members where searchable
    )
    select jsonb_build_object('total',count(*),'players',coalesce(jsonb_agg(slug order by seq)
      filter(where seq>page_no*1000 and seq<=(page_no+1)*1000),'[]'::jsonb))
    into result from pages;
    return result;
  end if;
  with ranked as materialized (
    select id,slug,alias,listed_at,providers,owner_id=auth.uid() as mine,
      rank() over(order by cardinality(providers) desc) as position
    from private.directory_members
    where listed and (mode<>'platform_rank' or platform=any(providers))
  ), matches as (
    select *, row_number() over(order by case when mode<>'recent' then position end,
        case when mode='recent' then listed_at end desc,slug) as seq
    from ranked where (platform='' or platform=any(providers)) and (mode<>'featured' or position=1)
      and (needle='' or (not only_games and strpos(lower(slug||' '||alias),needle)>0) or
        ('steam'=any(providers) and strpos(lower(array_to_string(private.directory_games(id),' ')),needle)>0))
  )
  select jsonb_build_object('total',count(*),
    'me',(select jsonb_build_object('slug',slug,'rank',position) from ranked where mine),
    'players',coalesce(jsonb_agg(jsonb_build_object('slug',slug,'alias',alias,'providers',providers,'rank',position)
      || private.directory_card(id) order by seq)
      filter(where seq>page_no*24 and seq<=(page_no+1)*24),'[]'::jsonb))
  into result from matches;
  return result;
end;
$$;

-- A public report needs a real, still published target. Never trust a caller-supplied owner.
create function private.guard_community_report() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  perform private.community_budget('report',6,180);
  select p.id into new.target_passport_id from public.gaming_passports p where p.slug=new.public_slug
    and p.status='published' and p.publication_consent and p.suspended_at is null;
  if new.target_passport_id is null then raise exception 'unavailable'; end if;
  new.reporter_owner_id := auth.uid();
  if exists(select 1 from public.public_profile_reports r
    where r.target_passport_id=new.target_passport_id and r.category=new.category
      and r.reporter_owner_id is not distinct from new.reporter_owner_id and r.details=new.details
      and r.created_at>now()-interval '1 hour') then return null; end if;
  return new;
end;
$$;
revoke all on function private.guard_community_report() from public,anon,authenticated;
create trigger guard_community_report before insert on public.public_profile_reports
  for each row execute function private.guard_community_report();

-- Restricted operator workflow. Report volume never automatically suspends a user.
create function private.review_community_report(report_id uuid, decision text) returns void
language plpgsql security invoker set search_path='' as $$
declare target uuid;
begin
  if decision is null or decision not in ('reviewing','dismissed','resolved','suspend') then raise exception 'invalid_decision'; end if;
  update public.public_profile_reports set status=case when decision='suspend' then 'resolved' else decision end
    where id=report_id and status in ('new','reviewing') returning target_passport_id into target;
  if not found then raise exception 'report_unavailable'; end if;
  if decision='suspend' then
    update public.gaming_passports set suspended_at=now(),status='suspended',publication_consent=false where id=target;
  end if;
end;
$$;
revoke all on function private.review_community_report(uuid,text) from public,anon,authenticated;
notify pgrst,'reload schema';
