-- Helper function to check if a user is an admin

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select is_admin from public.profiles where id = uid),
    false
  );
$$;

comment on function public.is_admin(uuid) is 'Returns true if the given user ID is an admin';
