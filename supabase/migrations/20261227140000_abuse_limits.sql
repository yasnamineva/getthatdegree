-- Limits against abuse: a daily ceiling on AI spending, and caps on how much
-- one account can store.

-- AI spending per UTC day, in millionths of a US dollar. Only the server uses it.
create table public.ai_spend (
  day date primary key default (now() at time zone 'utc')::date,
  micros bigint not null default 0 check (micros >= 0)
);

alter table public.ai_spend enable row level security;
revoke all on public.ai_spend from public, anon, authenticated;
grant select on public.ai_spend to service_role;

-- Sets money aside before a call. Returns the day it was booked on, or null
-- when it would pass today's ceiling. One statement, so parallel calls can't
-- slip past the ceiling together.
create function public.reserve_ai_spend(p_micros bigint, p_cap bigint) returns date
language plpgsql volatile security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'utc')::date;
  booked date;
begin
  if p_micros is null or p_micros < 0 or p_cap is null then raise exception 'invalid'; end if;
  insert into public.ai_spend (day) values (today) on conflict (day) do nothing;
  update public.ai_spend set micros = micros + p_micros
    where day = today and micros + p_micros <= p_cap
    returning day into booked;
  return booked;
end;
$$;

-- Replaces a reservation with the real cost.
create function public.settle_ai_spend(p_day date, p_reserved bigint, p_actual bigint) returns void
language sql volatile security definer set search_path = '' as $$
  update public.ai_spend set micros = greatest(0, micros - p_reserved + p_actual) where day = p_day;
$$;

revoke execute on function public.reserve_ai_spend(bigint, bigint), public.settle_ai_spend(date, bigint, bigint) from public, anon, authenticated;
grant execute on function public.reserve_ai_spend(bigint, bigint), public.settle_ai_spend(date, bigint, bigint) to service_role;

-- A student's whole plan is far below 2 MB; without a limit one account could fill the database.
alter table public.student_state add constraint student_state_size check (octet_length(state::text) <= 2000000);

-- Caps rows per person: limit_rows('<owner column>', '<max>').
create function public.limit_rows() returns trigger
language plpgsql volatile security definer set search_path = '' as $$
declare
  owner uuid := (to_jsonb(new) ->> tg_argv[0])::uuid;
  used int;
begin
  if owner is null then return new; end if;
  -- One insert at a time per person, or parallel ones would all see room.
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || owner::text, 0));
  execute format('select count(*) from %I.%I where %I = $1', tg_table_schema, tg_table_name, tg_argv[0]) into used using owner;
  if used >= tg_argv[1]::int then raise exception 'too many rows'; end if;
  return new;
end;
$$;

revoke execute on function public.limit_rows() from public, anon, authenticated;

create trigger review_links_limit before insert on public.review_links
  for each row execute function public.limit_rows('student_id', '200');
create trigger parent_suggestions_limit before insert on public.parent_suggestions
  for each row execute function public.limit_rows('parent_id', '500');
