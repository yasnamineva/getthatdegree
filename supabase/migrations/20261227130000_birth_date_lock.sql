-- The parental-consent rule for under-14s depends on the birth date, so people
-- enter it once. A mistake is corrected in the SQL editor, after a message to
-- support:
--   update public.profiles set birth_date = '2012-03-04' where id = '...';

create function public.lock_birth_date() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.birth_date is not null and new.birth_date is distinct from old.birth_date and auth.role() in ('authenticated', 'anon') then
    raise exception 'birth date is already set';
  end if;
  return new;
end;
$$;

revoke execute on function public.lock_birth_date() from public, anon, authenticated;

create trigger profiles_lock_birth_date before update on public.profiles
  for each row execute function public.lock_birth_date();
