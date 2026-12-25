-- Closes gaps in the school feature before a pilot with real students:
-- a school must be verified by GetThatDegree before students can join or staff
-- can read a plan; leaked codes can be replaced and colleagues removed; notes
-- go when a student leaves; withdrawn parental consent ends access at once.
--
-- Verify a school in the SQL editor, after checking it with the head teacher:
--   update public.schools set verified = true where id = '...';

-- Nobody at a school reads a plan unless the school is verified and the
-- student may still store data (14+, or a parent's consent in force).
create or replace function public.staff_sees_student(student uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.can_store_data(student) and exists (
    select 1 from public.school_members m
    join public.school_staff s on s.school_id = m.school_id
    join public.schools c on c.id = m.school_id
    where m.student_id = student and s.user_id = (select auth.uid()) and c.verified
  );
$$;

-- Codes come from the secure generator behind gen_random_uuid(). Bytes 6 and 8
-- hold the fixed version and variant bits, so they are skipped.
create or replace function public.new_school_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  bytes bytea;
  code text;
  i int;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    code := '';
    foreach i in array array[0, 1, 2, 3, 4, 5, 9, 10] loop
      code := code || substr(alphabet, 1 + get_byte(bytes, i) % 32, 1);
    end loop;
    exit when not exists (select 1 from public.schools where join_code = code or staff_code = code);
  end loop;
  return code;
end;
$$;

create or replace function public.join_school(p_code text) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  code text := upper(trim(p_code));
  s public.schools;
begin
  if uid is null then raise exception 'not signed in'; end if;
  select * into s from public.schools where join_code = code;
  if found then
    if not s.verified then raise exception 'school not verified'; end if;
    if not public.can_store_data(uid) then raise exception 'consent required'; end if;
    delete from public.school_members where student_id = uid and school_id <> s.id;
    insert into public.school_members (school_id, student_id) values (s.id, uid) on conflict (student_id) do nothing;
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

-- The person who created the school manages codes and colleagues. If they
-- leave, set created_by to another staff member in the SQL editor.
create function public.manages_school(school uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_school_staff(school)
    and exists (select 1 from public.schools s where s.id = school and s.created_by = (select auth.uid()));
$$;

create function public.replace_school_code(p_school uuid, p_kind text) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare
  code text;
begin
  if public.manages_school(p_school) is not true then raise exception 'not allowed'; end if;
  code := public.new_school_code();
  if p_kind = 'staff' then
    update public.schools set staff_code = code where id = p_school;
  elsif p_kind = 'student' then
    update public.schools set join_code = code where id = p_school;
  else
    raise exception 'unknown code';
  end if;
  return code;
end;
$$;

create function public.school_colleagues(p_school uuid) returns table (user_id uuid, name text, is_manager boolean, is_me boolean)
language sql stable security definer set search_path = '' as $$
  select st.user_id, p.display_name, coalesce(c.created_by = st.user_id, false), st.user_id = (select auth.uid())
  from public.school_staff st
  join public.schools c on c.id = st.school_id
  left join public.profiles p on p.id = st.user_id
  where st.school_id = p_school and public.is_school_staff(p_school)
  order by st.created_at;
$$;

-- Removes a colleague and replaces the staff code, which they still know.
create function public.remove_school_colleague(p_school uuid, p_user uuid) returns void
language plpgsql volatile security definer set search_path = '' as $$
begin
  if public.manages_school(p_school) is not true or p_user = (select auth.uid()) then raise exception 'not allowed'; end if;
  delete from public.school_staff where school_id = p_school and user_id = p_user;
  update public.schools set staff_code = public.new_school_code() where id = p_school;
end;
$$;

-- Notes about a student go when they leave or are removed.
create function public.delete_notes_on_leave() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.counsellor_notes n where n.school_id = old.school_id and n.student_id = old.student_id;
  return old;
end;
$$;

create trigger school_members_delete_notes
  after delete on public.school_members
  for each row execute function public.delete_notes_on_leave();

-- Leaves the school when a parent withdraws consent for a child under 14.
create function public.leave_school_without_consent() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if not public.can_store_data(old.student_id) then
    delete from public.school_members m where m.student_id = old.student_id;
  end if;
  return null;
end;
$$;

create trigger parental_consents_end_school_access
  after update or delete on public.parental_consents
  for each row execute function public.leave_school_without_consent();

drop policy "Staff write notes about their students" on public.counsellor_notes;
create policy "Staff write notes about their students" on public.counsellor_notes
  for insert to authenticated with check (
    author_id = (select auth.uid())
    and public.is_school_staff(school_id)
    and public.staff_sees_student(student_id)
    and exists (select 1 from public.school_members m where m.school_id = counsellor_notes.school_id and m.student_id = counsellor_notes.student_id)
  );

revoke execute on function
  public.manages_school(uuid), public.replace_school_code(uuid, text), public.school_colleagues(uuid),
  public.remove_school_colleague(uuid, uuid), public.delete_notes_on_leave(), public.leave_school_without_consent()
  from public, anon, authenticated;
grant execute on function
  public.replace_school_code(uuid, text), public.school_colleagues(uuid), public.remove_school_colleague(uuid, uuid)
  to authenticated;
