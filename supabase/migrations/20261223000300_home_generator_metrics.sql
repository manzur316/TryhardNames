-- Extend the existing aggregate counters. Preserve the owner checks, existing
-- event totals and rate limit. Do not store the generated text or an actor ID.
create or replace function private.passport_event(event_name text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if event_name is null or event_name not in ('visit','referral','directory_visit','editor_open','copy','download','share','empty_search',
    'home_passport_seen','home_passport_open','home_alias_used','home_players_open','nav_passport_open',
    'home_generate','home_copy','home_save','home_generate_start','home_copy_after_generate',
    'home_save_after_copy','home_passport_after_save','nav_passport_after_save')
    then raise exception 'invalid_event' using errcode='22023'; end if;
  if event_name in ('editor_open','copy','download','share') and not exists(
    select from public.gaming_passports p join auth.sessions s on p.owner_id=s.user_id
    where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now())
      and p.status<>'suspended' and p.suspended_at is null and (event_name='editor_open' or (p.status='published' and p.publication_consent)))
    then raise exception 'owner_required' using errcode='42501'; end if;
  perform private.community_budget('metrics',60,1800);
  -- A milestone includes the corresponding action. Count both or neither.
  insert into private.passport_metrics as m(day,event_name)
    select (statement_timestamp() at time zone 'UTC')::date, label
    from unnest(array[$1, case $1
      when 'home_generate_start' then 'home_generate'
      when 'home_copy_after_generate' then 'home_copy'
      when 'home_save_after_copy' then 'home_save'
      when 'home_passport_after_save' then 'home_passport_open'
      when 'nav_passport_after_save' then 'nav_passport_open'
    end]) as labels(label)
    where label is not null
    on conflict on constraint passport_metrics_pkey do update set events=m.events+1;
end;
$$;
