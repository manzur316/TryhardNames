-- Standalone PostgreSQL scratch database ONLY. Emulate auth and the existing public projection.
begin;
create role authenticated;
create role anon;
create schema private;
create schema auth;
grant usage on schema private to anon, authenticated;
create function auth.uid() returns uuid language sql as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;
create function auth.jwt() returns jsonb language sql as $$ select '{"session_id":"00000000-0000-0000-0000-000000000002"}'::jsonb $$;
create table auth.sessions(id uuid, user_id uuid, not_after timestamptz);
insert into auth.sessions values ((auth.jwt()->>'session_id')::uuid,auth.uid(),null);
create table public.gaming_passports(id uuid primary key, owner_id uuid, slug text, alias text,
  status text default 'published', publication_consent boolean default true, suspended_at timestamptz, published_at timestamptz default now());
create function private.read_public_passport(s text) returns jsonb language sql as $$
  select jsonb_build_object('slug',slug,'alias',alias,'games',case slug
    when 'alpha' then '[{"provider":"steam"},{"provider":"steam"},{"provider":"osu"}]'::jsonb
    when 'empty' then '[]'::jsonb else '[{"provider":"roblox"}]'::jsonb end)
  from public.gaming_passports where slug=s and status='published' and publication_consent and suspended_at is null
$$;
\ir ../supabase/migrations/20261222000000_passport_discovery.sql
insert into public.gaming_passports(id,owner_id,slug,alias) values
(auth.uid(),auth.uid(),'alpha','Alice'),
(gen_random_uuid(),gen_random_uuid(),'beta','Bob'),
(gen_random_uuid(),gen_random_uuid(),'gamma','Gina'),
(gen_random_uuid(),gen_random_uuid(),'empty','Nobody');
insert into private.passport_discovery select id,true,false,now() from public.gaming_passports where slug <> 'alpha';
do $$
declare other uuid := (select id from public.gaming_passports where slug='beta');
begin
  begin
    perform public.discovery_preferences(other,true,true);
    raise exception 'foreign write allowed';
  exception when insufficient_privilege then null; end;
  assert public.discover_players('profile','alpha') = '{"indexable":false}'::jsonb;
  assert public.discover_players('rank')->>'total'='2';
  perform public.discovery_preferences(auth.uid(),false,true);
  assert public.discover_players('sitemap')->'players'='["alpha"]'::jsonb;
  assert public.discover_players('rank')->>'total'='2';
  perform public.discovery_preferences(auth.uid(),true,false);
  assert public.discover_players('sitemap')->>'total'='0';
  assert public.discover_players('rank')->'me'->>'rank'='1';
  assert public.discover_players('rank')->'players'->2->>'rank'='2';
  assert public.discover_players('recent','ali','osu')->>'total'='1';
  assert public.discover_players('rank','','roblox')->'players'->0->>'rank'='2';
  assert public.discover_players('rank')->'players'->0->'providers'='["osu","steam"]'::jsonb;
  update public.gaming_passports set status='unpublished' where slug='alpha';
  assert public.discover_players('profile','alpha') is null;
  update public.gaming_passports set status='published' where slug='alpha';
  assert public.discovery_preferences(auth.uid())->>'listed'='false';
  perform public.discovery_preferences(auth.uid(),true,true);
  assert public.discover_players('profile','alpha')->>'platforms'='2';
  for i in 1..10 loop
    perform public.discovery_preferences(auth.uid(),false,false);
    begin
      perform public.discovery_preferences(auth.uid(),true,true);
    exception when sqlstate 'PT429' then exit;
    end;
    assert i<10, 'opt-in spam not limited';
  end loop;
  assert public.discovery_preferences(auth.uid())->>'listed'='false';
  assert public.discover_players('profile','alpha')='{"indexable":false}'::jsonb;
  begin
    for i in 1..95 loop perform public.discover_players('recent'); end loop;
    raise exception 'browse limit missing';
  exception when sqlstate 'PT429' then null;
  end;
end;
$$;
set local role anon;
select public.discover_players('rank');
rollback;
