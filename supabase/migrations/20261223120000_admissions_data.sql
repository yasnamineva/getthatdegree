-- Admissions data review, reminders, reports and the audit trail.
--
-- The public site reads src/data/records/*.json. These tables hold the review
-- workflow around those records: every save is a new immutable version, only a
-- human admin can approve one, and approvals are exported back to the JSON by
-- scripts/pull-approved-records.mjs.
--
-- Writes to records and reviews go through the security-definer functions
-- below, so the role, MFA, version and "not your own work" checks and the audit
-- entry happen in one transaction. No table here gives anyone access to
-- student data.

-- Roles -----------------------------------------------------------------------

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('student', 'parent', 'adviser', 'counsellor', 'researcher', 'support', 'admin'));

-- Nobody changes a role through the API, their own included. Only the secret
-- key or the project owner in the SQL editor can.
create or replace function public.keep_profile_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.role is distinct from old.role
     and coalesce(auth.role(), '') <> 'service_role'
     and not (auth.role() is null and session_user in ('postgres', 'supabase_admin')) then
    new.role = old.role;
  end if;
  return new;
end;
$$;

-- Sign-up metadata is written by the user, so it can only ever choose between
-- student and parent. Staff roles are granted afterwards by hand.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, locale)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'parent' then 'parent' else 'student' end,
    case when new.raw_user_meta_data ->> 'locale' = 'en' then 'en' else 'bg' end
  );
  return new;
end;
$$;

-- Permission helpers -----------------------------------------------------------

create function public.has_mfa() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'admin');
$$;

/* Researchers and admins: programme and source data only. */
create function public.is_data_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('researcher', 'admin'));
$$;

-- Tables -------------------------------------------------------------------------

create table public.programme_records (
  id uuid primary key default gen_random_uuid(),
  programme_id text not null check (programme_id ~ '^[a-z0-9-]{1,120}$'),
  version int not null check (version > 0),
  -- A ProgrammeRecord (src/lib/evidence.ts). Never changes once saved.
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload ->> 'programmeId' = programme_id),
  -- Hash of the payload without its status and review.
  content_hash text not null,
  status text not null default 'draft'
    check (status in ('draft', 'researching', 'needs_review', 'verified', 'published', 'stale', 'withdrawn', 'archived')),
  country text,
  field_id text,
  -- Copied out of the payload by the trigger below, for search and indexes.
  degree_level text check (degree_level in ('bachelor', 'master')),
  academic_year text,
  intake text,
  next_deadline date,
  checked_at date,
  -- Null when the version was imported from the JSON files.
  created_by uuid references auth.users (id) on delete set null,
  submitted_by uuid references auth.users (id) on delete set null,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (programme_id, version),
  constraint programme_records_approval_has_review check (status not in ('verified', 'published') or reviewed_at is not null)
);

create index programme_records_status_idx on public.programme_records (status, checked_at);
create index programme_records_search_idx on public.programme_records (country, field_id, degree_level);
create index programme_records_intake_idx on public.programme_records (academic_year, intake);
create index programme_records_deadline_idx on public.programme_records (next_deadline) where next_deadline is not null;

create table public.sources (
  id uuid primary key default gen_random_uuid(),
  url text not null unique check (url ~ '^https://' and length(url) <= 2000),
  domain text not null,
  page_title text,
  reliability_tier int not null check (reliability_tier between 1 and 4),
  retrieved_at date not null,
  created_at timestamptz not null default now()
);

create index sources_domain_idx on public.sources (domain);

create table public.source_evidence (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.sources (id) on delete restrict,
  record_id uuid not null references public.programme_records (id) on delete cascade,
  -- Path in the payload, e.g. "dates.application-close".
  field_name text not null,
  evidence_excerpt text not null,
  -- The value or rule we read from the excerpt.
  interpretation text,
  verification_status text not null,
  checked_at date not null,
  created_at timestamptz not null default now()
);

create index source_evidence_record_idx on public.source_evidence (record_id, field_name);
create index source_evidence_source_idx on public.source_evidence (source_id);

