-- Behaviour checks for supabase/migrations/20261224120000_outcomes.sql on a
-- plain local Postgres, with a small stand-in for Supabase's auth schema and
-- roles. Use an empty throwaway database, never a real project:
--
--   createdb outcomes_test
--   psql -v ON_ERROR_STOP=1 -d outcomes_test -f tests/outcomes.sql
--
-- It stops at the first failed check and ends with "all outcome checks passed".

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
\ir ../supabase/migrations/20261227120000_api_grants.sql
\ir ../supabase/migrations/20261227130000_birth_date_lock.sql
\ir ../supabase/migrations/20261227140000_abuse_limits.sql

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
create function t.row(p text, d text, y int default 2025) returns jsonb language sql as $$
  select jsonb_build_object('programme_id', p, 'intake_year', y, 'decision', d, 'decided_month', '2025-07-01', 'grade_band', 'good', 'diploma_type', 'bulgarian', 'score', 30) $$;
grant execute on all functions in schema t to public;

insert into auth.users (id, email) select t.id(n), 'u' || n || '@example.com' from generate_series(1, 100) n;
update public.profiles set birth_date = '2008-01-01' where id <> t.id(99);
update public.profiles set birth_date = current_date - interval '13 years' where id = t.id(98);
update public.profiles set role = 'parent' where id = t.id(97);

-- Who may share ------------------------------------------------------------------
set role anon;
select t.ok(t.err($$select * from public.shared_outcomes$$) = '42501', 'anon cannot read rows');
select t.ok(t.err($$select * from public.programme_outcomes('p')$$) = '42501', 'anon cannot call the figures function');
select t.ok(t.err($$select public.share_outcomes('v1', '[]')$$) = '42501', 'anon cannot share');
set role service_role;
select t.ok(t.err($$select * from public.shared_outcomes$$) = '42501', 'the secret key cannot read raw rows');
select t.ok(t.err($$select public.release_outcome_figures(2025)$$) = '42501', 'the secret key cannot release figures');
set role authenticated;
select t.login(99);
select t.ok(t.err($$select public.share_outcomes('v1', jsonb_build_array(t.row('p', 'offer')))$$) = 'consent_required', 'no birth date, no sharing');
select t.login(97);
select t.ok(t.err($$select public.share_outcomes('v1', jsonb_build_array(t.row('p', 'offer')))$$) = 'forbidden', 'parents cannot share');
select t.login(98);
select t.ok(t.err($$select public.share_outcomes('v1', jsonb_build_array(t.row('p', 'offer')))$$) = 'consent_required', 'under 14 needs a parent');

-- Parental consent allows it, and withdrawing it deletes the rows.
reset role;
insert into public.parental_consents (student_id, parent_email, status) values (t.id(98), 'p@example.com', 'granted');
set role authenticated;
select t.ok(t.err($$select public.share_outcomes('v1', jsonb_build_array(t.row('p', 'offer')))$$) is null, 'under 14 with consent can share');
reset role;
update public.parental_consents set status = 'revoked' where student_id = t.id(98);
select t.ok((select count(*) from public.shared_outcomes where user_id = t.id(98)) = 0, 'withdrawn parental consent deletes the rows');

