-- Passport XP is participation, never provider skill. All source facts and dates are server-owned.
create table private.passport_progress (
  passport_id uuid primary key references public.gaming_passports(id) on delete cascade,
  first_verified timestamptz,
  early boolean not null default false,
  founder boolean not null default false,
  shared boolean not null default false,
  title_id text check (title_id in ('title_scout','title_veteran')),
  frame_id text check (frame_id='frame_aurora'),
  background_id text check (background_id='background_eclipse')
);
create unique index passport_only_founder on private.passport_progress(founder) where founder;
-- An operator must confirm the actual owner and an immutable provider link separately.
-- No public wrapper, alias lookup, sign-up trigger, or XP grant.
create function private.recognize_founder(verified_owner uuid,verified_link uuid) returns void
language plpgsql security invoker set search_path='' as $$
declare target uuid;
begin
  select p.id into target from public.gaming_passports p join public.linked_provider_accounts a
    on a.passport_id=p.id and a.owner_id=p.owner_id
    where p.owner_id=verified_owner and a.id=verified_link and p.suspended_at is null and p.status<>'suspended'
    and a.verified_at is not null and a.revoked_at is null and a.status in ('verified','stale')
    and a.provider in ('steam','roblox','osu','bungie') and nullif(a.metadata_safe->>'linkEpoch','') is not null
    for update of p;
  if not found then raise exception 'founder_evidence_required'; end if;
  insert into private.passport_progress(passport_id,founder) values(target,true)
    on conflict(passport_id) do update set founder=true;
end;
$$;
revoke all on function private.recognize_founder(uuid,uuid) from public,anon,authenticated;
create table private.passport_xp (
  passport_id uuid references private.passport_progress(passport_id) on delete cascade,
  event_key text not null,
  period date not null,
  xp integer not null check (xp between 1 and 100),
  earned_at timestamptz not null default statement_timestamp(),
  primary key(passport_id,event_key,period)
);
create index passport_xp_recent on private.passport_xp(earned_at,passport_id);
-- Last observed global placement on each UTC day the owner opens or syncs
-- a listed Passport. A row contains only the owner's score and position.
create table private.passport_positions (
  passport_id uuid references private.passport_progress(passport_id) on delete cascade,
  observed_on date not null,
  place bigint not null check(place>0),
  platforms integer not null check(platforms>0),
  primary key(passport_id,observed_on)
);
alter table private.passport_positions enable row level security;
revoke all on private.passport_positions from public,anon,authenticated;
-- Save voluntary participation when it happens. A later opt-out may hide a past
-- finish, but must never renumber other players in that closed month.
create table private.season_participation (
  month_start date not null,
  passport_id uuid references private.passport_progress(passport_id) on delete cascade,
  primary key(month_start,passport_id)
);
alter table private.season_participation enable row level security;
revoke all on private.season_participation from public,anon,authenticated;
create function private.withdraw_season() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  delete from private.season_participation where passport_id=old.passport_id
    and month_start=date_trunc('month',statement_timestamp() at time zone 'UTC')::date;
  return null;
end;
$$;
revoke all on function private.withdraw_season() from public,anon,authenticated;
create trigger withdraw_season after update of shared on private.passport_progress
  for each row when (old.shared and not new.shared) execute function private.withdraw_season();

create table private.passport_seasons (
  month_start date primary key,
  closed_at timestamptz not null default statement_timestamp()
);
create table private.passport_archive (
  month_start date references private.passport_seasons(month_start),
  passport_id uuid references private.passport_progress(passport_id) on delete cascade,
  xp integer not null check(xp>0),
  place bigint check(place>0),
  primary key(month_start,passport_id)
);
create index passport_archive_history on private.passport_archive(passport_id,month_start desc);
alter table private.passport_progress enable row level security;
alter table private.passport_xp enable row level security;
alter table private.passport_seasons enable row level security;
alter table private.passport_archive enable row level security;
revoke all on private.passport_progress, private.passport_xp, private.passport_seasons, private.passport_archive from public,anon,authenticated;

create function private.stop_progress_sharing() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' or not new.listed then
    delete from private.passport_positions where passport_id=old.passport_id;
    update private.passport_progress set shared=false where passport_id=old.passport_id and shared;
  end if;
  return null;
end;
$$;
create trigger stop_progress_sharing after delete or update of listed on private.passport_discovery
for each row execute function private.stop_progress_sharing();
revoke all on function private.stop_progress_sharing() from public,anon,authenticated;

create function private.passport_tier(points bigint) returns jsonb
language sql immutable strict set search_path='' as $$
  select jsonb_build_object('rank',tier,'nextRank',next_tier,'minXp',floor_xp,'nextXp',next_xp,'level',1+points/100,'xp',points)
  from (
    select *, lead(tier) over(order by floor_xp) next_tier, lead(floor_xp) over(order by floor_xp) next_xp
    from (values (0,'rookie'),(100,'bronze'),(250,'silver'),(500,'gold'),(900,'platinum'),
      (1500,'diamond'),(2400,'master'),(3600,'grandmaster'),(5400,'legend'),(8000,'immortal')) v(floor_xp,tier)
  ) t where floor_xp<=points order by floor_xp desc limit 1;
