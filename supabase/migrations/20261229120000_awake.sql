-- Answered once a day by /api/cron/awake: the free plan pauses a database that nobody uses for a week.
-- It reads nothing and says nothing about the data.
create function public.awake() returns boolean
language sql stable set search_path = '' as $$ select true $$;

revoke execute on function public.awake() from public;
grant execute on function public.awake() to anon;
