-- GetThatDegree Phase 1: accounts, the student's saved state, parental consent
-- (Bulgarian GDPR digital-consent age is 14) and read-only parent access.
-- Every table has row-level security; the browser only ever uses the
-- publishable key, so these policies are the access control.

-- Profiles -------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'parent', 'adviser', 'admin')),
  display_name text,
  locale text not null default 'bg' check (locale in ('bg', 'en')),
  birth_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "Users update their own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Role is not user-editable: it comes from sign-up metadata or the secret key.
create function public.keep_profile_role() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.role <> old.role and coalesce(auth.role(), '') <> 'service_role' then
    new.role = old.role;
  end if;
  return new;
end;
$$;

create trigger profiles_keep_role before update on public.profiles
  for each row execute function public.keep_profile_role();

-- Create a profile for every new user. Parents invited for consent sign up
-- with role "parent" in their metadata; everyone else is a student.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, locale)
  values (
    new.id,
    case when new.raw_user_meta_data ->> 'role' = 'parent' then 'parent' else 'student' end,
    coalesce(nullif(new.raw_user_meta_data ->> 'locale', ''), 'bg')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Student state ----------------------------------------------------------------
-- Phase 1 stores the app's student document (src/lib/student-store.ts) as
-- JSON, mirroring the local store. Hot paths get normalised tables later.

create table public.student_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.student_state enable row level security;

create policy "Students read their own state" on public.student_state
  for select to authenticated using ((select auth.uid()) = user_id);

-- Parental consent ---------------------------------------------------------------

create table public.parental_consents (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  parent_email text not null check (position('@' in parent_email) > 1),
  parent_id uuid references auth.users (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'granted', 'revoked')),
  requested_at timestamptz not null default now(),
  decided_at timestamptz
);

create index parental_consents_student_idx on public.parental_consents (student_id);

alter table public.parental_consents enable row level security;

create policy "Students see their consent requests" on public.parental_consents
  for select to authenticated using ((select auth.uid()) = student_id);

create policy "Parents see requests addressed to them" on public.parental_consents
  for select to authenticated using (lower(parent_email) = lower((select auth.jwt() ->> 'email')));

-- Requests are created and decided by server routes using the secret key,
-- so there are no insert/update policies for normal users.

-- Students under 14 may only store data once a parent has consented.
create function public.can_store_data(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select p.birth_date is not null and (p.birth_date > (current_date - interval '14 years')::date) = false
       from public.profiles p where p.id = uid),
    false
  )
  or exists (
    select 1 from public.parental_consents c where c.student_id = uid and c.status = 'granted'
  );
$$;

create policy "Students write their own state" on public.student_state
  for insert to authenticated with check ((select auth.uid()) = user_id and public.can_store_data(user_id));

create policy "Students update their own state" on public.student_state
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and public.can_store_data(user_id));

create policy "Students delete their own state" on public.student_state
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Parent links ------------------------------------------------------------------

create table public.parent_links (
  parent_id uuid not null references auth.users (id) on delete cascade,
  student_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id)
);

alter table public.parent_links enable row level security;

create policy "Parents see their links" on public.parent_links
  for select to authenticated using ((select auth.uid()) = parent_id);

create policy "Students see who is linked" on public.parent_links
  for select to authenticated using ((select auth.uid()) = student_id);

create policy "Students can remove a parent link" on public.parent_links
  for delete to authenticated using ((select auth.uid()) = student_id);

-- Linked parents get read-only access to the student's state and profile.
create policy "Linked parents read student state" on public.student_state
  for select to authenticated using (
    exists (select 1 from public.parent_links l where l.parent_id = (select auth.uid()) and l.student_id = user_id)
  );

create policy "Linked parents read student profile" on public.profiles
  for select to authenticated using (
    exists (select 1 from public.parent_links l where l.parent_id = (select auth.uid()) and l.student_id = id)
  );

-- updated_at ------------------------------------------------------------------------

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

create trigger student_state_touch before update on public.student_state
  for each row execute function public.touch_updated_at();
