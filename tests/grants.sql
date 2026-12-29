-- Who may touch which table, on an empty throwaway Postgres, never a real
-- project. Run it with and without -v strict=1; see tests/outcomes.sql. Ends
-- with "all access checks passed".

\set QUIET on
set client_min_messages = warning;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role bypassrls; end if;
end $$;
create schema auth;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb not null default '{}');
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt() ->> 'role' $$;
grant usage on schema auth, public to anon, authenticated, service_role;
-- Older projects give the API roles everything on new tables, so a missing revoke
-- shows up here. New ones give nothing: add -v strict=1 to find a missing grant.
\if :{?strict}
\else
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
\endif

\ir ../supabase/migrations/20261031120000_initial.sql
\ir ../supabase/migrations/20261101120000_parent_suggestions.sql
\ir ../supabase/migrations/20261102120000_review_links.sql
\ir ../supabase/migrations/20261103120000_schools.sql
\ir ../supabase/migrations/20261223120000_admissions_data.sql
\ir ../supabase/migrations/20261224120000_outcomes.sql
\ir ../supabase/migrations/20261224130000_school_safety.sql
\ir ../supabase/migrations/20261227120000_api_grants.sql
\ir ../supabase/migrations/20261227130000_birth_date_lock.sql
\ir ../supabase/migrations/20261227140000_abuse_limits.sql
\ir ../supabase/migrations/20261229120000_awake.sql
\ir ../supabase/migrations/20261229130000_accounts_from_16.sql


do $$
declare
  r record;
  want text;
  got text;
begin
  for r in select c.relname, c.relkind, c.relrowsecurity from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v') loop
    if r.relkind = 'r' and not r.relrowsecurity then raise exception 'FAILED: % has no row-level security', r.relname; end if;
    if exists (select 1 from unnest(array['select', 'insert', 'update', 'delete', 'truncate', 'references', 'trigger']) p
               where has_table_privilege('anon', 'public.' || r.relname, p)) then
      raise exception 'FAILED: signed-out visitors reach %', r.relname;
    end if;
    if has_table_privilege('authenticated', 'public.' || r.relname, 'truncate') then raise exception 'FAILED: % can be emptied', r.relname; end if;
  end loop;

  for r in select * from (values
    ('profiles', 'select'), ('student_state', 'delete,insert,select,update'), ('parental_consents', 'select'),
    ('parent_links', 'delete,select'), ('parent_suggestions', 'delete,insert,select'), ('review_links', 'delete,insert,select'),
    ('review_comments', 'delete,select'), ('schools', ''), ('school_staff', 'delete,select'),
    ('school_members', 'delete,select'), ('counsellor_notes', 'delete,insert,select')) v(tbl, privs) loop
    select coalesce(string_agg(p, ',' order by p), '') into got
      from unnest(array['select', 'insert', 'update', 'delete']) p where has_table_privilege('authenticated', 'public.' || r.tbl, p);
    if got <> r.privs then raise exception 'FAILED: signed-in users have "%" on %, not "%"', got, r.tbl, r.privs; end if;
    foreach want in array array['select', 'insert', 'update', 'delete'] loop
      if not has_table_privilege('service_role', 'public.' || r.tbl, want) then raise exception 'FAILED: the server cannot % %', want, r.tbl; end if;
    end loop;
  end loop;

  if has_column_privilege('authenticated', 'public.profiles', 'role', 'update') then raise exception 'FAILED: role is editable'; end if;
  if has_column_privilege('authenticated', 'public.schools', 'staff_code', 'select') then raise exception 'FAILED: staff code is readable'; end if;
  if not has_column_privilege('authenticated', 'public.profiles', 'birth_date', 'update') then raise exception 'FAILED: birth date is not editable'; end if;
end $$;

-- The sign-up and sync path, as a signed-in student.
insert into auth.users (id, email) values ('00000000-0000-4000-8000-000000000001', 'a@example.com');
select set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-8000-000000000001","role":"authenticated"}', false) \g /dev/null
set role authenticated;
update public.profiles set birth_date = '2008-01-01' where id = auth.uid();
insert into public.student_state (user_id, state) values (auth.uid(), '{"a":1}')
  on conflict (user_id) do update set user_id = excluded.user_id, state = excluded.state;
insert into public.student_state (user_id, state) values (auth.uid(), '{"a":2}')
  on conflict (user_id) do update set user_id = excluded.user_id, state = excluded.state;
do $$ begin
  update public.profiles set locale = 'en', birth_date = '2008-01-01' where id = auth.uid();
  begin
    update public.profiles set birth_date = '2000-01-01' where id = auth.uid();
    raise exception 'FAILED: a birth date can be changed';
  exception when raise_exception then
    if sqlerrm <> 'birth date is already set' then raise; end if;
  end;
  if (select state ->> 'a' from public.student_state) is distinct from '2' then raise exception 'FAILED: a plan is not saved'; end if;
  begin
    update public.student_state set state = jsonb_build_object('a', repeat('x', 2000001));
    raise exception 'FAILED: a plan of any size is saved';
  exception when check_violation then null;
  end;
  begin
    insert into public.review_links (student_id, letter_id, kind, title, body) select auth.uid(), 'l', 'k', 't', 'b' from generate_series(1, 201);
    raise exception 'FAILED: one student can make any number of review links';
  exception when raise_exception then
    if sqlerrm <> 'too many rows' then raise; end if;
  end;
  insert into public.review_links (student_id, letter_id, kind, title, body) select auth.uid(), 'l', 'k', 't', 'b' from generate_series(1, 200);
  if has_table_privilege('authenticated', 'public.ai_spend', 'select')
    or has_function_privilege('authenticated', 'public.reserve_ai_spend(bigint, bigint)', 'execute')
    or has_function_privilege('authenticated', 'public.settle_ai_spend(date, bigint, bigint)', 'execute') then
    raise exception 'FAILED: visitors reach the AI budget';
  end if;
end $$;

-- Agreeing to keep the plan is recorded by the database, never by the browser.
do $$ begin
  if has_column_privilege('authenticated', 'public.profiles', 'plan_consent_at', 'update') then raise exception 'FAILED: people can write their own consent time'; end if;
  if not has_function_privilege('anon', 'public.awake()', 'execute') then raise exception 'FAILED: the daily check cannot run'; end if;
end $$;

-- Support corrects a mistake in the SQL editor.
reset role;
select set_config('request.jwt.claims', '', false) \g /dev/null
update public.profiles set birth_date = '2012-03-04';

-- The daily AI ceiling.
set role service_role;
do $$
declare d date;
begin
  d := public.reserve_ai_spend(600, 1000);
  if d is null then raise exception 'FAILED: no room in an empty budget'; end if;
  if public.reserve_ai_spend(600, 1000) is not null then raise exception 'FAILED: the ceiling can be passed'; end if;
  perform public.settle_ai_spend(d, 600, 100);
  if public.reserve_ai_spend(900, 1000) is null then raise exception 'FAILED: unused money is not given back'; end if;
  if public.reserve_ai_spend(1, 0) is not null then raise exception 'FAILED: 0 does not switch AI off'; end if;
end $$;
reset role;

\echo all access checks passed
