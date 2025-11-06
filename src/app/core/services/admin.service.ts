import { Injectable, inject } from '@angular/core';
import { SupabaseService } from './supabase.client';
import {
  DashboardStats,
  NonImportedPresent,
  Profile,
  Registration,
  ProfileLevel,
  Person
} from '../models';
import * as Papa from 'papaparse';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private supabase = inject(SupabaseService).client;

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<DashboardStats> {
    // Get all registrations
    const { data: registrations, error } = await this.supabase
      .from('registrations')
      .select('*');

    if (error) throw error;

    const regs = registrations as Registration[];

    // Calculate stats
    const stats: DashboardStats = {
      total_users: 0,
      total_registrations: regs.length,
      present: regs.filter(r => r.presence === 'present').length,
      absent: regs.filter(r => r.presence === 'absent').length,
      childcare_requests: regs.filter(r => r.childcare_needed).length,
      special_diets: {
        vegetarien: regs.filter(r => r.diet === 'vegetarien').length,
        vegan: regs.filter(r => r.diet === 'vegan').length
      },
      sleeping: {
        tente: regs.filter(r => r.sleeping === 'tente').length,
        chambre: regs.filter(r => r.sleeping === 'chambre').length
      }
    };

    // Get total users count
    const { count } = await this.supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    stats.total_users = count || 0;

    return stats;
  }

  /**
   * Get non-imported users who are present
   */
  async getNonImportedPresents(): Promise<NonImportedPresent[]> {
    const { data, error } = await this.supabase
      .from('v_non_importes_presents')
      .select('*');

    if (error) throw error;
    return data as NonImportedPresent[];
  }

  /**
   * Get users without profile level set
   */
  async listUsersWithoutProfile(): Promise<Profile[]> {
    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .is('profile', null);

    if (error) throw error;
    return data as Profile[];
  }

  /**
   * Set profile level for a user (admin only)
   */
  async setUserProfileLevel(userId: string, level: ProfileLevel | null): Promise<void> {
    const { error } = await this.supabase
      .from('profiles')
      .update({ profile: level })
      .eq('id', userId);

    if (error) throw error;
  }

  /**
   * Import people from CSV
   */
  async importPeopleCsv(file: File): Promise<{ inserted: number; updated: number; errors: number }> {
    return new Promise((resolve, reject) => {
      Papa.parse<any>(file, {
        header: true,
        skipEmptyLines: true,
        complete: async (results) => {
          let inserted = 0;
          let updated = 0;
          let errors = 0;

          for (const row of results.data) {
            try {
              // Validate required fields
              if (!row.email || !row.first_name || !row.last_name) {
                errors++;
                continue;
              }

              // Validate profile enum
              const validProfiles: ProfileLevel[] = [
                'a_deja_forme',
                'na_jamais_forme',
                'a_deja_dirige',
                'peut_diriger'
              ];

              if (row.profile && !validProfiles.includes(row.profile)) {
                errors++;
                continue;
              }

              const person: Partial<Person> = {
                email: row.email.trim(),
                first_name: row.first_name.trim(),
                last_name: row.last_name.trim(),
                mission: row.mission?.trim() || '',
                profile: row.profile || null
              };

              // Check if exists
              const { data: existing } = await this.supabase
                .from('people')
                .select('id')
                .eq('email', person.email)
                .maybeSingle();

              if (existing) {
                // Update
                await this.supabase
                  .from('people')
                  .update(person)
                  .eq('email', person.email);
                updated++;
              } else {
                // Insert
                await this.supabase.from('people').insert(person);
                inserted++;
              }
            } catch (err) {
              errors++;
              console.error('Error importing row:', row, err);
            }
          }

          resolve({ inserted, updated, errors });
        },
        error: (error) => {
          reject(error);
        }
      });
    });
  }

  /**
   * List all registrations
   */
  async listRegistrations(): Promise<Registration[]> {
    const { data, error } = await this.supabase
      .from('registrations')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Registration[];
  }

  /**
   * Export registrations as CSV
   */
  async exportRegistrationsCsv(): Promise<Blob> {
    const registrations = await this.listRegistrations();

    // Get profiles to enrich data
    const { data: profiles } = await this.supabase.from('profiles').select('*');

    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    const enriched = registrations.map(r => {
      const profile = profileMap.get(r.user_id);
      return {
        email: profile?.email || '',
        first_name: profile?.first_name || '',
        last_name: profile?.last_name || '',
        mission: profile?.mission || '',
        presence: r.presence,
        sleeping: r.sleeping || '',
        childcare_needed: r.childcare_needed ? 'Oui' : 'Non',
        children_count: r.children_count,
        children_ages: r.children_ages.join(', '),
        diet: r.diet,
        allergies: r.allergies,
        wishes: r.wishes
      };
    });

    const csv = Papa.unparse(enriched);
    return new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  }

  /**
   * Get all wishes (non-empty)
   */
  async listWishes(): Promise<Array<{ user_id: string; email: string; first_name: string; last_name: string; wishes: string }>> {
    const { data: registrations, error } = await this.supabase
      .from('registrations')
      .select('user_id, wishes')
      .neq('wishes', '');

    if (error) throw error;

    // Get profiles for the users with wishes
    const userIds = registrations.map(r => r.user_id);
    const { data: profiles } = await this.supabase
      .from('profiles')
      .select('id, email, first_name, last_name')
      .in('id', userIds);

    const profileMap = new Map(profiles?.map(p => [p.id, p]) || []);

    return registrations.map(r => {
      const profile = profileMap.get(r.user_id);
      return {
        user_id: r.user_id,
        email: profile?.email || '',
        first_name: profile?.first_name || '',
        last_name: profile?.last_name || '',
        wishes: r.wishes
      };
    });
  }
}
