// Registration and related types

export type Presence = 'present' | 'absent';
export type Sleeping = 'tente' | 'chambre';
export type Diet = 'aucun' | 'vegetarien' | 'vegan';

export interface Registration {
  id?: string;
  user_id: string;
  presence: Presence;
  sleeping?: Sleeping | null;
  childcare_needed: boolean;
  children_count: number;
  children_ages: number[];
  diet: Diet;
  allergies: string;
  wishes: string;
  created_at?: string;
  updated_at?: string;
}

export interface RegistrationHistoryRow {
  id: number;
  registration_id: string;
  user_id: string;
  changed_at: string;
  change: {
    op: string;
    old: any;
    new: any;
  };
}

// Dashboard statistics
export interface DashboardStats {
  total_users: number;
  total_registrations: number;
  present: number;
  absent: number;
  childcare_requests: number;
  special_diets: {
    vegetarien: number;
    vegan: number;
  };
  sleeping: {
    tente: number;
    chambre: number;
  };
}

// Non-imported present users (for admin dashboard)
export interface NonImportedPresent {
  registration_id: string;
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  mission: string;
  profile?: string | null;
  presence: Presence;
  registration_created_at: string;
}
