-- Accounts are for people applying to university, 16 and over. A parent's
-- approval no longer opens an account to someone younger; parental_consents now
-- holds the student's own invitations to a parent.
create or replace function public.can_store_data(uid uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select p.birth_date <= (current_date - interval '16 years')::date from public.profiles p where p.id = uid),
    false
  );
$$;

-- Proof of consent (GDPR Article 7): the account page saves the birth date only
-- together with the ticked box "I agree that GetThatDegree keeps my plan".
alter table public.profiles add column plan_consent_at timestamptz;

create or replace function public.lock_birth_date() returns trigger
language plpgsql set search_path = '' as $$
begin
  if old.birth_date is not null and new.birth_date is distinct from old.birth_date and auth.role() in ('authenticated', 'anon') then
    raise exception 'birth date is already set';
  end if;
  if old.birth_date is null and new.birth_date is not null then
    new.plan_consent_at = now();
  end if;
  return new;
end;
$$;
