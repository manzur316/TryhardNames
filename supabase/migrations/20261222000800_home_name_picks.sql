-- Only the eight stable editorial IDs. No submitted names, raw visitor IDs or user text.
create table private.home_copy_counts(
  minute timestamptz,
  pick_id smallint check(pick_id between 0 and 7),
  copies bigint not null default 1,
  primary key(minute,pick_id)
);
alter table private.home_copy_counts enable row level security;
revoke all on private.home_copy_counts from public,anon,authenticated;
create function private.home_name_picks(pick integer) returns jsonb
language plpgsql security definer set search_path='' as $$
declare stamp timestamptz:=date_trunc('minute',statement_timestamp());
begin
  if pick is not null then
    if pick not between 0 and 7 then raise exception 'invalid_pick' using errcode='22023'; end if;
    perform private.community_budget('home_copy',12,900);
    insert into private.home_copy_counts as h(minute,pick_id) values(stamp,pick)
      on conflict(minute,pick_id) do update set copies=h.copies+1;
    delete from private.home_copy_counts where minute<=stamp-interval '24 hours';
    return null;
  end if;
  perform private.community_budget('home_read',120,2400);
  return (select jsonb_agg(pick_id order by amount desc,pick_id)
    from (select pick_id,sum(copies) as amount from private.home_copy_counts
      where minute>stamp-interval '24 hours' group by pick_id having sum(copies)>=3) ranked);
end;
$$;
create function public.home_name_picks(pick integer default null) returns jsonb
language sql security invoker set search_path='' as $$
  select private.home_name_picks(pick);
$$;
revoke all on function public.home_name_picks(integer),private.home_name_picks(integer) from public,anon,authenticated;
grant execute on function public.home_name_picks(integer),private.home_name_picks(integer) to anon,authenticated;
notify pgrst,'reload schema';
