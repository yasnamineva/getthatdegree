-- Parent suggestions (after SCOIR's "parent suggests, student decides") and the
-- weekly parent digest opt-out. Parents can only suggest to students they are
-- linked to; only the student decides.

alter table public.profiles add column digest_opt_in boolean not null default true;

create table public.parent_suggestions (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references auth.users (id) on delete cascade,
  student_id uuid not null references auth.users (id) on delete cascade,
  programme_id text not null check (length(programme_id) between 1 and 120),
  note text check (length(note) <= 500),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (parent_id, student_id, programme_id)
);

create index parent_suggestions_student_idx on public.parent_suggestions (student_id, status);

alter table public.parent_suggestions enable row level security;

create policy "Parents see their suggestions" on public.parent_suggestions
  for select to authenticated using ((select auth.uid()) = parent_id);

create policy "Linked parents suggest" on public.parent_suggestions
  for insert to authenticated with check (
    (select auth.uid()) = parent_id
    and status = 'pending'
    and exists (select 1 from public.parent_links l where l.parent_id = (select auth.uid()) and l.student_id = parent_suggestions.student_id)
  );

create policy "Parents withdraw pending suggestions" on public.parent_suggestions
  for delete to authenticated using ((select auth.uid()) = parent_id and status = 'pending');

create policy "Students see suggestions for them" on public.parent_suggestions
  for select to authenticated using ((select auth.uid()) = student_id);

-- Students may only change the status; the trigger below keeps everything else fixed.
create policy "Students decide on suggestions" on public.parent_suggestions
  for update to authenticated using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id and status in ('accepted', 'declined'));

create function public.lock_suggestion_fields() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.parent_id = old.parent_id;
    new.student_id = old.student_id;
    new.programme_id = old.programme_id;
    new.note = old.note;
    new.created_at = old.created_at;
    new.decided_at = now();
  end if;
  return new;
end;
$$;

create trigger parent_suggestions_lock before update on public.parent_suggestions
  for each row execute function public.lock_suggestion_fields();
