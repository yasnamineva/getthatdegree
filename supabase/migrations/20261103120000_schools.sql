-- Free counsellor dashboard (ROADMAP §14, after Xello / Cialfo / Unifrog).
-- A counsellor creates a school and gets two codes: students join with the
-- student code (opt-in, they can leave at any time) and colleagues with the
-- staff code. Staff can read the plans of their school's students and keep
-- private notes. Joining and creating go through security-definer functions
-- so codes are checked in one place; everything else is row-level security.

create table public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 160),
  city text check (length(city) <= 80),
  join_code text not null unique,
  staff_code text not null unique,
  -- Set by GetThatDegree staff after checking the school; shown to students.
  verified boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.school_staff (
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (school_id, user_id)
);

create table public.school_members (
  school_id uuid not null references public.schools (id) on delete cascade,
  -- One school per student.
  student_id uuid primary key references auth.users (id) on delete cascade,
  class_label text check (length(class_label) <= 20),
  joined_at timestamptz not null default now()
);

create index school_members_school_idx on public.school_members (school_id);

create table public.counsellor_notes (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  student_id uuid not null references auth.users (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  body text not null check (length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index counsellor_notes_student_idx on public.counsellor_notes (school_id, student_id, created_at desc);

-- Helpers (security definer so policies don't recurse through each other).

create function public.is_school_staff(school uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.school_staff s where s.school_id = school and s.user_id = (select auth.uid()));
$$;

create function public.staff_sees_student(student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.school_members m
    join public.school_staff s on s.school_id = m.school_id
    where m.student_id = student and s.user_id = (select auth.uid())
  );
$$;

create function public.new_school_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..8 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.schools where join_code = code or staff_code = code);
  end loop;
  return code;
end;
$$;

-- Create a school; the caller becomes its first staff member.
create function public.create_school(p_name text, p_city text) returns uuid
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  school uuid;
begin
  if uid is null then raise exception 'not signed in'; end if;
  if (select count(*) from public.school_staff where user_id = uid) >= 5 then raise exception 'too many schools'; end if;
  insert into public.schools (name, city, join_code, staff_code, created_by)
  values (trim(p_name), nullif(trim(p_city), ''), public.new_school_code(), public.new_school_code(), uid)
  returning id into school;
  insert into public.school_staff (school_id, user_id) values (school, uid);
  return school;
end;
$$;

-- Join with a code: the student code makes the caller a member (replacing any
-- previous school), the staff code makes them staff. Returns the school and how.
create function public.join_school(p_code text) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  code text := upper(trim(p_code));
  s public.schools;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into s from public.schools where join_code = code;
  if found then
    if not public.can_store_data(uid) then raise exception 'consent required'; end if;
    delete from public.school_members where student_id = uid;
    insert into public.school_members (school_id, student_id) values (s.id, uid);
    return json_build_object('school_id', s.id, 'name', s.name, 'as', 'student');
  end if;
  select * into s from public.schools where staff_code = code;
  if found then
    insert into public.school_staff (school_id, user_id) values (s.id, uid) on conflict do nothing;
    return json_build_object('school_id', s.id, 'name', s.name, 'as', 'staff');
  end if;
  raise exception 'invalid code';
end;
$$;

revoke execute on function public.create_school(text, text), public.join_school(text), public.new_school_code() from public, anon;
grant execute on function public.create_school(text, text), public.join_school(text) to authenticated;

-- Row-level security ----------------------------------------------------------------

alter table public.schools enable row level security;
alter table public.school_staff enable row level security;
alter table public.school_members enable row level security;
alter table public.counsellor_notes enable row level security;

create policy "Staff see their schools" on public.schools
  for select to authenticated using (public.is_school_staff(id));

-- Members see the school's name, but not its codes (column privileges below).
create policy "Members see their school" on public.schools
  for select to authenticated using (exists (select 1 from public.school_members m where m.school_id = id and m.student_id = (select auth.uid())));

create policy "Staff rename their school" on public.schools
  for update to authenticated using (public.is_school_staff(id)) with check (public.is_school_staff(id));

-- Codes are readable only through school_codes() (staff only); members must
-- never see the staff code.
revoke select on public.schools from authenticated;
grant select (id, name, city, verified, created_at) on public.schools to authenticated;

create function public.school_codes(school uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('join_code', s.join_code, 'staff_code', s.staff_code)
  from public.schools s where s.id = school and public.is_school_staff(s.id);
$$;

revoke execute on function public.school_codes(uuid) from public, anon;
grant execute on function public.school_codes(uuid) to authenticated;

-- Codes and verification are not editable from the browser.
revoke update on public.schools from authenticated;
grant update (name, city) on public.schools to authenticated;

create policy "Staff see colleagues" on public.school_staff
  for select to authenticated using (public.is_school_staff(school_id));

create policy "Staff leave a school" on public.school_staff
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Students see their membership" on public.school_members
  for select to authenticated using (student_id = (select auth.uid()));

create policy "Staff see their students" on public.school_members
  for select to authenticated using (public.is_school_staff(school_id));

create policy "Students leave their school" on public.school_members
  for delete to authenticated using (student_id = (select auth.uid()));

create policy "Staff remove students" on public.school_members
  for delete to authenticated using (public.is_school_staff(school_id));

create policy "Staff label classes" on public.school_members
  for update to authenticated using (public.is_school_staff(school_id)) with check (public.is_school_staff(school_id));

revoke update on public.school_members from authenticated;
grant update (class_label) on public.school_members to authenticated;

create policy "Staff read notes" on public.counsellor_notes
  for select to authenticated using (public.is_school_staff(school_id));

create policy "Staff write notes about their students" on public.counsellor_notes
  for insert to authenticated with check (
    author_id = (select auth.uid())
    and public.is_school_staff(school_id)
    and exists (select 1 from public.school_members m where m.school_id = counsellor_notes.school_id and m.student_id = counsellor_notes.student_id)
  );

create policy "Authors delete their notes" on public.counsellor_notes
  for delete to authenticated using (author_id = (select auth.uid()));

-- Staff read the plans and profiles of their school's students.
create policy "School staff read student state" on public.student_state
  for select to authenticated using (public.staff_sees_student(user_id));

create policy "School staff read student profile" on public.profiles
  for select to authenticated using (public.staff_sees_student(id));
