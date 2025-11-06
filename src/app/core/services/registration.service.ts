import {Injectable, inject} from '@angular/core';
import {SupabaseService} from './supabase.client';
import {Registration, RegistrationHistoryRow} from '../models';

export interface RegistrationContext {
  profile: any;
  closedForUser: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class RegistrationService {
  private supabase = inject(SupabaseService).client;

  /**
   * Get context for registration (profile and closure status)
   */
  async getContext(): Promise<RegistrationContext> {
    const {data: {user}} = await this.supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Get profile
    const {data: profile} = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    // Check if can edit
    const {data: canEdit} = await this.supabase
      .rpc('can_user_edit_registration', {uid: user.id});

    return {
      profile,
      closedForUser: !canEdit
    };
  }

  /**
   * Get current user's registration
   */
  async getMyRegistration(): Promise<Registration | null> {
    const {data: {user}} = await this.supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const {data, error} = await this.supabase
      .from('registrations')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) throw error;
    return data as Registration | null;
  }

  /**
   * Create or update registration
   * Closure check is enforced by database trigger
   */
  async upsertMyRegistration(registration: Partial<Registration>): Promise<Registration> {
    const {data: {user}} = await this.supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const {data, error} = await this.supabase
      .from('registrations')
      .upsert({
        ...registration,
        user_id: user.id,
        updated_at: new Date().toISOString()
      }, {onConflict: 'user_id'})
      .select()
      .single();

    if (error) throw error;
    return data as Registration;
  }

  /**
   * Get registration history for current user
   */
  async getMyHistory(): Promise<RegistrationHistoryRow[]> {
    const {data: {user}} = await this.supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const {data, error} = await this.supabase
      .from('registration_history')
      .select('*')
      .eq('user_id', user.id)
      .order('changed_at', {ascending: false});

    if (error) throw error;
    return data as RegistrationHistoryRow[];
  }
}
