-- What happened to applications, for figures such as "at least 20 students
-- told us, at least 10 got an offer".
--
-- shared_outcomes holds one row per student and programme, only after a
-- separate opt-in. A row carries the account id so that the student can delete
-- it: it is pseudonymous personal data, not anonymous data. Nobody reads raw
-- rows through the API except the student who shared them; even the server's
-- secret key has no grant on the table.
--
-- Figures are made to survive subtraction:
--   * They are released once per intake year, after that year is over, and never
--     recalculated. Asking again later always gives the same numbers, so nobody
--     can see one student join, change or leave.
--   * A programme is released only when BOTH groups (got an offer; turned down
--     or waitlisted) hold at least 10 students. If one is small or empty,
--     nothing at all is released: not the other group and not the total.
--   * Counts are rounded down to a multiple of 5 before they are stored, and the
--     total is the sum of the rounded groups. Exact counts are kept nowhere.
--   * There is one breakdown only. Any new one (grade band, diploma, score,
--     country totals) overlaps with this one and needs its own analysis first.

create table public.shared_outcomes (
  user_id uuid not null references auth.users (id) on delete cascade,
  programme_id text not null check (programme_id ~ '^[a-z0-9-]{1,120}$'),
  intake_year int not null check (intake_year between 2025 and 2100),
  decision text not null check (decision in ('offer', 'conditional_offer', 'waitlisted', 'rejected', 'withdrawn', 'no_reply')),
  -- First day of the month: the day itself is never asked for.
  decided_month date check (extract(day from decided_month) = 1),
  grade_band text check (grade_band in ('excellent', 'very good', 'good', 'average')),
  diploma_type text check (diploma_type in ('bulgarian', 'ib', 'foreign')),
  -- Whole points up to 100, tens above.
  score int check (score between 1 and 1000 and (score <= 100 or score % 10 = 0)),
  -- Which wording the student agreed to, and when.
  consent_version text not null check (length(consent_version) between 1 and 40),
  consented_at timestamptz not null default now(),
  primary key (user_id, programme_id)
);

create index shared_outcomes_figures_idx on public.shared_outcomes (intake_year, programme_id);

-- One row per released intake year. The primary key is what makes a second
-- release impossible.
create table public.outcome_releases (
  intake_year int primary key,
  released_at timestamptz not null default now()
);

create table public.outcome_figures (
  programme_id text not null,
  intake_year int not null references public.outcome_releases (intake_year) on delete cascade,
  offers int not null check (offers >= 10 and offers % 5 = 0),
  not_admitted int not null check (not_admitted >= 10 and not_admitted % 5 = 0),
  primary key (programme_id, intake_year)
);

-- Sharing ------------------------------------------------------------------------

-- Makes the caller's shared rows exactly p_rows: new and changed results are
-- saved, results no longer in the list are deleted.
create function public.share_outcomes(p_consent_version text, p_rows jsonb) returns setof public.shared_outcomes
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'unauthenticated'; end if;
  if not exists (select 1 from public.profiles p where p.id = uid and p.role = 'student') then raise exception 'forbidden'; end if;
  if not public.can_store_data(uid) then raise exception 'consent_required'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 50 then raise exception 'invalid'; end if;
  if exists (select 1 from jsonb_to_recordset(p_rows) as r (decided_month date) where r.decided_month > current_date) then
    raise exception 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 2));

  delete from public.shared_outcomes s
  where s.user_id = uid
    and not exists (select 1 from jsonb_to_recordset(p_rows) as r (programme_id text) where r.programme_id = s.programme_id);

  return query
    insert into public.shared_outcomes as s
      (user_id, programme_id, intake_year, decision, decided_month, grade_band, diploma_type, score, consent_version)
    select uid, r.programme_id, r.intake_year, r.decision, r.decided_month, r.grade_band, r.diploma_type, r.score, p_consent_version
    from jsonb_to_recordset(p_rows) as r
      (programme_id text, intake_year int, decision text, decided_month date, grade_band text, diploma_type text, score int)
    on conflict (user_id, programme_id) do update
      set intake_year = excluded.intake_year, decision = excluded.decision, decided_month = excluded.decided_month,
          grade_band = excluded.grade_band, diploma_type = excluded.diploma_type, score = excluded.score,
          consented_at = case when s.consent_version = excluded.consent_version then s.consented_at else excluded.consented_at end,
          consent_version = excluded.consent_version
    returning s.*;
end;
$$;

-- When a parent withdraws consent for a child under 14, the shared rows go too.
create function public.drop_outcomes_without_consent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_store_data(old.student_id) then
    delete from public.shared_outcomes where user_id = old.student_id;
  end if;
  return null;
end;
$$;

create trigger parental_consents_drop_outcomes after update or delete on public.parental_consents
  for each row execute function public.drop_outcomes_without_consent();

-- Figures ------------------------------------------------------------------------

-- Run by hand, once per intake year, from 1 January after it. Read
-- docs/outcome-data.md first. Returns how many programmes were released.
create function public.release_outcome_figures(p_intake_year int) returns int
language plpgsql volatile security definer set search_path = '' as $$
declare
  released int;
begin
  if p_intake_year is null or current_date < make_date(p_intake_year + 1, 1, 1) then raise exception 'not_ready'; end if;
  insert into public.outcome_releases (intake_year) values (p_intake_year);

  insert into public.outcome_figures (programme_id, intake_year, offers, not_admitted)
  select c.programme_id, p_intake_year, c.offers / 5 * 5, c.not_admitted / 5 * 5
  from (
    select s.programme_id,
      (count(*) filter (where s.decision in ('offer', 'conditional_offer')))::int as offers,
      (count(*) filter (where s.decision in ('rejected', 'waitlisted')))::int as not_admitted
    from public.shared_outcomes s
    where s.intake_year = p_intake_year and public.can_store_data(s.user_id)
    group by s.programme_id
  ) c
  where c.offers >= 10 and c.not_admitted >= 10;
  get diagnostics released = row_count;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, metadata_redacted)
  values ((select auth.uid()), 'outcomes.released', 'intake', p_intake_year::text, jsonb_build_object('programmes', released));
  return released;
end;
$$;

-- The only way to read figures: released, rounded counts, newest intake first.
-- No row means "not enough students"; it never says how many there were.
create function public.programme_outcomes(p_programme_id text)
returns table (intake_year int, students int, offers int, not_admitted int)
language sql stable security definer set search_path = '' as $$
  select f.intake_year, f.offers + f.not_admitted, f.offers, f.not_admitted
  from public.outcome_figures f
  where f.programme_id = p_programme_id
  order by f.intake_year desc;
$$;

-- Row-level security ----------------------------------------------------------------

alter table public.shared_outcomes enable row level security;
alter table public.outcome_releases enable row level security;
alter table public.outcome_figures enable row level security;

-- The secret key too: raw rows are reachable only by their owner and, through
-- the SQL editor, by the project owner.
revoke all on public.shared_outcomes, public.outcome_releases, public.outcome_figures from public, anon, authenticated, service_role;

-- Writing goes through share_outcomes(), which checks consent. Parents and
-- schools get no policy here.
grant select, delete on public.shared_outcomes to authenticated;

create policy "Students read what they shared" on public.shared_outcomes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Students delete what they shared" on public.shared_outcomes
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke execute on function
  public.share_outcomes(text, jsonb), public.drop_outcomes_without_consent(),
  public.release_outcome_figures(int), public.programme_outcomes(text)
  from public, anon, authenticated, service_role;

grant execute on function public.share_outcomes(text, jsonb) to authenticated;
grant execute on function public.programme_outcomes(text) to service_role;
