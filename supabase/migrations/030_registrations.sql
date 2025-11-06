-- Registrations table for 2026 event (7-8 February)
-- One registration per user for the event

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  presence presence_status default 'indecis' not null,
  sleeping sleeping_choice null,                     -- required if presence = present
  childcare_needed boolean default false not null,
  children_count int default 0 not null check (children_count >= 0 and children_count <= 10),
  children_ages int[] default '{}'::int[] not null,  -- ages 0..17
  diet diet_choice default 'aucun' not null,
  allergies text default '' not null,
  wishes text default '' not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id)
);

comment on table public.registrations is 'Event registrations for weekend 7-8 February 2026';
comment on column public.registrations.sleeping is 'Required when presence=present';
comment on column public.registrations.children_ages is 'Array of ages (0-17) when childcare_needed=true';

-- Consistency constraint: sleeping required if present
alter table public.registrations
  add constraint chk_sleeping_if_present
  check ( (presence <> 'present') or (sleeping is not null) );

-- Consistency constraint: childcare details must be coherent
alter table public.registrations
  add constraint chk_childcare_consistency
  check (
    (childcare_needed = false and children_count = 0 and cardinality(children_ages) = 0)
    or
    (childcare_needed = true
     and children_count >= 1
     and children_count = cardinality(children_ages))
  );

create index on public.registrations(user_id);
create index on public.registrations(presence);
