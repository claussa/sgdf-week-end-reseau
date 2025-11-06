-- Core tables: people (pre-imported master list) and profiles (auth users)

-- Pre-imported people (association master list, independent from auth.users)
create table public.people (
  id uuid primary key default gen_random_uuid(),
  email text unique not null check (position('@' in email) > 1),
  first_name text not null,
  last_name text not null,
  mission text,
  profile profile_level,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

comment on table public.people is 'Pre-imported association member master list';
comment on column public.people.profile is 'Profile level set by admins, not editable by users';

-- Application profiles, one-to-one with auth.users
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text default '' not null,
  last_name text default '' not null,
  mission text default '' not null,
  profile profile_level,             -- set/edited by admins only
  is_admin boolean default false not null,
  source_person_id uuid null references public.people(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(email)
);

comment on table public.profiles is 'User profiles linked to auth.users';
comment on column public.profiles.profile is 'Profile level managed by admins only';
comment on column public.profiles.source_person_id is 'Links to pre-imported people record if user was imported';

create index on public.profiles(source_person_id);
create index on public.profiles(email);
