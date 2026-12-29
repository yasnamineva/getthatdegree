-- Behaviour checks for the school rules (20261103120000_schools.sql and
-- 20261224130000_school_safety.sql) on an empty throwaway Postgres, never a
-- real project. See tests/outcomes.sql for how to run it. Ends with
-- "all school checks passed".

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
\ir ../supabase/migrations/20261229130000_accounts_from_16.sql

create schema t;
grant usage on schema t to public;
create function t.id(n int) returns uuid language sql immutable as $$ select ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
create function t.login(n int) returns void language sql as $$
  select set_config('request.jwt.claims', jsonb_build_object('sub', t.id(n), 'role', 'authenticated')::text, false) $$;
create function t.ok(pass boolean, what text) returns void language plpgsql as $$
begin if pass is not true then raise exception 'FAILED: %', what; end if; end $$;
-- Runs a statement as the current role and returns its error, or null.
create function t.err(q text) returns text language plpgsql as $$
begin execute q; return null; exception when others then return case when sqlstate = 'P0001' then sqlerrm else sqlstate end; end $$;
grant execute on all functions in schema t to public;

insert into auth.users (id, email) select t.id(n), 'u' || n || '@example.com' from generate_series(1, 6) n;
-- 1 head counsellor, 2 colleague, 3 student (17), 4 another student (16 today), 5 stranger, 6 student without a birth date
update public.profiles set birth_date = '2009-01-01' where id in (t.id(1), t.id(2), t.id(3), t.id(5));
update public.profiles set birth_date = current_date - interval '16 years' where id = t.id(4);
create table t.v (k text primary key, v text);
grant all on t.v to public;

set role authenticated;
select t.login(1);
insert into t.v select 'school', public.create_school('Test school', 'Sofia')::text;
insert into t.v select 'join', public.school_codes((select v from t.v where k = 'school')::uuid) ->> 'join_code';
insert into t.v select 'staff', public.school_codes((select v from t.v where k = 'school')::uuid) ->> 'staff_code';
select t.ok((select v from t.v where k = 'join') ~ '^[A-HJ-NP-Z2-9]{8}$', 'code format');
select t.ok(t.err($$update public.schools set verified = true$$) = '42501', 'staff cannot verify their own school');

select t.login(3);
insert into public.student_state (user_id, state) values (t.id(3), '{"a":1}');
select t.ok(t.err($$select public.join_school((select v from t.v where k = 'join'))$$) = 'school not verified', 'nobody joins an unverified school');
reset role;
insert into public.school_members (school_id, student_id) values ((select v from t.v where k = 'school')::uuid, t.id(3));
set role authenticated;
select t.login(1);
select t.ok((select count(*) from public.student_state) = 0, 'an unverified school reads nothing');
select t.ok(t.err(format($$insert into public.counsellor_notes (school_id, student_id, author_id, body) values (%L, %L, %L, 'x')$$, (select v from t.v where k = 'school'), t.id(3), t.id(1))) = '42501', 'no notes before verification');
reset role;
delete from public.school_members;
update public.schools set verified = true;

set role authenticated;
select t.login(3); select public.join_school((select v from t.v where k = 'join'));
select t.login(6);
select t.ok(t.err($$select public.join_school((select v from t.v where k = 'join'))$$) = 'consent required', 'no birth date, no joining');
select t.login(4);
insert into public.student_state (user_id, state) values (t.id(4), '{"b":1}');
select public.join_school((select v from t.v where k = 'join'));
select t.login(2); select public.join_school((select v from t.v where k = 'staff'));
select t.ok((select count(*) from public.student_state) = 2, 'staff of a verified school read their students');
insert into public.counsellor_notes (school_id, student_id, author_id, body) values ((select v from t.v where k = 'school')::uuid, t.id(3), t.id(2), 'note');
insert into public.counsellor_notes (school_id, student_id, author_id, body) values ((select v from t.v where k = 'school')::uuid, t.id(4), t.id(2), 'note');
select t.ok(t.err(format('select public.replace_school_code(%L, %L)', (select v from t.v where k = 'school'), 'staff')) = 'not allowed', 'a colleague cannot replace codes');
select t.ok(t.err(format('select public.remove_school_colleague(%L, %L)', (select v from t.v where k = 'school'), t.id(1))) = 'not allowed', 'a colleague cannot remove the manager');
select t.ok((select count(*) from public.school_colleagues((select v from t.v where k = 'school')::uuid)) = 2, 'staff see their colleagues');

select t.login(5);
select t.ok((select count(*) from public.student_state) = 0 and (select count(*) from public.counsellor_notes) = 0, 'a stranger reads nothing');
select t.ok((select count(*) from public.school_colleagues((select v from t.v where k = 'school')::uuid)) = 0, 'a stranger sees no staff list');
select t.ok(t.err(format('select public.replace_school_code(%L, %L)', (select v from t.v where k = 'school'), 'student')) = 'not allowed', 'a stranger cannot replace codes');
select t.login(3);
select t.ok(t.err($$select staff_code from public.schools$$) = '42501', 'a student cannot read the staff code');
select t.ok((select count(*) from public.counsellor_notes) = 0, 'a student sees no notes');

-- Deleting an account ends access, membership and notes at once.
reset role; delete from auth.users where id = t.id(4);
select t.ok((select count(*) from public.school_members where student_id = t.id(4)) = 0, 'a deleted account ends membership');
select t.ok((select count(*) from public.counsellor_notes where student_id = t.id(4)) = 0, 'and deletes the notes');
select t.ok((select count(*) from public.student_state where user_id = t.id(4)) = 0, 'and deletes the plan');
select t.ok((select count(*) from public.school_members where student_id = t.id(3)) = 1, 'other students stay');

-- The manager removes the colleague; the old staff code stops working.
set role authenticated;
select t.login(1); select public.remove_school_colleague((select v from t.v where k = 'school')::uuid, t.id(2));
select t.login(2);
select t.ok((select count(*) from public.student_state) = 0, 'a removed colleague reads nothing');
select t.ok(t.err($$select public.join_school((select v from t.v where k = 'staff'))$$) = 'invalid code', 'and cannot come back with the old code');
select t.login(1);
select t.ok(public.replace_school_code((select v from t.v where k = 'school')::uuid, 'student') <> (select v from t.v where k = 'join'), 'the student code can be replaced');

select t.login(3); delete from public.school_members where student_id = t.id(3);
reset role;
select t.ok((select count(*) from public.counsellor_notes) = 0, 'notes go when a student leaves');
delete from auth.users where id = t.id(3);
set role anon;
select t.ok(t.err(format('select * from public.school_colleagues(%L)', t.id(1))) = '42501', 'signed-out visitors cannot list staff');
reset role;
\echo all school checks passed
