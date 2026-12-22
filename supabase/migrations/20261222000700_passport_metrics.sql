-- Anonymous, aggregate counters only. Never used to grant XP, rewards or positions.
create table private.passport_metrics (
  day date,
  event_name text,
  events bigint not null default 1,
  primary key(day,event_name)
);
alter table private.passport_metrics enable row level security;
revoke all on private.passport_metrics from public,anon,authenticated;
create function private.passport_event(event_name text) returns void
language plpgsql security definer set search_path='' as $$
begin
  if event_name is null or event_name not in ('visit','referral','directory_visit','editor_open','copy','download','share','empty_search')
    then raise exception 'invalid_event' using errcode='22023'; end if;
  if event_name in ('editor_open','copy','download','share') and not exists(
    select from public.gaming_passports p join auth.sessions s on p.owner_id=s.user_id
    where s.user_id=auth.uid() and s.id=(auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after>now())
      and p.status<>'suspended' and p.suspended_at is null and (event_name='editor_open' or (p.status='published' and p.publication_consent)))
    then raise exception 'owner_required' using errcode='42501'; end if;
  perform private.community_budget('metrics',60,1800);
  insert into private.passport_metrics as m(day,event_name) values((statement_timestamp() at time zone 'UTC')::date,$1)
    on conflict on constraint passport_metrics_pkey do update set events=m.events+1;
end;
$$;
create function public.passport_event(event_name text) returns void language sql security invoker set search_path='' as $$
 select private.passport_event(event_name);
$$;
revoke all on function private.passport_event(text),public.passport_event(text) from public,anon,authenticated;
grant execute on function private.passport_event(text),public.passport_event(text) to anon,authenticated;
notify pgrst,'reload schema';
