-- Fix infinite recursion in RLS policies by using is_admin() function
-- The is_admin() function is security definer and bypasses RLS

-- Drop existing policies
drop policy if exists "profiles_self_read" on public.profiles;
drop policy if exists "profiles_update" on public.profiles;
drop policy if exists "profiles_insert" on public.profiles;
drop policy if exists "profiles_admin_insert_delete" on public.profiles;
drop policy if exists "profiles_admin_delete" on public.profiles;
drop policy if exists "people_admin_all" on public.people;
drop policy if exists "regs_select" on public.registrations;
drop policy if exists "regs_insert" on public.registrations;
drop policy if exists "regs_update" on public.registrations;
drop policy if exists "regs_delete" on public.registrations;

-- ============================================================
-- PROFILES POLICIES (fixed)
-- ============================================================

-- Users can read their own profile or if they're an admin (can see all)
create policy "profiles_self_read" on public.profiles
  for select
  using (
    (select auth.uid()) = id
    or public.is_admin(auth.uid())
  );

-- Users can update their own profile, admins can update any profile
create policy "profiles_update" on public.profiles
  for update
  using (
    (select auth.uid()) = id
    or public.is_admin(auth.uid())
  )
  with check (
    (select auth.uid()) = id
    or public.is_admin(auth.uid())
  );

-- Users can insert their own profile, admins can insert any profile
create policy "profiles_insert" on public.profiles
  for insert
  with check (
    (select auth.uid()) = id
    or public.is_admin(auth.uid())
  );

create policy "profiles_admin_delete" on public.profiles
  for delete
  using (
    public.is_admin(auth.uid())
  );

-- ============================================================
-- PEOPLE POLICIES (admin-only table) - fixed
-- ============================================================

-- Only admins can access people table (consolidated policy)
create policy "people_admin_all" on public.people
  for all
  using (
    public.is_admin(auth.uid())
  )
  with check (
    public.is_admin(auth.uid())
  );

-- ============================================================
-- REGISTRATIONS POLICIES - fixed
-- ============================================================

-- Users can read their own registration or admins can read all
create policy "regs_select" on public.registrations
  for select
  using (
    (select auth.uid()) = user_id
    or public.is_admin(auth.uid())
  );

-- Users can insert their own registration, admins can insert any
create policy "regs_insert" on public.registrations
  for insert
  with check (
    (select auth.uid()) = user_id
    or public.is_admin(auth.uid())
  );

-- Users can update their own registration, admins can update any (closure enforced by trigger)
create policy "regs_update" on public.registrations
  for update
  using (
    (select auth.uid()) = user_id
    or public.is_admin(auth.uid())
  )
  with check (
    (select auth.uid()) = user_id
    or public.is_admin(auth.uid())
  );

-- Users can delete their own registration, admins can delete any
create policy "regs_delete" on public.registrations
  for delete
  using (
    (select auth.uid()) = user_id
    or public.is_admin(auth.uid())
  );
