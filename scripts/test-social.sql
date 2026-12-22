-- Run against the migrated local Supabase only. All fixtures roll back.
\set ON_ERROR_STOP on
begin;
set local plpgsql.check_asserts=on;
create temporary table people as select n,gen_random_uuid() as uid,gen_random_uuid() as pid,
  gen_random_uuid() as account,gen_random_uuid() as sid,'zz-social-'||lpad(n::text,4,'0') as slug
  from generate_series(1,3) n;
insert into auth.users(id) select uid from people;
insert into auth.sessions(id,user_id) select sid,uid from people where n<=3;
insert into public.gaming_passports(id,owner_id,slug,alias,status,published_at,publication_consent,scene_config)
  select pid,uid,slug,'Explorer '||n,'published',now(),true,'{"avatarFrameId":"glacier","backgroundId":"lunar","internal":"never_public"}' from people;
insert into public.linked_provider_accounts(id,passport_id,owner_id,provider,external_account_id,status,verified_at,metadata_safe)
  select account,pid,uid,'roblox',uid::text,'verified',now(),
    '{"normalizerVersion":"roblox.identity.v1","linkEpoch":"a","snapshot":{"username":"NeverIndexThisHandle"}}' from people;
insert into private.passport_public_accounts select account,pid,'a',false from people;

insert into private.passport_discovery select pid,true,false,now() from people where n<3;
select set_config('qa.social_'||n,jsonb_build_object('sub',uid,'session_id',sid,'role','authenticated')::text,true) as val
  from people where n=1 \gset
select set_config('qa.social_'||n,jsonb_build_object('sub',uid,'session_id',sid,'role','authenticated')::text,true) as val
  from people where n=2 \gset
select set_config('qa.social_'||n,jsonb_build_object('sub',uid,'session_id',sid,'role','authenticated')::text,true) as val
  from people where n=3 \gset
set local role authenticated;
do $$
declare a text:='zz-social-0001'; b text:='zz-social-0002'; payload jsonb;
begin
  assert not has_function_privilege('anon','public.community_social(text,text,boolean,text,integer)','execute');
  assert not has_function_privilege('authenticated','private.social_action(uuid,uuid,text,boolean)','execute');
  assert not has_table_privilege('authenticated','private.social_follows','select');
  assert not has_table_privilege('authenticated','private.social_preferences','insert');
  perform set_config('request.jwt.claims','{}',true);
  begin
    perform public.community_social();
    raise exception 'missing session accepted';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims',current_setting('qa.social_3'),true);
  begin
    perform public.community_social('join');
    raise exception 'unlisted join accepted';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims',current_setting('qa.social_1'),true);
  assert public.community_social()->>'joined'='false';
  assert public.community_social('join')->>'notify'='false';
  begin
    perform public.community_social('follow',b);
    raise exception 'follow without opt-in';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.community_social('follow',a);
    raise exception 'self follow';
  exception when insufficient_privilege then null;
  end;
  perform public.community_social('notify','',true);
  perform public.community_social('invites','',true);
  perform set_config('request.jwt.claims',current_setting('qa.social_2'),true);
  perform public.community_social('join');
  assert public.community_social('follow',a)->>'follows'='true';
  assert public.community_social('follow',a)->>'followers'='1';
  perform public.community_social('unfollow',a);
  perform public.community_social('follow',a);
  begin
    perform public.community_social('invite',a);
    raise exception 'single-direction invite';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims',current_setting('qa.social_1'),true);
  payload:=public.community_social('inspect','',null,'inbox');
  assert payload->>'unread'='1' and payload#>>'{items,0,event}'='follow';
  assert payload::text !~ '(owner_id|passport_id|session_id|email|NeverIndexThisHandle|token|[0-9a-f]{8}-[0-9a-f]{4}-)';
  assert public.community_social('read')->>'unread'='0';
  payload:=public.community_social('follow',b);
  assert payload->>'mutual'='true' and payload->>'canInvite'='false' and payload->'mine'='["roblox"]'::jsonb;
  perform set_config('request.jwt.claims',current_setting('qa.social_2'),true);
  assert public.community_social()->>'unread'='0';
  perform public.community_social('invites','',true);
  assert public.community_social('invite',a)#>>'{challenge,state}'='pending';
  begin
    perform public.community_social('accept',a);
    raise exception 'sender accepted';
  exception when sqlstate 'PT409' then null;
  end;
  perform set_config('request.jwt.claims',current_setting('qa.social_1'),true);
  assert public.community_social('inspect','',null,'challenges')#>>'{items,0,slug}'=b;
  assert public.community_social('accept',b)#>>'{challenge,state}'='active';
  assert public.community_social('finish',b)#>>'{challenge,state}'='active';
  assert public.community_social('finish',b)#>>'{challenge,state}'='active';
  perform set_config('request.jwt.claims',current_setting('qa.social_2'),true);
  assert public.community_social('finish',a)#>>'{challenge,state}'='completed';
  begin
    perform public.community_social('invite',a);
    raise exception 'cooldown missing';
  exception when sqlstate 'PT409' then null;
  end;
  assert public.community_social('block',a)->>'blocked'='true';
  assert public.community_social('inspect','',null,'blocked')#>>'{items,0,slug}'=a;
  perform set_config('request.jwt.claims',current_setting('qa.social_1'),true);
  assert public.community_social()->>'followers'='0';
  assert public.community_social()->>'unread'='0';
  assert not (public.community_social('inspect',b) ? 'theirs');
  begin
    perform public.community_social('follow',b);
    raise exception 'block ignored';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claims',current_setting('qa.social_2'),true);
  assert public.community_social('unblock',a)->>'follows'='false';
  perform public.community_social('follow',a);
  assert public.community_social('leave')->>'joined'='false';
  perform set_config('request.jwt.claims',current_setting('qa.social_1'),true);
  assert public.community_social()->>'followers'='0';
end;
$$;
reset role;
update private.passport_discovery set listed=false where passport_id=(select pid from people where n=1);
do $$ begin
  assert not exists(select from private.social_preferences where passport_id in (select pid from people));
end; $$;
rollback;
