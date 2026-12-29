-- Count only published profiles. The daily browser token is scoped to one profile.
create table private.passport_view_days (
  passport_id uuid references public.gaming_passports(id) on delete cascade,
  day date,
  views bigint not null default 1 check (views > 0),
  primary key (passport_id, day)
);
create table private.passport_view_tokens (
  day date,
  passport_id uuid references public.gaming_passports(id) on delete cascade,
  token uuid,
  primary key (day, passport_id, token)
);
create index passport_view_tokens_profile on private.passport_view_tokens (passport_id);
alter table private.passport_view_days enable row level security;
alter table private.passport_view_tokens enable row level security;
revoke all on private.passport_view_days, private.passport_view_tokens from public, anon, authenticated;

create function private.passport_view_count(p_slug text, p_token uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  target uuid;
  own boolean;
  summary jsonb;
begin
  perform private.community_budget('profile_views', 60, 1800);
  select p.id, coalesce(p.owner_id = auth.uid(), false) into target, own
    from public.gaming_passports p
    where p.slug = p_slug and p.status = 'published' and p.publication_consent is true
      and p.suspended_at is null and p.published_at is not null;
  if not found then return null; end if;

  if p_token is not null and not own then
    perform private.community_budget('profile_visits', 20, 900);
    insert into private.passport_view_tokens(day, passport_id, token)
      values (today, target, p_token) on conflict do nothing;
    if found then
      insert into private.passport_view_days as d (passport_id, day)
        values (target, today) on conflict (passport_id, day)
        do update set views = d.views + 1;
      delete from private.passport_view_tokens where day < today;
    end if;
  end if;

  select jsonb_build_object('total', coalesce(sum(views), 0)) ||
    case when own and exists (
      select 1 from auth.sessions s where s.user_id = auth.uid()
        and s.id = (auth.jwt()->>'session_id')::uuid and (s.not_after is null or s.not_after > now())
    ) then jsonb_build_object(
      'today', coalesce(sum(views) filter (where day = today), 0),
      'week', coalesce(sum(views) filter (where day >= today - 6), 0)
    ) else '{}'::jsonb end into summary
    from private.passport_view_days where passport_id = target;
  return summary;
end;
$$;

create function public.passport_view_count(p_slug text, p_token uuid default null)
returns jsonb language sql security invoker set search_path = '' as $$
  select private.passport_view_count(p_slug, p_token);
$$;
revoke all on function private.passport_view_count(text,uuid), public.passport_view_count(text,uuid) from public, anon, authenticated;
grant execute on function private.passport_view_count(text,uuid), public.passport_view_count(text,uuid) to anon, authenticated;
notify pgrst, 'reload schema';
