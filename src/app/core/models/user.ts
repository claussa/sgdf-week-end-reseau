// User profile and related types

export type ProfileLevel =
  | 'a_deja_forme'
  | 'na_jamais_forme'
  | 'a_deja_dirige'
  | 'peut_diriger';

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  mission: string;
  profile?: ProfileLevel | null; // admin-only field
  is_admin: boolean;
  source_person_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface Person {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  mission?: string;
  profile?: ProfileLevel | null;
  created_at?: string;
  updated_at?: string;
}