create table public.data_quality_issues (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null default 'programme' check (entity_type in ('programme', 'source', 'reminder')),
  entity_id text not null check (length(entity_id) <= 120),
  field_name text not null default '',
  issue_type text not null check (length(issue_type) <= 60),
  severity text not null default 'warning' check (severity in ('error', 'warning')),
  description text not null check (length(description) <= 1000),
  status text not null default 'open' check (status in ('open', 'resolved')),
  assigned_to uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

-- One open issue per problem, however often a job reports it.
create unique index data_quality_issues_open_idx
  on public.data_quality_issues (entity_type, entity_id, field_name, issue_type) where status = 'open';

create table public.human_review_tickets (
  id uuid primary key default gen_random_uuid(),
  category text not null check (length(category) between 1 and 60),
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high')),
  entity_type text not null default 'programme' check (length(entity_type) <= 40),
  entity_id text not null check (length(entity_id) <= 120),
  field_name text check (length(field_name) <= 120),
  summary text not null check (length(summary) between 1 and 300),
  evidence jsonb not null default '[]'::jsonb check (jsonb_typeof(evidence) = 'array'),
  recommended_action text check (length(recommended_action) <= 500),
  user_impact text check (length(user_impact) <= 500),
  origin text not null default 'staff' check (origin in ('public_report', 'system', 'staff')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'dismissed')),
  resolution text check (length(resolution) <= 1000),
  assigned_to uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index human_review_tickets_queue_idx on public.human_review_tickets (status, created_at);
create index human_review_tickets_entity_idx on public.human_review_tickets (entity_type, entity_id);

create table public.record_reviews (
  id uuid primary key default gen_random_uuid(),
  record_id uuid not null references public.programme_records (id) on delete cascade,
  decision text not null check (decision in ('approve', 'reject', 'request_research')),
  reason text not null check (length(trim(reason)) between 10 and 1000),
  reviewer_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index record_reviews_record_idx on public.record_reviews (record_id, created_at desc);

-- Deadline reminders a student asked for. The date itself is checked against
-- the catalogue when the reminder is created and again before it is sent.
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  programme_id text not null check (length(programme_id) between 1 and 120),
  date_id text not null check (length(date_id) between 1 and 120),
  date_value date not null,
  days_before int not null check (days_before between 1 and 180),
  scheduled_for date not null,
  channel text not null default 'email' check (channel in ('email')),
  status text not null default 'scheduled' check (status in ('scheduled', 'sent', 'cancelled', 'suppressed')),
  suppressed_reason text,
  provider_reference text,
  -- Set just before the first send whose outcome isn't known yet.
  attempted_at timestamptz,
  locked_until timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Asking twice for the same reminder gives one reminder.
  unique (user_id, programme_id, date_id, date_value, days_before),
  check (scheduled_for = date_value - days_before)
);

create index reminders_due_idx on public.reminders (scheduled_for) where status = 'scheduled';

-- Server-only bookkeeping: no policies, so only the secret key reaches these.
create table public.idempotency_keys (
  scope text not null,
  route text not null,
  key text not null check (length(key) between 8 and 100),
  user_id uuid references auth.users (id) on delete cascade,
  request_hash text not null,
  response_status int,
  response_body jsonb,
  created_at timestamptz not null default now(),
  primary key (scope, route, key)
);

create table public.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (bucket, window_start)
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  -- Deliberately not a foreign key: the trail outlives the account, which then
  -- leaves only this pseudonymous id.
  actor_id uuid,
  action text not null check (length(action) <= 80),
  entity_type text not null check (length(entity_type) <= 40),
  entity_id text not null check (length(entity_id) <= 120),
  request_id uuid,
  -- Field names, versions and decisions only. Never student data or free text.
  metadata_redacted jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index audit_events_entity_idx on public.audit_events (entity_type, entity_id, created_at desc);
create index audit_events_time_idx on public.audit_events (created_at desc);

-- Triggers -------------------------------------------------------------------------

create function public.reject_audit_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'audit_events is append-only';
end;
$$;

create trigger audit_events_append_only before update or delete on public.audit_events
  for each row execute function public.reject_audit_change();
create trigger audit_events_no_truncate before truncate on public.audit_events
  for each statement execute function public.reject_audit_change();

create function public.record_content_hash(p_payload jsonb) returns text
language sql stable set search_path = '' as $$
  select encode(sha256(convert_to((p_payload - 'status' - 'review')::text, 'UTF8')), 'hex');
$$;

create function public.prepare_programme_record() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.payload is distinct from old.payload or new.programme_id <> old.programme_id or new.version <> old.version then
      raise exception 'a saved version cannot change';
    end if;
    new.updated_at = now();
    return new;
  end if;
  new.content_hash = public.record_content_hash(new.payload);
  new.degree_level = new.payload ->> 'degreeLevel';
  new.academic_year = new.payload ->> 'academicYear';
  new.intake = new.payload ->> 'intake';
  new.checked_at = (new.payload ->> 'checkedAt')::date;
  new.next_deadline = (
    select min((d ->> 'date')::date)
    from jsonb_array_elements(coalesce(new.payload -> 'dates', '[]'::jsonb)) d
    where d ->> 'type' = 'application_close' and d ->> 'status' = 'confirmed'
  );
  return new;
end;
$$;

create trigger programme_records_prepare before insert or update on public.programme_records
  for each row execute function public.prepare_programme_record();

-- Keep sources and evidence queryable on their own, apart from the value we read.
create function public.store_record_evidence() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  with found as (
    select distinct on (e ->> 'url') e
    from unnest(array['requirements', 'fees', 'dates']) section,
      jsonb_array_elements(coalesce(new.payload -> section, '[]'::jsonb)) item,
      jsonb_array_elements(coalesce(item -> 'evidence', '[]'::jsonb)) e
    order by e ->> 'url', e ->> 'checkedAt' desc
  )
  insert into public.sources as s (url, domain, page_title, reliability_tier, retrieved_at)
  select e ->> 'url', split_part(split_part(e ->> 'url', '/', 3), ':', 1), e ->> 'title', (e ->> 'tier')::int, (e ->> 'checkedAt')::date
  from found
  on conflict (url) do update
    set page_title = excluded.page_title, reliability_tier = excluded.reliability_tier, retrieved_at = excluded.retrieved_at
    where excluded.retrieved_at >= s.retrieved_at;

  insert into public.source_evidence (source_id, record_id, field_name, evidence_excerpt, interpretation, verification_status, checked_at)
  select s.id, new.id, section || '.' || (item ->> 'id'), e ->> 'excerpt',
    coalesce(item ->> 'summary', item ->> 'date', item ->> 'amount'), item ->> 'status', (e ->> 'checkedAt')::date
  from unnest(array['requirements', 'fees', 'dates']) section,
    jsonb_array_elements(coalesce(new.payload -> section, '[]'::jsonb)) item,
    jsonb_array_elements(coalesce(item -> 'evidence', '[]'::jsonb)) e
    join public.sources s on s.url = e ->> 'url';
  return null;
end;
$$;

create trigger programme_records_evidence after insert on public.programme_records
  for each row execute function public.store_record_evidence();

create trigger human_review_tickets_touch before update on public.human_review_tickets
  for each row execute function public.touch_updated_at();
create trigger reminders_touch before update on public.reminders
  for each row execute function public.touch_updated_at();

-- The version that counts for each programme. Runs with the reader's own rights.
create view public.current_programme_records with (security_invoker = true) as
  select distinct on (programme_id) * from public.programme_records order by programme_id, version desc;

-- Record workflow --------------------------------------------------------------------

create function public.require_data_staff(p_admin boolean) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'unauthenticated'; end if;
  if p_admin and not public.is_admin() then raise exception 'forbidden'; end if;
  if not public.is_data_staff() then raise exception 'forbidden'; end if;
  if not public.has_mfa() then raise exception 'mfa_required'; end if;
end;
$$;

-- Saves a new draft version. p_base_version is the version the editor started
-- from (0 for a new record), so two people can't overwrite each other.
create function public.save_programme_record(p_payload jsonb, p_country text, p_field text, p_base_version int, p_request_id uuid)
returns public.programme_records
language plpgsql volatile security definer set search_path = '' as $$
declare
  pid text := p_payload ->> 'programmeId';
  latest public.programme_records;
  saved public.programme_records;
begin
  perform public.require_data_staff(false);
  perform pg_advisory_xact_lock(hashtextextended(pid, 0));
  select * into latest from public.programme_records where programme_id = pid order by version desc limit 1;
  if coalesce(latest.version, 0) <> coalesce(p_base_version, 0) then raise exception 'conflict'; end if;
  if latest.id is not null and latest.content_hash = public.record_content_hash(p_payload) then return latest; end if;

  insert into public.programme_records (programme_id, version, payload, content_hash, status, country, field_id, created_by)
  values (pid, coalesce(latest.version, 0) + 1, p_payload, '', 'draft', p_country, p_field, (select auth.uid()))
  returning * into saved;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, request_id, metadata_redacted)
  values ((select auth.uid()), 'record.saved', 'programme', pid, p_request_id, jsonb_build_object(
    'version', saved.version,
    'changed', (select coalesce(jsonb_agg(k), '[]'::jsonb) from jsonb_object_keys(p_payload) k where p_payload -> k is distinct from latest.payload -> k)
  ));
  return saved;
