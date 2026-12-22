-- Use a distinct transaction lock for each UTC month. Normal progress writers
-- can run concurrently. Closing a month waits for writers admitted before
-- midnight. A blocked writer must check the calendar again before writing.
create function private.season_write_month() returns date
language plpgsql security invoker set search_path='' as $$
declare
  m date;
begin
  loop
    m:=date_trunc('month',clock_timestamp() at time zone 'UTC')::date;
    perform pg_advisory_xact_lock_shared(171223111,m-date '2000-01-01');
    exit when m=date_trunc('month',clock_timestamp() at time zone 'UTC')::date;
  end loop;
  return m;
end;
$$;
revoke all on function private.season_write_month() from public,anon,authenticated;

create or replace function private.withdraw_season() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  delete from private.season_participation where passport_id=old.passport_id
    and month_start=private.season_write_month();
  return null;
end;
$$;

create or replace function private.close_passport_seasons() returns void
language plpgsql security invoker set search_path='' as $$
declare
  current_month date := date_trunc('month',statement_timestamp() at time zone 'UTC')::date;
  first_month date;
  m date;
begin
  select coalesce((max(month_start)+interval '1 month')::date,
    (select date_trunc('month',min(earned_at) at time zone 'UTC')::date from private.passport_xp))
    into first_month from private.passport_seasons;
  m:=first_month;
  while m<current_month loop
    perform pg_advisory_xact_lock(171223111,m-date '2000-01-01');
    insert into private.passport_seasons(month_start) values(m) on conflict do nothing;
    if found then
      insert into private.passport_archive(month_start,passport_id,xp,place)
      with scores as (
        select x.passport_id,sum(x.xp) as points,
          (entry.passport_id is not null) as competing
        from private.passport_xp x
        left join private.season_participation entry on entry.passport_id=x.passport_id and entry.month_start=m
        where x.event_key in ('weekly','season','check_in') and x.earned_at >= (m::timestamp at time zone 'UTC')
          and x.earned_at < ((m+interval '1 month') at time zone 'UTC')
        group by x.passport_id,entry.passport_id
      ) select m,passport_id,points,case when competing then rank() over(partition by competing order by points desc) end from scores;
    end if;
    m:=(m+interval '1 month')::date;
  end loop;
end;
$$;

