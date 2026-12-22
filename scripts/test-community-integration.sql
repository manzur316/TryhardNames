-- Run against the migrated local Supabase only. All fixtures roll back.
\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts=on;
create temporary table people as select n,gen_random_uuid() as uid,gen_random_uuid() as pid,
  gen_random_uuid() as account,gen_random_uuid() as sid,'zz-review-'||lpad(n::text,4,'0') as slug
  from generate_series(1,1010) n;
insert into auth.users(id) select uid from people;
insert into auth.sessions(id,user_id) select sid,uid from people where n<=3;
insert into public.gaming_passports(id,owner_id,slug,alias,status,published_at,publication_consent,scene_config)
  select pid,uid,slug,'Explorer '||n,'published',now(),true,'{"avatarFrameId":"glacier","backgroundId":"lunar","internal":"never_public"}' from people;
insert into public.linked_provider_accounts(id,passport_id,owner_id,provider,external_account_id,status,verified_at,metadata_safe)
  select account,pid,uid,'roblox',uid::text,'verified',now(),
    '{"normalizerVersion":"roblox.identity.v1","linkEpoch":"a","snapshot":{"username":"NeverIndexThisHandle"}}' from people;
insert into private.passport_public_accounts select account,pid,'a',false from people;
with links as (
  insert into public.linked_provider_accounts(passport_id,owner_id,provider,external_account_id,status,verified_at,metadata_safe)
    select pid,uid,'steam',uid::text,'verified',now(),
      '{"normalizerVersion":"steam.identity.v1","linkEpoch":"b","snapshot":{"library":{"status":"available","gameCount":1,"games":[{"appId":777,"name":"Nebula Arena"}]}}}'
      from people where n in (1,2) returning id,passport_id
)
insert into private.passport_public_accounts select id,passport_id,'b',passport_id=(select pid from people where n=1) from links;
insert into private.passport_discovery select pid,true,true,now()-n*interval '1 second' from people where n>1;
select set_config('request.jwt.claims',json_build_object('sub',uid,'session_id',sid,'role','authenticated')::text,true) as claims,
  pid::text as me,(select pid::text from people where n=2) as other from people where n=1 \gset
select set_config('qa.me', :'me',true),set_config('qa.other', :'other',true) \gset
set local role authenticated;
do $$
declare me uuid:=current_setting('qa.me')::uuid; prefs jsonb; listed boolean; indexed boolean; payload jsonb;
begin
  assert not has_table_privilege('authenticated','private.passport_discovery','select');
  assert not has_function_privilege('authenticated','private.review_community_report(uuid,text)','execute');
  begin
    perform public.discovery_preferences(current_setting('qa.other')::uuid,true,true);
    raise exception 'other user accepted';
  exception when insufficient_privilege then null; end;
  foreach listed in array array[false,true] loop
    foreach indexed in array array[false,true] loop
      prefs:=public.discovery_preferences(me,listed,indexed);
      assert prefs=jsonb_build_object('listed',listed,'searchable',indexed);
      assert (public.discover_players('profile','zz-review-0001')->>'indexable')::boolean=indexed;
      assert (public.discover_players('rank','zz-review-0001')->>'total')::int=listed::int;
      assert (public.discover_players('sitemap')->'players' ? 'zz-review-0001')=indexed;
    end loop;
  end loop;
  payload:=public.discover_players('rank','zz-review');
  assert jsonb_array_length(payload->'players')=24;
  assert payload->'players'->0->>'rank'=payload->'players'->1->>'rank';
  assert payload->'players'->2->>'rank'='3';
  assert payload->'players'->0->>'avatarFrameId'='glacier';
  assert payload::text not like '%NeverIndexThisHandle%' and payload::text not like '%never_public%';
  assert public.discover_players('rank','zz-review','',20)->'me'->>'rank'='1';
  assert public.discover_players('platform_rank','','steam')->>'total'='2';
  assert public.discover_players('featured','zz-review')->>'total'='2';
  assert public.discover_players('recent','Nebula Arena')->>'total'='1';
  assert public.discover_players('recent','game:Explorer')->>'total'='0';
  assert public.discover_players('recent','game:Nebula Arena')->>'total'='1';
  assert public.discover_players('sitemap','','',1)->'players' ? 'zz-review-1010';
end;
$$;
reset role;
\timing on
select public.discover_players('recent')->>'total' as directory_size;
select public.discover_players('rank','Nebula Arena')->>'total' as game_matches;
\timing off
update public.linked_provider_accounts set metadata_safe=jsonb_set(metadata_safe,'{linkEpoch}','"changed"')
 where passport_id=:'me' and provider='steam';
update public.linked_provider_accounts set status='revoked',revoked_at=now() where passport_id=:'me' and provider='roblox';
set local role anon;
do $$
begin
  assert public.discover_players('rank','zz-review-0001')->>'total'='0';
  assert public.discover_players('profile','zz-review-0001')->>'indexable'='false';
  assert not has_function_privilege('anon','private.claim_passport_refresh(text)','execute');
  assert not has_function_privilege('anon','public.discovery_preferences(uuid,boolean,boolean)','execute');
  assert public.submit_public_profile_report('zz-review-0002','harassment','review')->>'ok'='true';
  perform public.submit_public_profile_report('zz-review-0002','harassment','review');
end;
$$;
reset role;
do $$
begin
  assert (select count(*) from public.public_profile_reports where public_slug='zz-review-0002')=1;
  perform private.review_community_report((select id from public.public_profile_reports where public_slug='zz-review-0002'),'suspend');
  assert public.discover_players('profile','zz-review-0002') is null;
  assert public.discover_players('recent','zz-review-0002')->>'total'='0';
  assert not (public.discover_players('sitemap')->'players' ? 'zz-review-0002');
end;
$$;
rollback;
