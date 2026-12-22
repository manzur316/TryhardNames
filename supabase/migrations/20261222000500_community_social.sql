-- A directory listing is necessary but never sufficient for social participation.
create table private.social_preferences (
  passport_id uuid primary key references public.gaming_passports(id) on delete cascade,
  notify boolean not null default false,
  challenges boolean not null default false,
  seen_at timestamptz not null default clock_timestamp()
);
create table private.social_follows (
  viewer_id uuid references private.social_preferences(passport_id) on delete cascade,
  target_id uuid references private.social_preferences(passport_id) on delete cascade,
  since timestamptz not null default clock_timestamp(),
  primary key(viewer_id,target_id), check(viewer_id<>target_id)
);
create index social_fan_index on private.social_follows(target_id,viewer_id);

-- Blocks survive a social opt-out or temporary unpublication.
create table private.social_blocks (
  viewer_id uuid references public.gaming_passports(id) on delete cascade,
  target_id uuid references public.gaming_passports(id) on delete cascade,
  since timestamptz not null default clock_timestamp(),
  primary key(viewer_id,target_id), check(viewer_id<>target_id)
);
create index social_block_target on private.social_blocks(target_id);

create table private.social_challenges (
  sender uuid not null references private.social_preferences(passport_id) on delete cascade,
  recipient uuid not null references private.social_preferences(passport_id) on delete cascade,
  state text not null default 'pending' check(state in ('pending','active','completed','closed')),
  sender_done boolean not null default false,
  recipient_done boolean not null default false,
  sent_at timestamptz not null default clock_timestamp(),
  expires_at timestamptz not null default clock_timestamp()+interval '7 days',
  check(sender<>recipient)
);
create unique index social_one_challenge on private.social_challenges(least(sender,recipient),greatest(sender,recipient));
create index social_challenge_sender on private.social_challenges(sender);
create index social_challenge_recipient on private.social_challenges(recipient);

-- One entry per event and peer. No messages, externally supplied event types or external sends.
create table private.social_notices (
  recipient uuid references private.social_preferences(passport_id) on delete cascade,
  actor uuid references private.social_preferences(passport_id) on delete cascade,
  kind text check(kind in ('follow','invite','accepted','completed')),
  occurred_at timestamptz not null default clock_timestamp(),
  primary key(recipient,actor,kind), check(recipient<>actor)
);
create index social_notices_actor on private.social_notices(actor);

alter table private.social_preferences enable row level security;
alter table private.social_follows enable row level security;
alter table private.social_blocks enable row level security;
alter table private.social_challenges enable row level security;
alter table private.social_notices enable row level security;
revoke all on private.social_preferences,private.social_follows,private.social_blocks,
  private.social_challenges,private.social_notices from public,anon,authenticated;

create function private.drop_social_consent() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if tg_op='DELETE' or not new.listed then
    delete from private.social_preferences where passport_id=old.passport_id;
  end if;
  return null;
end;
$$;
revoke all on function private.drop_social_consent() from public,anon,authenticated;
create trigger drop_social_consent after delete or update of listed on private.passport_discovery
for each row execute function private.drop_social_consent();

create function private.community_blocked(viewer uuid,target uuid) returns boolean
language sql stable security invoker set search_path='' as $$
  select exists(select from private.social_blocks
    where (viewer_id,target_id) in ((viewer,target),(target,viewer)));
$$;
create function private.community_follows(viewer uuid,target uuid) returns boolean
language sql stable security invoker set search_path='' as $$
  select exists(select from private.social_follows f
    join private.directory_members a on a.id=f.viewer_id and a.listed
    join private.directory_members b on b.id=f.target_id and b.listed
    where f.viewer_id=viewer and f.target_id=target);
$$;
create function private.community_followers(target uuid) returns bigint
language sql stable security invoker set search_path='' as $$
  select count(*) from private.social_follows f
    join private.directory_members a on a.id=f.viewer_id and a.listed
    join private.directory_members b on b.id=f.target_id and b.listed
    where f.target_id=target;
$$;
revoke all on function private.community_blocked(uuid,uuid),private.community_follows(uuid,uuid),
  private.community_followers(uuid) from public,anon,authenticated;