create or replace function private.passport_progress_action(p_id uuid,p_action text,p_value text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  today date:=(statement_timestamp() at time zone 'UTC')::date;
  member public.gaming_passports;
  providers text[];
  is_listed boolean;
  points bigint;
  reward_type text;
  days_week integer;
  days_month integer;
  played boolean;
  current_progress private.passport_progress;
  visible_count integer;
  current_place bigint;
  observations jsonb:='[]'::jsonb;
  output jsonb;
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  if auth.uid() is null or not exists(select from auth.sessions where user_id=auth.uid() and id=(auth.jwt()->>'session_id')::uuid
    and (not_after is null or not_after>now())) then raise exception 'sign_in_required' using errcode='42501'; end if;
  if p_action is null or p_action not in ('sync','check_in','equip','share','hide') or p_value is null or length(p_value)>40
    then raise exception 'invalid_action' using errcode='22023'; end if;
  if p_action<>'hide' then perform private.community_budget('progress',30,1000); end if;
  select * into member from public.gaming_passports where id=p_id and owner_id=auth.uid()
    and status<>'suspended' and suspended_at is null for update;
  if not found then raise exception 'owner_required' using errcode='42501'; end if;
  if p_action='hide' then
    update private.passport_progress set shared=false where passport_id=p_id and shared;
    return '{"shared":false}'::jsonb;
  end if;
  perform private.close_passport_seasons();
  insert into private.passport_progress(passport_id) values(p_id) on conflict do nothing;
  -- Serialize changes to the same Passport with the final publication check.
  perform 1 from private.passport_progress where passport_id=p_id for update;
  perform private.season_write_month();
  -- Use the same statement timestamp for period keys and earned_at (its default).
  -- A request that waited across midnight must retry with a fresh UTC day.
  if today<>(clock_timestamp() at time zone 'UTC')::date then
    raise exception 'utc_day_changed' using errcode='40001';
  end if;
  select exists(select from private.directory_members where id=p_id and listed) into is_listed;
  if p_action='share' and not is_listed then raise exception 'listing_required' using errcode='42501'; end if;
  if p_action='share' then
    update private.passport_progress set shared=true where passport_id=p_id;
  end if;
  providers:=array(select distinct a.provider from public.linked_provider_accounts a
    where a.passport_id=p_id and a.owner_id=auth.uid() and a.status in ('verified','stale')
      and a.verified_at is not null and a.revoked_at is null and nullif(a.metadata_safe->>'linkEpoch','') is not null
      and (a.provider,a.metadata_safe->>'normalizerVersion') in (('steam','steam.identity.v1'),('osu','osu.private.v1'),
        ('roblox','roblox.identity.v1'),('bungie','bungie.identity.v1')));
  played:=cardinality(providers)>0;
  if p_action='check_in' and not played then raise exception 'verification_required' using errcode='42501'; end if;
  if played and exists(select from private.passport_progress where passport_id=p_id and first_verified is null) then
    perform pg_advisory_xact_lock(171223110);
    update private.passport_progress set first_verified=statement_timestamp(),
      early=(select count(*)<100 from private.passport_progress where early)
      where passport_id=p_id and first_verified is null;
  end if;
  insert into private.passport_xp(passport_id,event_key,period,xp)
  select p_id,event_key,bucket,amount from private.passport_missions(today)
  where event_key='create' or (event_key='complete' and btrim(member.alias)<>'' and btrim(member.bio_short)<>'')
    or (event_key='publish' and exists(select from private.directory_links where passport_id=p_id))
    or (left(event_key,7)='verify_' and substr(event_key,8)=any(providers))
    or (event_key='check_in' and p_action='check_in')
  on conflict do nothing;
  select count(*) filter(where period>=date_trunc('week',today::timestamp)::date),
    count(*) filter(where period>=date_trunc('month',today::timestamp)::date)
    into days_week,days_month from private.passport_xp where passport_id=p_id and event_key='check_in'
    and period>=least(date_trunc('month',today::timestamp),date_trunc('week',today::timestamp))::date;
  insert into private.passport_xp(passport_id,event_key,period,xp)
  select p_id,event_key,bucket,amount from private.passport_missions(today)
    where (event_key='weekly' and days_week>=3) or (event_key='season' and days_month>=8)
    on conflict do nothing;
  select sum(xp) into points from private.passport_xp where passport_id=p_id;
  if p_action='equip' then
    select kind into reward_type from private.passport_rewards(points) where id=p_value and unlocked;
    if not found then raise exception 'reward_locked' using errcode='42501'; end if;
    update private.passport_progress set
      title_id=case when reward_type='title' then nullif(p_value,'title_none') else title_id end,
      frame_id=case when reward_type='frame' then nullif(p_value,'frame_none') else frame_id end,
      background_id=case when reward_type='background' then nullif(p_value,'background_none') else background_id end
    where passport_id=p_id;
  end if;
  select * into current_progress from private.passport_progress where passport_id=p_id;
  if days_month>0 and current_progress.shared and is_listed then
    insert into private.season_participation(month_start,passport_id)
      values(date_trunc('month',today::timestamp)::date,p_id) on conflict do nothing;
  end if;
  select count(distinct provider) into visible_count from private.directory_links where passport_id=p_id;
  if is_listed and visible_count>0 then
    -- The same competition ranking as discover_players('rank'): ties share
    -- a place, regardless of the viewer's filters or visible page.
    select 1+count(*) into current_place from private.directory_members
      where listed and cardinality(directory_members.providers)>visible_count;
    insert into private.passport_positions as previous(passport_id,observed_on,place,platforms)
      values(p_id,today,current_place,visible_count)
      on conflict(passport_id,observed_on) do update set place=excluded.place,platforms=excluded.platforms
      where (previous.place,previous.platforms) is distinct from (excluded.place,excluded.platforms);
    delete from private.passport_positions where passport_id=p_id and observed_on<today-29;
    select jsonb_agg(jsonb_build_object('day',observed_on,'rank',place,'platforms',platforms)
      order by observed_on desc) into observations from private.passport_positions where passport_id=p_id;
  end if;
  output:=private.passport_progress_data(p_id,true);
  return output||jsonb_build_object(
    'eligible',played,'weekDays',days_week,'seasonDays',days_month,'listed',is_listed,'shared',current_progress.shared,
    'platforms',visible_count,'position',current_place,'positionHistory',observations,
    'missions',(select jsonb_agg(jsonb_build_object('key',m.event_key,'xp',m.amount,'period',m.kind,'done',x.passport_id is not null))
      from private.passport_missions(today) m left join private.passport_xp x on x.passport_id=p_id and x.event_key=m.event_key and x.period=m.bucket),
    'rewards',(select jsonb_agg(jsonb_build_object('id',id,'label',label,'type',kind,'unlocked',unlocked)) from private.passport_rewards(points)));
end;
$$;

-- Publishing replaces the selection via DELETE then INSERT. Check its final
-- state at commit. A temporarily empty selection does not withdraw a player.
-- The progress flag is still the only opt-in. Do not touch closed entries.
create function private.reconcile_season_entry() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  pid uuid;
  m date;
begin
  if tg_table_name='gaming_passports' then
    pid:=new.id;
  elsif tg_op='DELETE' then
    pid:=old.passport_id;
  else
    pid:=new.passport_id;
  end if;
  perform 1 from private.passport_progress where passport_id=pid and shared for update;
  if not found then return null; end if;
  m:=private.season_write_month();
  if exists(select from private.directory_members where id=pid and listed) and exists(
    select from private.passport_xp where passport_id=pid and event_key='check_in'
      and period>=m and period<(m+interval '1 month')::date
  ) then
    insert into private.season_participation(month_start,passport_id) values(m,pid) on conflict do nothing;
  else
    delete from private.season_participation where month_start=m and passport_id=pid;
  end if;
  return null;
end;
$$;
revoke all on function private.reconcile_season_entry() from public,anon,authenticated;

create constraint trigger season_public_selection after insert or update or delete on private.passport_public_accounts
deferrable initially deferred for each row execute function private.reconcile_season_entry();
create constraint trigger season_public_proof after update on public.linked_provider_accounts
deferrable initially deferred for each row when (
  old.status is distinct from new.status or old.verified_at is distinct from new.verified_at
  or old.revoked_at is distinct from new.revoked_at or old.owner_id is distinct from new.owner_id
  or old.provider is distinct from new.provider or old.metadata_safe->>'linkEpoch' is distinct from new.metadata_safe->>'linkEpoch'
  or old.metadata_safe->>'normalizerVersion' is distinct from new.metadata_safe->>'normalizerVersion'
) execute function private.reconcile_season_entry();
create constraint trigger season_public_identity after update on public.gaming_passports
deferrable initially deferred for each row when (old.alias is distinct from new.alias)
execute function private.reconcile_season_entry();

create or replace function private.discover_players(mode text,term text,platform text,page_no integer)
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
  archive_month date;
  closed_months jsonb;
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  -- Preserve the public RPC signature and its grants for existing clients.
  if mode ~ '^archive:[1-9][0-9]{3}-(0[1-9]|1[0-2])$' then
    archive_month:=make_date(substr(mode,9,4)::int,substr(mode,14,2)::int,1);
    mode:='archive';
  end if;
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
  if mode='following' and not exists(
    select from private.social_preferences pref join private.directory_members self on self.id=pref.passport_id
    where self.id=viewer and self.listed
  ) then return '{"total":0,"players":[],"me":null}'::jsonb; end if;
  if mode='archive' then
    perform private.close_passport_seasons();
    select coalesce(archive_month,max(month_start)),
      coalesce(jsonb_agg(to_char(month_start,'YYYY-MM') order by month_start desc),'[]'::jsonb)
      into archive_month,closed_months from private.passport_seasons where month_start<this_month::date;
  end if;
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
        and ar.month_start=archive_month and archive_month<this_month::date
    where base_board or (mode='popular' and fans.total>0) or
      (m.shared and (mode<>'rising' or m.first_verified>=since)
        and (mode<>'season' or exists(select from private.season_participation e
          where e.passport_id=m.id and e.month_start=this_month::date))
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
  if mode='archive' then
    return result||jsonb_build_object('seasons',closed_months,'season',to_char(archive_month,'YYYY-MM'));
  end if;
  return result;
end;
$$;

notify pgrst,'reload schema';