$$;
create function private.passport_rewards(points bigint) returns table(id text,label text,kind text,unlocked boolean)
language sql immutable strict set search_path='' as $$
  values ('title_scout','Scout','title',points>=100),('title_veteran','Veteran','title',points>=1500),
    ('frame_aurora','Aurora','frame',points>=250),('background_eclipse','Eclipse','background',points>=500),
    ('title_none','Default title','title',true),('frame_none','Base frame','frame',true),
    ('background_none','Base background','background',true);
$$;
create function private.passport_missions(today date) returns table(event_key text,kind text,amount integer,bucket date)
language sql immutable strict set search_path='' as $$
  values ('create','once',25,date '2000-01-01'),('complete','once',25,date '2000-01-01'),
    ('publish','once',50,date '2000-01-01'),('verify_steam','once',50,date '2000-01-01'),
    ('verify_osu','once',50,date '2000-01-01'),('verify_roblox','once',50,date '2000-01-01'),
    ('verify_bungie','once',50,date '2000-01-01'),('check_in','day',10,today),
    ('weekly','week',30,date_trunc('week',today::timestamp)::date),
    ('season','month',75,date_trunc('month',today::timestamp)::date);
$$;
revoke all on function private.passport_tier(bigint),private.passport_rewards(bigint),private.passport_missions(date) from public,anon,authenticated;

-- Called on demand. The month key serializes competing first requests, without a scheduled service.
create function private.close_passport_seasons() returns void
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
revoke all on function private.close_passport_seasons() from public,anon,authenticated;

-- Never join personal verification events into the public projection.
create function private.passport_progress_data(pid uuid,is_owner boolean) returns jsonb
language sql stable security invoker set search_path='' as $$
  with current_period as (
    select date_trunc('month',statement_timestamp() at time zone 'UTC') as start_utc
  ), totals as (
    select coalesce(sum(xp),0) as points,
      coalesce(sum(xp) filter(where event_key in ('weekly','season','check_in')
        and earned_at>=(start_utc at time zone 'UTC')),0) as monthly
    from private.passport_xp cross join current_period where passport_id=pid
  )
  select private.passport_tier(points)||jsonb_build_object(
    'shared',p.shared,
    'title',(select label from private.passport_rewards(points) where id=p.title_id and unlocked),
    'cosmetic',jsonb_build_object('frame',p.frame_id,'background',p.background_id),
    'badges',array_remove(array[case when p.founder then 'founder' end,
      case when p.early then 'early_adopter' end,case when points>=500 then 'collector' end],null)
      ||array(select 'season_'||to_char(period,'YYYY-MM') from private.passport_xp where passport_id=pid and event_key='season' order by period desc),
    'season',jsonb_build_object('id',to_char(start_utc,'YYYY-MM'),'xp',monthly,'endsAt',(start_utc+interval '1 month') at time zone 'UTC'),
    'history',coalesce((select jsonb_agg(jsonb_build_object('key',event_key,'xp',xp,'at',
        case when is_owner then earned_at else date_trunc('day',earned_at,'UTC') end) order by earned_at desc,event_key)
      from (select event_key,xp,earned_at from private.passport_xp where passport_id=pid
        and (is_owner or event_key in ('weekly','season','check_in')) order by earned_at desc,event_key
        limit (case when is_owner then 100 else 5 end)) h),'[]'::jsonb),
    'archive',coalesce((select jsonb_agg(jsonb_build_object('id',to_char(month_start,'YYYY-MM'),'xp',xp,'rank',place) order by month_start desc)
      from private.passport_archive where passport_id=pid and (is_owner or place is not null)),'[]'::jsonb))
  from private.passport_progress p cross join current_period cross join totals
  where p.passport_id=pid and (is_owner or (p.shared and exists(select from private.directory_members where id=pid and listed)));
$$;
revoke all on function private.passport_progress_data(uuid,boolean) from public,anon,authenticated;

-- Restricted owner session. Re-read provider proofs on every sync. No mutable alias or link ID is a reward key.
create function private.passport_progress_action(p_id uuid,p_action text,p_value text) returns jsonb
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
create function public.passport_progress_action(p_id uuid,p_action text default 'sync',p_value text default '') returns jsonb
language sql security invoker set search_path='' as $$
  select private.passport_progress_action(p_id,p_action,p_value);
$$;
revoke all on function public.passport_progress_action(uuid,text,text),private.passport_progress_action(uuid,text,text) from public,anon,authenticated;
grant execute on function public.passport_progress_action(uuid,text,text),private.passport_progress_action(uuid,text,text) to authenticated;
