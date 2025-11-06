-- Audit trail for registration changes
-- Simple append-only log of all registration modifications

create table public.registration_history (
  id bigserial primary key,
  registration_id uuid not null references public.registrations(id) on delete cascade,
  user_id uuid not null,
  changed_at timestamptz default now(),
  change jsonb not null  -- diff snapshot containing old/new values
);

comment on table public.registration_history is 'Audit log of all registration changes';
comment on column public.registration_history.change is 'JSONB snapshot with op, old, and new values';

create index on public.registration_history(registration_id);
create index on public.registration_history(user_id);
create index on public.registration_history(changed_at);

-- Function to log registration changes
create or replace function public.log_registration_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.registration_history (registration_id, user_id, change)
  values (
    coalesce(new.id, old.id),
    coalesce(new.user_id, old.user_id),
    jsonb_build_object(
      'op', tg_op,
      'old', to_jsonb(old),
      'new', to_jsonb(new)
    )
  );
  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

-- Trigger to automatically log all registration changes
drop trigger if exists trg_reg_audit on public.registrations;
create trigger trg_reg_audit
  after insert or update or delete on public.registrations
  for each row
  execute function public.log_registration_change();

-- Enable RLS on history (users can see their own history, admins see all)
alter table public.registration_history enable row level security;

create policy "history_select" on public.registration_history
  for select
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "history_admin_write" on public.registration_history
  for insert
  with check (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "history_admin_update" on public.registration_history
  for update
  using (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "history_admin_delete" on public.registration_history
  for delete
  using (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );
