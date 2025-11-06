-- Enumerations for profile level, presence status, sleeping arrangements, and dietary choices

create type profile_level as enum (
  'a_deja_forme',
  'na_jamais_forme',
  'a_deja_dirige',
  'peut_diriger'
);

create type presence_status as enum (
  'present',
  'absent',
  'indecis'
);

create type sleeping_choice as enum (
  'tente',
  'chambre'
);

create type diet_choice as enum (
  'aucun',
  'vegetarien',
  'vegan'
);
