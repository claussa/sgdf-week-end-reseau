-- Registration edit guard: enforce closure date except for admins

-- Function to check if a user can edit registrations
create or replace function public.can_user_edit_registration(uid uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  closure_at timestamptz;
begin
  -- Get closure timestamp from config
  select (value->>'ts')::timestamptz into closure_at
  from public.app_config
  where key = 'registration_closure_at';

  -- Admins can always edit
  if public.is_admin(uid) then
    return true;
  end if;

  -- Non-admins can edit only before closure
  if now() < closure_at then
    return true;
  end if;

  return false;
end;
$$;

comment on function public.can_user_edit_registration(uuid) is 'Returns true if user can edit registrations (before closure or is admin)';

-- Trigger function to block edits after closure
create or replace function public.block_edit_after_closure()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.can_user_edit_registration(auth.uid()) then
    raise exception 'Registrations closed on 2026-01-07 23:59:59 Europe/Paris. Only admins can edit after closure.'
      using hint = 'Contact an administrator if you need to make changes.';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

-- Apply trigger to registrations table
drop trigger if exists tg_regs_block_after_closure on public.registrations;
create trigger tg_regs_block_after_closure
  before insert or update or delete on public.registrations
  for each row
  execute function public.block_edit_after_closure();
