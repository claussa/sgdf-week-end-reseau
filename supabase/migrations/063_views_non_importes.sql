-- View for non-imported users who declared presence = present
-- Used by admin dashboard to identify self-signup users who are attending

create or replace view public.v_non_importes_presents as
select
  r.id as registration_id,
  p.id as user_id,
  p.email,
  p.first_name,
  p.last_name,
  p.mission,
  p.profile,
  r.presence,
  r.created_at as registration_created_at
from public.registrations r
join public.profiles p on p.id = r.user_id
where
  r.presence = 'present'
  and p.source_person_id is null  -- not linked to imported people
order by r.created_at desc;

comment on view public.v_non_importes_presents is 'Self-signup users (not pre-imported) who registered as present';

-- Make view run with invoker's permissions (respects RLS policies)
alter view public.v_non_importes_presents set (security_invoker = on);

-- Enable RLS on the view (admins only)
-- Note: Views inherit RLS from base tables with security_invoker=on