create function private.social_action(me uuid, peer uuid, op text, flag boolean)
returns void language plpgsql security invoker set search_path='' as $$
declare notice text; pair private.social_challenges; affected integer;
begin
  if op='leave' then
    delete from private.social_preferences where passport_id=me;
    return;
  end if;
  if op='unblock' then
    delete from private.social_blocks where viewer_id=me and target_id=peer;
    return;
  end if;
  if op='block' then
    insert into private.social_blocks values (me,peer,clock_timestamp()) on conflict do nothing;
    delete from private.social_follows where (viewer_id,target_id) in ((me,peer),(peer,me));
    delete from private.social_challenges where (sender,recipient) in ((me,peer),(peer,me));
    delete from private.social_notices where (recipient,actor) in ((me,peer),(peer,me));
    return;
  end if;
  if not exists(select from private.directory_members where id=me and listed) then
    raise exception 'listing_required' using errcode='42501';
  end if;
  if op='join' then
    insert into private.social_preferences(passport_id) values(me) on conflict do nothing;
    return;
  end if;
  if not exists(select from private.social_preferences where passport_id=me)
    or (peer is not null and (private.community_blocked(me,peer)
      or not exists(select from private.social_preferences where passport_id=peer))) then
    raise exception 'social_unavailable' using errcode='42501';
  end if;
  if op='notify' then
    update private.social_preferences set notify=flag,seen_at=clock_timestamp() where passport_id=me;
    if not flag then delete from private.social_notices where recipient=me; end if;
  elsif op='invites' then
    update private.social_preferences set challenges=flag where passport_id=me;
    if not flag then
      update private.social_challenges set state='closed'
        where me in (sender,recipient) and state in ('pending','active');
    end if;
  elsif op='read' then
    update private.social_preferences set seen_at=clock_timestamp() where passport_id=me;
  elsif op='follow' then
    insert into private.social_follows(viewer_id,target_id) values(me,peer) on conflict do nothing;
    if found then notice:='follow'; end if;
  elsif op='unfollow' then
    delete from private.social_follows where viewer_id=me and target_id=peer;
    update private.social_challenges set state='closed'
      where (sender,recipient) in ((me,peer),(peer,me)) and state in ('pending','active');
  else
    if not private.community_follows(me,peer) or not private.community_follows(peer,me)
       or (select count(*) from private.social_preferences where passport_id in (me,peer) and challenges)<>2 then
      raise exception 'mutual_permission_required' using errcode='42501';
    end if;
    if op='invite' then
      -- A single seven-day window per unordered pair including declines and cancellations.
      delete from private.social_challenges
        where (sender,recipient) in ((me,peer),(peer,me)) and expires_at<=clock_timestamp();
      insert into private.social_challenges(sender,recipient) values(me,peer) on conflict do nothing;
      if not found then raise exception 'challenge_cooldown' using errcode='PT409'; end if;
      notice:='invite';
    elsif op='accept' then
      update private.social_challenges set state='active'
        where sender=peer and recipient=me and state='pending' and expires_at>clock_timestamp();
      if not found then raise exception 'challenge_unavailable' using errcode='PT409'; end if;
      notice:='accepted';
    elsif op='close' then
      update private.social_challenges set state='closed'
        where (sender,recipient) in ((me,peer),(peer,me)) and state in ('pending','active');
    elsif op='finish' then
      update private.social_challenges set sender_done=sender_done or sender=me,
        recipient_done=recipient_done or recipient=me,
        state=case when (sender_done or sender=me) and (recipient_done or recipient=me) then 'completed' else 'active' end
        where (sender,recipient) in ((me,peer),(peer,me)) and state='active' and expires_at>clock_timestamp()
        returning * into pair;
      if not found then raise exception 'challenge_unavailable' using errcode='PT409'; end if;
      if pair.state='completed' then notice:='completed'; end if;
    else raise exception 'invalid_action' using errcode='22023';
    end if;
  end if;
  if notice is not null and exists(select from private.social_preferences where passport_id=peer and notify) then
    insert into private.social_notices as n(recipient,actor,kind) values(peer,me,notice)
      on conflict(recipient,actor,kind) do update set occurred_at=excluded.occurred_at
      where n.occurred_at < clock_timestamp()-interval '24 hours';
  end if;
end;
$$;
revoke all on function private.social_action(uuid,uuid,text,boolean) from public,anon,authenticated;

-- Only the requesting user can see their social graph, inbox and pending invitations.
create function private.social_page(me uuid, section text, page_no integer, seen timestamptz)
returns jsonb language sql stable security invoker set search_path='' as $$
  with edges as (
    select target_id as peer,since as moment,'following' as kind from private.social_follows
      where section='following' and viewer_id=me
    union all select viewer_id,since,'follower' from private.social_follows where section='followers' and target_id=me
    union all select target_id,since,'blocked' from private.social_blocks where section='blocked' and viewer_id=me
    union all select actor,occurred_at,kind from private.social_notices where section='inbox' and recipient=me
    union all select case when sender=me then recipient else sender end,sent_at,'challenge'
      from private.social_challenges where section='challenges' and me in (sender,recipient)
        and state<>'closed' and expires_at>now()
  ), entries as (
    select d.slug,d.alias,e.moment,e.kind from edges e join private.directory_members d on d.id=e.peer and d.listed
    where section='blocked' or not private.community_blocked(me,d.id)
    order by e.moment desc,d.slug,e.kind limit 11 offset page_no*10
  ), numbered as (
    select *,row_number() over(order by moment desc,slug,kind) as seq from entries
  )
  select jsonb_build_object('more',count(*)>10,'items',coalesce(jsonb_agg(
    jsonb_build_object('slug',slug,'alias',alias,'event',kind,'at',moment,
      'unread',section='inbox' and moment>seen) order by seq) filter(where seq<=10),'[]'::jsonb))
  from numbered;
$$;
revoke all on function private.social_page(uuid,text,integer,timestamptz) from public,anon,authenticated;

