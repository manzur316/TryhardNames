-- Aggregate production observations for operators. One read-only statement.
-- Features become testable at different times. An available example does not
-- prove a workflow. Do not use this result as a public endpoint or analytics.
with utc as (
  select date_trunc('month',statement_timestamp() at time zone 'UTC')::date as month_start
), eligible as materialized (
  select p.id,coalesce(d.listed,false) as listed,coalesce(d.searchable,false) as searchable,
    count(distinct l.provider) as platforms
  from public.gaming_passports p
  join private.directory_links l on l.passport_id=p.id
  left join private.passport_discovery d on d.passport_id=p.id
  group by p.id,d.listed,d.searchable
), live as materialized (
  select id,listed,searchable,cardinality(providers) as platforms from private.directory_members
), participants as (
  select distinct x.passport_id
  from private.passport_xp x join private.passport_progress p on p.passport_id=x.passport_id
  join live l on l.id=p.passport_id cross join utc
  where l.listed and p.shared and x.event_key='check_in' and x.period>=utc.month_start
    and x.period<(utc.month_start+interval '1 month')::date
), entered as (
  select s.passport_id from private.season_participation s join utc on s.month_start=utc.month_start
), social as (
  select p.passport_id from private.social_preferences p join live l on l.id=p.passport_id and l.listed
)
select
  jsonb_build_object(
    'directory_matches_permissions',not exists(
      select from (select * from eligible where listed or searchable) e full join live l using(id)
      where (e.listed,e.searchable,e.platforms) is distinct from (l.listed,l.searchable,l.platforms)),
    'season_matches_eligibility',not exists(
      select from participants p full join entered e using(passport_id)
      where p.passport_id is null or e.passport_id is null),
    'no_early_closures',not exists(
      select from private.passport_seasons s cross join utc where s.month_start>=utc.month_start),
    'no_public_progress_without_listing',not exists(
      select from private.passport_progress p left join private.passport_discovery d using(passport_id)
      where p.shared and d.listed is not true),
    'no_membership_without_listing',not exists(
      select from private.social_preferences p left join private.passport_discovery d using(passport_id)
      where d.listed is not true),
    'blocks_separate_players',not exists(
      select from private.social_blocks b where
        exists(select from private.social_follows f where (f.viewer_id,f.target_id) in
          ((b.viewer_id,b.target_id),(b.target_id,b.viewer_id)))
        or exists(select from private.social_challenges c where (c.sender,c.recipient) in
          ((b.viewer_id,b.target_id),(b.target_id,b.viewer_id)))
        or exists(select from private.social_notices n where (n.actor,n.recipient) in
          ((b.viewer_id,b.target_id),(b.target_id,b.viewer_id))))
  ) as consistency,
  jsonb_build_object(
    'link_only',exists(select from eligible where not listed and not searchable),
    'listed_only',exists(select from eligible where listed and not searchable),
    'search_only',exists(select from eligible where not listed and searchable),
    'both_permissions',exists(select from eligible where listed and searchable),
    'two_public_players',exists(select from live where listed offset 1),
    'verified_tie',exists(select from live where listed group by platforms having count(*)>1),
    'second_player_page',exists(select from live where listed offset 24),
    'sitemap_partition',exists(select from live where searchable offset 1000),
    'rank_history',exists(select from private.passport_positions group by passport_id having count(*)>1),
    'two_social_members',exists(select from social offset 1),
    'mutual_follow',exists(select from private.social_follows f join social a on a.passport_id=f.viewer_id
      join social b on b.passport_id=f.target_id join private.social_follows r
      on r.viewer_id=f.target_id and r.target_id=f.viewer_id),
    'team_challenge',exists(select from private.social_challenges),
    'moderation_case',exists(select from public.public_profile_reports),
    'weekly_mission',exists(select from private.passport_xp where event_key='weekly'),
    'season_mission',exists(select from private.passport_xp where event_key='season'),
    'closed_month',exists(select from private.passport_seasons),
    'public_archive',exists(select from private.passport_archive a join live l on l.id=a.passport_id
      join private.passport_progress p on p.passport_id=l.id where l.listed and p.shared and a.place is not null),
    'month_selection',exists(select from private.passport_seasons offset 1)
  ) as examples;