-- Own rows only --------------------------------------------------------------------
set role authenticated;
select t.login(1);
select public.share_outcomes('v1', jsonb_build_array(t.row('p', 'offer'), t.row('q', 'rejected')));
select t.ok((select count(*) from public.shared_outcomes) = 2, 'a student sees their own rows');
select t.ok(t.err($$insert into public.shared_outcomes (user_id, programme_id, intake_year, decision, consent_version) values (t.id(1), 'z', 2025, 'offer', 'v')$$) = '42501', 'no direct insert');
select t.ok(t.err($$update public.shared_outcomes set decision = 'offer'$$) = '42501', 'no direct update');
select t.ok(t.err($$select * from public.outcome_figures$$) = '42501', 'no direct read of figures');
select t.ok(t.err($$select public.release_outcome_figures(2025)$$) = '42501', 'users cannot release');
select t.login(2);
select t.ok((select count(*) from public.shared_outcomes) = 0, 'others see nothing');
delete from public.shared_outcomes;
select t.login(1);
select t.ok((select count(*) from public.shared_outcomes) = 2, 'others delete nothing');
select public.share_outcomes('v2', jsonb_build_array(t.row('p', 'rejected')));
select t.ok((select string_agg(programme_id || decision || consent_version, ',') from public.shared_outcomes) = 'prejectedv2', 'the list replaces the rows');
select t.ok(t.err($$select public.share_outcomes('v1', '[{"programme_id":"p","intake_year":2025,"decision":"offer","score":101}]')$$) = '23514', 'exact large scores are refused');
select t.ok(t.err($$select public.share_outcomes('v1', '[{"programme_id":"p","intake_year":2025,"decision":"offer","decided_month":"2025-07-14"}]')$$) = '23514', 'exact days are refused');
select t.ok(t.err($$select public.share_outcomes('v1', '[{"programme_id":"p","intake_year":2025,"decision":"offer","decided_month":"2090-07-01"}]')$$) = 'invalid', 'future months are refused');
select t.ok(t.err($$select public.share_outcomes('v1', '{}')$$) = 'invalid', 'only lists');
select t.ok((select string_agg(decision, ',') from public.shared_outcomes) = 'rejected', 'a refused list changes nothing');
delete from public.shared_outcomes;
select t.ok((select count(*) from public.shared_outcomes) = 0, 'withdrawing deletes the rows');

-- Release rules -------------------------------------------------------------------
reset role;
create function t.fill(p text, d text, first int, last int, y int default 2025) returns void language sql as $$
  insert into public.shared_outcomes (user_id, programme_id, intake_year, decision, consent_version)
  select t.id(n), p, y, d, 'v1' from generate_series(first, last) n $$;
select t.fill('enough', 'offer', 1, 9), t.fill('enough', 'conditional_offer', 10, 14), t.fill('enough', 'rejected', 20, 29), t.fill('enough', 'waitlisted', 30, 37),
  t.fill('enough', 'no_reply', 40, 44),
  t.fill('nine', 'offer', 1, 40), t.fill('nine', 'rejected', 41, 49),
  t.fill('all-offers', 'offer', 1, 40),
  t.fill('withdrawn-only', 'offer', 1, 40), t.fill('withdrawn-only', 'withdrawn', 41, 60),
  t.fill('next-year', 'offer', 1, 20, 2099), t.fill('next-year', 'rejected', 21, 40, 2099);

select t.ok(t.err($$select public.release_outcome_figures(2099)$$) = 'not_ready', 'a year that is not over cannot be released');
select t.ok(public.release_outcome_figures(2025) = 1, 'only the programme with two groups of 10 is released');

set role service_role;
select t.ok((select (students, offers, not_admitted)::text from public.programme_outcomes('enough')) = '(25,10,15)', 'counts are rounded down');
select t.ok(not exists (select 1 from public.programme_outcomes('nine')), 'a group of 9 hides everything, the big group and the total too');
select t.ok(not exists (select 1 from public.programme_outcomes('all-offers')), 'an empty group hides everything: it would tell what happened to everyone');
select t.ok(not exists (select 1 from public.programme_outcomes('withdrawn-only')), 'withdrawn is not counted as turned down');

-- Numbers never move afterwards, and cannot be recalculated.
reset role;
delete from public.shared_outcomes where user_id = t.id(1);
delete from auth.users where id = t.id(2);
select t.ok((select count(*) from public.shared_outcomes where user_id = t.id(2)) = 0, 'closing the account deletes the rows');
select t.ok(t.err($$select public.release_outcome_figures(2025)$$) = '23505', 'a year is released once');
select t.ok((select (students, offers, not_admitted)::text from public.programme_outcomes('enough')) = '(25,10,15)', 'released figures stay as they were');

\echo all outcome checks passed
