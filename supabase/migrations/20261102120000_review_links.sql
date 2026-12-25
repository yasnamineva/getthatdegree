-- Review links (ROADMAP §14, after Unifrog / Cialfo "share for review").
-- A student shares a snapshot of a letter with a teacher or adviser through an
-- unguessable link. Reviewers have no account: they read the snapshot and add
-- comments only through the server routes in src/app/api/review, which check
-- the link and write with the service role. Students manage their links and
-- read the comments under row-level security.

create table public.review_links (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  letter_id text not null check (length(letter_id) between 1 and 80),
  kind text not null check (length(kind) between 1 and 40),
  title text not null check (length(title) between 1 and 200),
  body text not null check (length(body) between 1 and 20000),
  student_name text check (length(student_name) <= 80),
  message text check (length(message) <= 1000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 days',
  revoked_at timestamptz
);

create index review_links_student_idx on public.review_links (student_id, letter_id);

create table public.review_comments (
  id uuid primary key default gen_random_uuid(),
  link_id uuid not null references public.review_links (id) on delete cascade,
  quote text check (length(quote) <= 600),
  comment text not null check (length(comment) between 1 and 2000),
  author text not null check (length(author) between 1 and 80),
  created_at timestamptz not null default now()
);

create index review_comments_link_idx on public.review_comments (link_id, created_at);

alter table public.review_links enable row level security;
alter table public.review_comments enable row level security;

create policy "Students see their review links" on public.review_links
  for select to authenticated using ((select auth.uid()) = student_id);

create policy "Students create review links" on public.review_links
  for insert to authenticated with check ((select auth.uid()) = student_id and public.can_store_data(student_id));

-- Only revoking is allowed; the trigger keeps the snapshot fixed.
create policy "Students revoke review links" on public.review_links
  for update to authenticated using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id);

create policy "Students delete review links" on public.review_links
  for delete to authenticated using ((select auth.uid()) = student_id);

create function public.lock_review_link_fields() returns trigger
language plpgsql set search_path = '' as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    new.student_id = old.student_id;
    new.letter_id = old.letter_id;
    new.kind = old.kind;
    new.title = old.title;
    new.body = old.body;
    new.student_name = old.student_name;
    new.message = old.message;
    new.created_at = old.created_at;
    new.expires_at = least(new.expires_at, old.expires_at);
  end if;
  return new;
end;
$$;

create trigger review_links_lock before update on public.review_links
  for each row execute function public.lock_review_link_fields();

-- Comments: the link's owner reads and deletes them. No insert policy: reviewers
-- comment through the server route only.
create policy "Students read comments on their links" on public.review_comments
  for select to authenticated using (
    exists (select 1 from public.review_links l where l.id = review_comments.link_id and l.student_id = (select auth.uid()))
  );

create policy "Students delete comments on their links" on public.review_comments
  for delete to authenticated using (
    exists (select 1 from public.review_links l where l.id = review_comments.link_id and l.student_id = (select auth.uid()))
  );
