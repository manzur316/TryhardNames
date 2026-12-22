-- Reuse the original profile/sitemap projections. Keep this implementation internal.
alter function private.discover_players(text,text,text,integer) rename to directory_projection;
revoke all on function private.directory_projection(text,text,text,integer) from public,anon,authenticated;

create function private.discover_players(mode text,term text,platform text,page_no integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  viewer uuid;
  peer uuid;
  result jsonb;
  progress jsonb;
  needle text:=lower(btrim(term));
  only_games boolean:=left(term,5)='game:';
  base_board boolean:=mode in ('rank','platform_rank','recent','featured');
  this_month timestamp:=date_trunc('month',statement_timestamp() at time zone 'UTC');
  since timestamptz;
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  if mode is null or mode not in ('recent','featured','rank','platform_rank','xp','weekly','monthly','season',
     'trending','rising','following','popular','archive','sitemap','profile')
     or page_no is null or page_no not between 0 and 100000 or term is null or length(term)>(case when only_games then 105 else 65 end)
     or platform is null or platform not in ('','osu','roblox','bungie','steam') or (mode='platform_rank' and platform='')
    then raise exception 'invalid_request' using errcode='22023'; end if;
  if mode='sitemap' then return private.directory_projection(mode,term,platform,page_no); end if;
  if auth.uid() is not null then
    select id into viewer from public.gaming_passports where owner_id=auth.uid() and suspended_at is null and status<>'suspended'
      and exists(select from auth.sessions where user_id=auth.uid() and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now()));
  end if;
  if mode='profile' then
    result:=private.directory_projection(mode,term,platform,page_no);
    if result is null then return null; end if;
    select d.id into peer from private.directory_members d join private.passport_progress p on p.passport_id=d.id
      where d.slug=term and d.listed and p.shared;
    if peer is not null and not private.community_blocked(viewer,peer) then
      perform private.close_passport_seasons();
      progress:=private.passport_progress_data(peer,false);
      if progress is not null then result:=result||jsonb_build_object('progress',progress); end if;
    end if;
    return result;
  end if;
  perform private.community_budget('browse',90,1200);
  if mode='following' and viewer is null then return '{"total":0,"players":[],"me":null}'::jsonb; end if;
  if mode='archive' then perform private.close_passport_seasons(); end if;
  if only_games then needle:=btrim(substr(needle,6)); end if;
  since:=case mode
    when 'weekly' then date_trunc('week',statement_timestamp(),'UTC')
    when 'monthly' then this_month at time zone 'UTC'
    when 'season' then this_month at time zone 'UTC'
    when 'trending' then statement_timestamp()-interval '168 hours'
    when 'rising' then statement_timestamp()-interval '720 hours'
    else '-infinity'::timestamptz end;
  with members as materialized (
    select d.*,p.shared,p.first_verified,p.founder,p.early,p.frame_id,p.background_id
      from private.directory_members d left join private.passport_progress p on p.passport_id=d.id
      where d.listed and (mode<>'platform_rank' or platform=any(d.providers))
        and (mode<>'following' or d.id=viewer or exists(
          select from private.social_follows f where f.viewer_id=viewer and f.target_id=d.id))
  ), scores as (
    select x.passport_id,sum(x.xp) as amount from private.passport_xp x join members active on active.id=x.passport_id and active.shared
    where not base_board and mode not in ('archive','popular') and x.earned_at>=since
      and (mode<>'season' or x.event_key in ('check_in','weekly','season')) group by x.passport_id
  ), fans as (
    select f.target_id, count(*) as total from private.social_follows f join members a on a.id=f.viewer_id
      where mode='popular' group by f.target_id
  ), contestants as (
    select m.*,m.id=viewer as mine,
      case when base_board then cardinality(m.providers) when mode='popular' then fans.total
        when mode='archive' then ar.xp else s.amount end as score, ar.place
    from members m
      left join scores s on s.passport_id=m.id
      left join fans on fans.target_id=m.id
      left join private.passport_archive ar on ar.passport_id=m.id and mode='archive'
        and ar.month_start=(this_month-interval '1 month')::date
    where base_board or (mode='popular' and fans.total>0) or
      (m.shared and (mode<>'rising' or m.first_verified>=since)
        and (mode<>'archive' or ar.place is not null))
  ), ranked as materialized (
    select *,case when mode='archive' then place else rank() over(order by score desc) end as position
    from contestants where score>0
  ), matches as materialized (
    select *, row_number() over(order by case when mode<>'recent' then position end,
      case when mode='recent' then listed_at end desc,slug) as seq
    from ranked where (platform='' or platform=any(providers)) and (mode<>'featured' or position=1)
      and (viewer is null or not private.community_blocked(viewer,id))
      and (needle='' or (not only_games and strpos(lower(slug||' '||alias),needle)>0) or
        ('steam'=any(providers) and strpos(lower(array_to_string(private.directory_games(id),' ')),needle)>0))
  ), visible as (
    select m.*,case when m.shared then
      (select sum(x.xp) from private.passport_xp x where x.passport_id=m.id) end as lifetime
    from matches m where seq>page_no*24 and seq<=(page_no+1)*24
  )
  select jsonb_build_object('total',(select count(*) from matches),
    'me',(select jsonb_build_object('slug',slug,'rank',position) from ranked where mine),
    'players',coalesce(jsonb_agg(jsonb_build_object('slug',slug,'alias',alias,'providers',providers,
        'rank',position,'score',score) || private.directory_card(id)
      ||case when shared then jsonb_build_object(
        'passportRank',private.passport_tier(lifetime)->>'rank','cosmetic',jsonb_build_object('frame',frame_id,'background',background_id),
        'badges',array_remove(array[case when founder then 'founder' end,case when early then 'early_adopter' end,
          case when lifetime>=500 then 'collector' end],null)) else '{}'::jsonb end order by seq),'[]'::jsonb))
    into result from visible;
  return result;
end;
$$;
revoke all on function private.discover_players(text,text,text,integer) from public,anon,authenticated;
grant execute on function private.discover_players(text,text,text,integer) to anon,authenticated;
create or replace function public.discover_players(mode text,term text default '',platform text default '',page_no integer default 0)
returns jsonb language sql security invoker set search_path='' as $$
  select private.discover_players(mode,term,platform,page_no);
$$;
notify pgrst,'reload schema';
