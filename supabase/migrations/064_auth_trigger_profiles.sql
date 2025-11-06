-- Auto-provision a profile row when a new auth.users record is created
-- This ensures every authenticated user has a profile

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name, mission)
  values (
    new.id,
    coalesce(new.email, ''),
    '',
    '',
    ''
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

comment on function public.handle_new_user() is 'Automatically creates a profile when a new auth user signs up';

-- Drop existing trigger if it exists
drop trigger if exists on_auth_user_created on auth.users;

-- Create trigger on auth.users table
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
