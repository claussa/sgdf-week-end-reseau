-- Row Level Security policies for all tables

-- Enable RLS on all tables
alter table public.people enable row level security;
alter table public.profiles enable row level security;
alter table public.registrations enable row level security;

-- ============================================================
-- PROFILES POLICIES
-- ============================================================

-- Users can read their own profile or if they're an admin (can see all)
create policy "profiles_self_read" on public.profiles
  for select
  using (
    (select auth.uid()) = id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- Users can update their own profile, admins can update any profile
create policy "profiles_update" on public.profiles
  for update
  using (
    (select auth.uid()) = id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  )
  with check (
    (select auth.uid()) = id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- Admins can insert and delete profiles
create policy "profiles_admin_insert_delete" on public.profiles
  for insert
  with check (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

create policy "profiles_admin_delete" on public.profiles
  for delete
  using (
    exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- ============================================================
-- PEOPLE POLICIES (admin-only table)
-- ============================================================

-- Only admins can access people table (consolidated policy)
create policy "people_admin_all" on public.people
  for all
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

-- ============================================================
-- REGISTRATIONS POLICIES
-- ============================================================

-- Users can read their own registration or admins can read all
create policy "regs_select" on public.registrations
  for select
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- Users can insert their own registration, admins can insert any
create policy "regs_insert" on public.registrations
  for insert
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- Users can update their own registration, admins can update any (closure enforced by trigger)
create policy "regs_update" on public.registrations
  for update
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  )
  with check (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );

-- Users can delete their own registration, admins can delete any
create policy "regs_delete" on public.registrations
  for delete
  using (
    (select auth.uid()) = user_id
    or exists (
      select 1 from public.profiles ap
      where ap.id = (select auth.uid()) and ap.is_admin
    )
  );