end;
$$;

create function public.submit_programme_record(p_programme_id text, p_request_id uuid) returns public.programme_records
language plpgsql volatile security definer set search_path = '' as $$
declare
  latest public.programme_records;
begin
  perform public.require_data_staff(false);
  perform pg_advisory_xact_lock(hashtextextended(p_programme_id, 0));
  select * into latest from public.programme_records where programme_id = p_programme_id order by version desc limit 1;
  if latest.id is null then raise exception 'not_found'; end if;
  if latest.status not in ('draft', 'researching', 'stale') then raise exception 'invalid_state'; end if;

  update public.programme_records
  set status = 'needs_review', submitted_by = (select auth.uid()), submitted_at = now(), reviewed_at = null
  where id = latest.id returning * into latest;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, request_id, metadata_redacted)
  values ((select auth.uid()), 'record.submitted', 'programme', p_programme_id, p_request_id, jsonb_build_object('version', latest.version));
  return latest;
end;
$$;

-- approve -> verified, reject -> withdrawn (its values must not be shown),
-- request_research -> researching.
create function public.decide_programme_record(p_record_id uuid, p_decision text, p_reason text, p_request_id uuid)
returns public.programme_records
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  rec public.programme_records;
begin
  perform public.require_data_staff(true);
  select * into rec from public.programme_records where id = p_record_id;
  if rec.id is null then raise exception 'not_found'; end if;
  perform pg_advisory_xact_lock(hashtextextended(rec.programme_id, 0));
  -- Read again: it may have changed while we waited for the lock.
  select * into rec from public.programme_records where id = p_record_id;
  if rec.status <> 'needs_review'
     or exists (select 1 from public.programme_records n where n.programme_id = rec.programme_id and n.version > rec.version) then
    raise exception 'invalid_state';
  end if;
  if p_decision = 'approve' and (uid is not distinct from rec.submitted_by or uid is not distinct from rec.created_by) then
    raise exception 'self_approval';
  end if;

  insert into public.record_reviews (record_id, decision, reason, reviewer_id) values (rec.id, p_decision, p_reason, uid);
  update public.programme_records
  set reviewed_at = now(),
      status = case p_decision when 'approve' then 'verified' when 'reject' then 'withdrawn' else 'researching' end
  where id = rec.id returning * into rec;

  insert into public.audit_events (actor_id, action, entity_type, entity_id, request_id, metadata_redacted)
  values (uid, 'record.' || p_decision, 'programme', rec.programme_id, p_request_id, jsonb_build_object('version', rec.version));
  return rec;
end;
$$;

-- Used by scripts/push-records.mjs with the secret key. Content we already hold
-- in any version is left alone, so human decisions on it stand.
create function public.import_programme_record(p_payload jsonb, p_country text, p_field text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  pid text := p_payload ->> 'programmeId';
  latest public.programme_records;
begin
  perform pg_advisory_xact_lock(hashtextextended(pid, 0));
  if exists (select 1 from public.programme_records where programme_id = pid and content_hash = public.record_content_hash(p_payload)) then
    return 'unchanged';
  end if;
  select * into latest from public.programme_records where programme_id = pid order by version desc limit 1;
  -- Someone is working on a newer version in the console: don't bury it.
  if latest.created_by is not null and latest.status in ('draft', 'researching', 'needs_review') then return 'open_draft'; end if;

  insert into public.programme_records (programme_id, version, payload, content_hash, status, country, field_id)
  values (pid, coalesce(latest.version, 0) + 1, p_payload, '', 'needs_review', p_country, p_field);
  insert into public.audit_events (action, entity_type, entity_id, metadata_redacted)
  values ('record.imported', 'programme', pid, jsonb_build_object('version', coalesce(latest.version, 0) + 1));
  return case when latest.id is null then 'created' else 'new_version' end;
end;
$$;

create function public.update_review_ticket(p_ticket_id uuid, p_status text, p_resolution text, p_request_id uuid)
returns public.human_review_tickets
language plpgsql volatile security definer set search_path = '' as $$
declare
  ticket public.human_review_tickets;
begin
  perform public.require_data_staff(false);
  if p_status in ('resolved', 'dismissed') and length(trim(coalesce(p_resolution, ''))) < 10 then raise exception 'invalid'; end if;
  update public.human_review_tickets
  set status = p_status,
      resolution = coalesce(p_resolution, resolution),
      assigned_to = (select auth.uid()),
      resolved_at = case when p_status in ('resolved', 'dismissed') then now() end
  where id = p_ticket_id returning * into ticket;
  if ticket.id is null then raise exception 'not_found'; end if;
  insert into public.audit_events (actor_id, action, entity_type, entity_id, request_id, metadata_redacted)
  values ((select auth.uid()), 'ticket.' || p_status, 'ticket', p_ticket_id::text, p_request_id, jsonb_build_object('category', ticket.category));
  return ticket;
end;
$$;

-- Reminders --------------------------------------------------------------------------

-- Creates the caller's reminders, once each. Past reminder days are left out;
-- the result lists what was really scheduled.
create function public.schedule_reminders(p_programme_id text, p_date_id text, p_date_value date, p_days int[])
returns setof public.reminders
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'unauthenticated'; end if;
  if not public.can_store_data(uid) then raise exception 'consent_required'; end if;
  if coalesce(cardinality(p_days), 0) not between 1 and 10 then raise exception 'invalid'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 1));
  if (select count(*) from public.reminders where user_id = uid and status = 'scheduled') + cardinality(p_days) > 200 then
    raise exception 'too_many';
  end if;

  -- The university moved the date: reminders for the old one no longer apply.
  update public.reminders set status = 'cancelled'
  where user_id = uid and programme_id = p_programme_id and date_id = p_date_id and date_value <> p_date_value and status = 'scheduled';

  return query
    insert into public.reminders as r (user_id, programme_id, date_id, date_value, days_before, scheduled_for)
    select uid, p_programme_id, p_date_id, p_date_value, d, p_date_value - d
    from (select distinct unnest(p_days) as d) days
    where p_date_value - d > current_date
    on conflict (user_id, programme_id, date_id, date_value, days_before) do update
      set status = case when r.status in ('cancelled', 'suppressed') then 'scheduled' else r.status end,
          suppressed_reason = null,
          attempted_at = case when r.status in ('cancelled', 'suppressed') then null else r.attempted_at end
    returning r.*;