create function private.community_social(p_action text,p_slug text,p_value boolean,p_section text,p_page integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  me uuid;
  peer uuid;
  prefs private.social_preferences;
  mine private.directory_members;
  other private.directory_members;
  pair private.social_challenges;
  result jsonb;
  following boolean;
  mutual boolean;
  peer_action boolean := p_action in ('follow','unfollow','invite','accept','close','finish','block','unblock');
begin
  perform set_config('response.headers','[{"Cache-Control":"private, no-store"}]',true);
  if auth.uid() is null or not exists(select from auth.sessions where user_id=auth.uid()
    and id=(auth.jwt()->>'session_id')::uuid and (not_after is null or not_after>now())) then
    raise exception 'sign_in_required' using errcode='42501';
  end if;
  if p_action is null or p_action not in ('inspect','join','leave','notify','invites','read',
    'follow','unfollow','invite','accept','close','finish','block','unblock')
    or p_section is null or p_section not in ('following','followers','inbox','challenges','blocked')
    or p_page is null or p_page not between 0 and 100000
    or p_slug is null or length(p_slug)>32 or (peer_action and p_slug='')
    or (p_action in ('notify','invites') and p_value is null) then
    raise exception 'invalid_request' using errcode='22023';
  end if;
  select id into me from public.gaming_passports where owner_id=auth.uid();
  if me is null then return '{"eligible":false,"joined":false}'::jsonb; end if;
  if p_action='inspect' then perform private.community_budget('social_read',120,1800);
  elsif p_action in ('follow','join','invite','accept','finish') then perform private.community_budget('social_write',20,1200);
  end if;
  if p_slug<>'' then
    select id into peer from private.directory_members where slug=p_slug and listed;
  end if;
  if p_action<>'inspect' then
    if peer_action and (peer is null or peer=me) then raise exception 'social_unavailable' using errcode='42501'; end if;
    -- Serialize both directions of the relationship and concurrent consent changes.
    perform 1 from public.gaming_passports where id in (me,peer) order by id for update;
    if not exists(select from public.gaming_passports where id=me and owner_id=auth.uid() and suspended_at is null)
      or (peer_action and not exists(select from private.directory_members where id=peer and slug=p_slug and listed)) then
      raise exception 'social_unavailable' using errcode='42501';
    end if;
    perform private.social_action(me,peer,p_action,p_value);
  end if;
  select * into prefs from private.social_preferences where passport_id=me;
  select * into mine from private.directory_members where id=me and listed;
  result:=jsonb_build_object('eligible',mine.id is not null,'joined',prefs.passport_id is not null,
    'notify',coalesce(prefs.notify,false),'invites',coalesce(prefs.challenges,false));
  if p_slug='' then
    if mine.id is null or prefs.passport_id is null then
      if p_section='blocked' then return result||private.social_page(me,p_section,p_page,prefs.seen_at); end if;
      return result;
    end if;
    return result||private.social_page(me,p_section,p_page,prefs.seen_at)||jsonb_build_object(
      'followers',private.community_followers(me),
      'following',(select count(*) from private.social_follows f join private.directory_members d on d.id=f.target_id and d.listed where f.viewer_id=me),
      'unread',(select count(*) from private.social_notices n join private.directory_members d on d.id=n.actor and d.listed
        where recipient=me and occurred_at>prefs.seen_at));
  end if;
  if peer=me then return result||'{"self":true}'::jsonb; end if;
  if peer is null or private.community_blocked(me,peer) then
    return result||jsonb_build_object('blocked',exists(select from private.social_blocks where viewer_id=me and target_id=peer));
  end if;
  if mine.id is null or prefs.passport_id is null or not exists(select from private.social_preferences where passport_id=peer) then
    return result;
  end if;
  select * into other from private.directory_members where id=peer and listed;
  if other.id is null then return result; end if;
  following:=private.community_follows(me,peer);
  mutual:=following and private.community_follows(peer,me);
  if mutual then
    select * into pair from private.social_challenges where (sender,recipient) in ((me,peer),(peer,me))
      and expires_at>clock_timestamp();
  end if;
  return result||jsonb_build_object('available',true,'follows',following,'mutual',mutual,
    'mine',mine.providers,'theirs',other.providers,'followers',private.community_followers(peer),
    'canInvite',mutual and prefs.challenges and pair.sender is null and
      exists(select from private.social_preferences where passport_id=peer and challenges),
    'challenge',case when pair.sender is not null then jsonb_build_object('state',pair.state,'sent',pair.sender=me,
      'done',case when pair.sender=me then pair.sender_done else pair.recipient_done end,'until',pair.expires_at) end);
end;
$$;
create function public.community_social(p_action text default 'inspect',p_slug text default '',
  p_value boolean default null,p_section text default 'following',p_page integer default 0)
returns jsonb language sql security invoker set search_path='' as $$
  select private.community_social(p_action,p_slug,p_value,p_section,p_page);
$$;
revoke all on function private.community_social(text,text,boolean,text,integer),public.community_social(text,text,boolean,text,integer) from public,anon,authenticated;
grant execute on function private.community_social(text,text,boolean,text,integer),public.community_social(text,text,boolean,text,integer) to authenticated;
notify pgrst,'reload schema';
