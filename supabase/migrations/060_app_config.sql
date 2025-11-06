-- Application configuration table for runtime settings

create table if not exists public.app_config (
  key text primary key,
  value jsonb not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

comment on table public.app_config is 'Application runtime configuration';

-- Registration closure: 2026-01-07 23:59:59 Europe/Paris
-- In winter (January), Europe/Paris is UTC+1, so 23:59:59 local = 22:59:59 UTC
insert into public.app_config (key, value)
values ('registration_closure_at', jsonb_build_object(
  'ts', '2026-01-07T22:59:59Z',
  'tz', 'Europe/Paris',
  'display', '2026-01-07 23:59:59 (Europe/Paris)'
))
on conflict (key) do update set value = excluded.value;

-- Enable RLS: only admins can modify config, everyone can read
alter table public.app_config enable row level security;

create policy "config_select" on public.app_config
  for select
  using (true);

create policy "config_admin_insert" on public.app_config
  for insert
  with check (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "config_admin_update" on public.app_config
  for update
  using (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  )
  with check (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "config_admin_delete" on public.app_config
  for delete
  using (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );
