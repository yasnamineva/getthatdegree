-- Explicit access for the tables of the first four migrations. New Supabase
-- projects no longer give the API roles access to new tables, and older ones
-- gave them everything. This file leaves both with the same, smallest set.
-- Row-level security still decides which rows a person reaches.

revoke all on public.profiles, public.student_state, public.parental_consents, public.parent_links,
  public.parent_suggestions, public.review_links, public.review_comments, public.schools,
  public.school_staff, public.school_members, public.counsellor_notes
  from public, anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, locale, birth_date, digest_opt_in) on public.profiles to authenticated;
grant select, insert, update, delete on public.student_state to authenticated;
grant select on public.parental_consents to authenticated;
grant select, delete on public.parent_links to authenticated;
grant select, insert, delete, update (status) on public.parent_suggestions to authenticated;
grant select, insert, delete, update (revoked_at) on public.review_links to authenticated;
grant select, delete on public.review_comments to authenticated;
-- Never the codes: staff read them through school_codes().
grant select (id, name, city, verified, created_at), update (name, city) on public.schools to authenticated;
grant select, delete on public.school_staff to authenticated;
grant select, delete, update (class_label) on public.school_members to authenticated;
grant select, insert, delete on public.counsellor_notes to authenticated;

-- The server's secret key.
grant select, insert, update, delete on public.profiles, public.student_state, public.parental_consents, public.parent_links,
  public.parent_suggestions, public.review_links, public.review_comments, public.schools,
  public.school_staff, public.school_members, public.counsellor_notes
  to service_role;

-- Policies call these as the signed-in user; signed-out visitors have no use for them.
revoke execute on function public.can_store_data(uuid), public.is_school_staff(uuid), public.staff_sees_student(uuid) from public, anon;
grant execute on function public.can_store_data(uuid), public.is_school_staff(uuid), public.staff_sees_student(uuid) to authenticated, service_role;
