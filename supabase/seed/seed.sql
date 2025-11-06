-- Seed data for local development and testing
-- Run with: supabase db reset (includes migrations + this seed)

-- ============================================================
-- Sample pre-imported people
-- ============================================================

insert into public.people (email, first_name, last_name, mission, profile)
values
  ('admin@asso.fr', 'Admin', 'Principal', 'Bureau', 'a_deja_dirige'),
  ('jane.doe@asso.fr', 'Jane', 'Doe', 'Cheftaine Louveteaux', 'peut_diriger'),
  ('john.smith@asso.fr', 'John', 'Smith', 'Trésorier', 'a_deja_forme'),
  ('marie.martin@asso.fr', 'Marie', 'Martin', 'Responsable Scouts', 'peut_diriger'),
  ('pierre.durand@asso.fr', 'Pierre', 'Durand', 'Animateur', 'na_jamais_forme'),
  ('sophie.bernard@asso.fr', 'Sophie', 'Bernard', 'Secrétaire', 'a_deja_forme')
on conflict (email) do nothing;

-- ============================================================
-- Note about admin setup
-- ============================================================
-- After first login via magic link with admin@asso.fr, run:
--   update public.profiles set is_admin = true where email = 'admin@asso.fr';
-- Or use the Supabase Studio SQL editor

-- ============================================================
-- Sample registrations (optional - for testing)
-- ============================================================
-- These will be created after users sign in and complete onboarding
-- Uncomment below if you want to pre-populate some registrations for testing

/*
-- First, we need to have profiles created (happens on auth user creation)
-- Then we can insert sample registrations

-- Example: Jane Doe registers as present with tent and childcare
insert into public.registrations (user_id, presence, sleeping, childcare_needed, children_count, children_ages, diet, allergies, wishes)
select
  p.id,
  'present'::presence_status,
  'tente'::sleeping_choice,
  true,
  2,
  array[5, 8],
  'aucun'::diet_choice,
  '',
  'Préférence pour un emplacement proche des sanitaires'
from public.profiles p
where p.email = 'jane.doe@asso.fr'
on conflict (user_id) do nothing;

-- Example: John Smith registers as absent
insert into public.registrations (user_id, presence, sleeping, childcare_needed, children_count, children_ages, diet, allergies, wishes)
select
  p.id,
  'absent'::presence_status,
  null,
  false,
  0,
  array[]::int[],
  'aucun'::diet_choice,
  '',
  ''
from public.profiles p
where p.email = 'john.smith@asso.fr'
on conflict (user_id) do nothing;
*/