end;
$$;

-- Server bookkeeping -------------------------------------------------------------------

create function public.take_rate_limit(p_bucket text, p_max int, p_window_seconds int) returns boolean
language plpgsql volatile security definer set search_path = '' as $$
declare
  used int;
begin
  insert into public.rate_limits as l (bucket, window_start)
  values (p_bucket, to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds))
  on conflict (bucket, window_start) do update set hits = l.hits + 1
  returning hits into used;
  return used <= p_max;
end;
$$;

-- Retention, run daily by the reminder job.
create function public.purge_operational_data() returns void
language sql volatile security definer set search_path = '' as $$
  delete from public.idempotency_keys where created_at < now() - interval '2 days';
  delete from public.rate_limits where window_start < now() - interval '2 days';
  delete from public.reminders where status <> 'scheduled' and date_value < current_date - 365;
$$;

-- Row-level security ----------------------------------------------------------------------

alter table public.programme_records enable row level security;
alter table public.sources enable row level security;
alter table public.source_evidence enable row level security;
alter table public.data_quality_issues enable row level security;
alter table public.human_review_tickets enable row level security;
alter table public.record_reviews enable row level security;
alter table public.reminders enable row level security;
alter table public.idempotency_keys enable row level security;
alter table public.rate_limits enable row level security;
alter table public.audit_events enable row level security;

