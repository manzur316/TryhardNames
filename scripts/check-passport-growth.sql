-- Administrative totals only. No individual results or public RPC.
-- The first production day is partial. Today's traffic is never mixed into
-- the last 7 / 28 complete UTC days. A missing denominator leaves a NULL rate.
-- Account and Passport cohorts describe the whole site. These figures depend
-- on current confirmation, deletion and publication, without linking visitors.
with clock as (
  select (statement_timestamp() at time zone 'UTC')::date as today,
    date '2026-12-23' as first_full_day
), periods as (
  select 'today_partial' as period, today as start_day, today+1 as end_day from clock
  union all
  select 'last_'||n||'_full_days', greatest(today-n,first_full_day), today
  from clock cross join (values (7),(28)) sizes(n) where today>first_full_day
), counts as (
  select p.period, p.start_day, p.end_day-p.start_day as days_covered,
    coalesce(sum(events) filter(where event_name='home_passport_seen'),0) as banner_views,
    coalesce(sum(events) filter(where event_name='home_passport_open'),0) as banner_opens,
    coalesce(sum(events) filter(where event_name='home_alias_used'),0) as alias_uses,
    coalesce(sum(events) filter(where event_name='home_players_open'),0) as players_clicks,
    coalesce(sum(events) filter(where event_name='nav_passport_open'),0) as nav_opens,
    coalesce(sum(events) filter(where event_name='referral'),0) as referral_visits,
    coalesce(sum(events) filter(where event_name='editor_open'),0) as referral_owner_opens
  from periods p left join private.passport_metrics m
    on m.day>=p.start_day and m.day<p.end_day
  group by p.period,p.start_day,p.end_day
), windows as (
  select period, start_day::timestamp at time zone 'UTC' as since,
    end_day::timestamp at time zone 'UTC' as until
  from periods
)
select counts.*, accounts.new_confirmed_accounts,
  passports.new_passports, passports.new_passports_now_published,
  round(100*banner_opens/nullif(banner_views,0),2) as opens_per_100_views,
  round(100*alias_uses/nullif(banner_opens,0),2) as uses_per_100_opens
from counts join windows w using (period)
cross join lateral (
  select count(*) as new_confirmed_accounts
  from auth.users
  where created_at >= w.since and created_at < w.until
    and confirmed_at is not null and deleted_at is null and is_anonymous is false
) accounts
cross join lateral (
  select count(*) as new_passports,
    count(*) filter (where status='published' and publication_consent is true
      and published_at is not null and suspended_at is null) as new_passports_now_published
  from public.gaming_passports
  where created_at >= w.since and created_at < w.until
) passports
order by days_covered,period;