-- Supabase may grant everything on new tables; start from nothing.
revoke all on public.programme_records, public.sources, public.source_evidence, public.data_quality_issues,
  public.human_review_tickets, public.record_reviews, public.reminders, public.idempotency_keys, public.rate_limits,
  public.audit_events, public.current_programme_records from public, anon, authenticated;

grant select on public.programme_records, public.sources, public.source_evidence, public.data_quality_issues,
  public.human_review_tickets, public.record_reviews, public.audit_events, public.current_programme_records to authenticated;
grant insert, update on public.data_quality_issues to authenticated;
-- A user can only change the status, and the policy only allows cancelling.
grant select, update (status) on public.reminders to authenticated;

grant select, insert, update, delete on public.programme_records, public.sources, public.source_evidence, public.data_quality_issues,
  public.human_review_tickets, public.record_reviews, public.reminders, public.idempotency_keys, public.rate_limits to service_role;
grant select on public.current_programme_records to service_role;
revoke all on public.audit_events from service_role;
grant select, insert on public.audit_events to service_role;

create policy "Data staff read records" on public.programme_records
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff read sources" on public.sources
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff read evidence" on public.source_evidence
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff read reviews" on public.record_reviews
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff read tickets" on public.human_review_tickets
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Admins read the audit trail" on public.audit_events
  for select to authenticated using ((select public.is_admin()) and (select public.has_mfa()));

create policy "Data staff read issues" on public.data_quality_issues
  for select to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff open issues" on public.data_quality_issues
  for insert to authenticated with check ((select public.is_data_staff()) and (select public.has_mfa()));
create policy "Data staff update issues" on public.data_quality_issues
  for update to authenticated using ((select public.is_data_staff()) and (select public.has_mfa()))
  with check ((select public.is_data_staff()) and (select public.has_mfa()));

create policy "Users read their own reminders" on public.reminders
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users cancel their own reminders" on public.reminders
  for update to authenticated using ((select auth.uid()) = user_id and status in ('scheduled', 'suppressed'))
  with check ((select auth.uid()) = user_id and status = 'cancelled');

-- Function privileges: nothing runs for signed-out visitors.
revoke execute on function
  public.has_mfa(), public.is_admin(), public.is_data_staff(), public.require_data_staff(boolean),
  public.reject_audit_change(), public.record_content_hash(jsonb), public.prepare_programme_record(), public.store_record_evidence(),
  public.save_programme_record(jsonb, text, text, int, uuid), public.submit_programme_record(text, uuid),
  public.decide_programme_record(uuid, text, text, uuid), public.import_programme_record(jsonb, text, text),
  public.update_review_ticket(uuid, text, text, uuid), public.schedule_reminders(text, text, date, int[]),
  public.take_rate_limit(text, int, int), public.purge_operational_data()
  from public, anon, authenticated;

grant execute on function
  public.has_mfa(), public.is_admin(), public.is_data_staff(),
  public.save_programme_record(jsonb, text, text, int, uuid), public.submit_programme_record(text, uuid),
  public.decide_programme_record(uuid, text, text, uuid), public.update_review_ticket(uuid, text, text, uuid),
  public.schedule_reminders(text, text, date, int[])
  to authenticated;

grant execute on function
  public.record_content_hash(jsonb), public.import_programme_record(jsonb, text, text), public.take_rate_limit(text, int, int), public.purge_operational_data()
  to service_role;
