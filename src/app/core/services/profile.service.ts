import { Injectable, inject, signal, effect } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from './supabase.client';
import { Profile, Person } from '../models';
import type { User } from '@supabase/supabase-js';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private supabase = inject(SupabaseService).client;
  private router = inject(Router);
  private authService = inject(AuthService);

  currentProfile = signal<Profile | null>(null);

  constructor() {
    // Load profile when user authenticates
    effect(() => {
      const user = this.authService.currentUser();
      if (user) {
        this.loadProfile();
      } else {
        this.currentProfile.set(null);
      }
    });
  }

  /**
   * Load current user's profile into signal
   */
  async loadProfile(): Promise<void> {
    try {
      const profile = await this.getMyProfile();
      this.currentProfile.set(profile);
    } catch (error) {
      console.error('Error loading profile:', error);
      this.currentProfile.set(null);
    }
  }

  /**
   * Get current user's profile
   */
  async getMyProfile(): Promise<Profile> {
    const user = await this.getAuthenticatedUser();

    const { data, error } = await this.supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) throw error;
    return data as Profile;
  }

  /**
   * Update current user's profile
   * Note: profile level can only be set by admins
   */
  async upsertMyProfile(patch: Partial<Profile>): Promise<Profile> {
    const user = await this.getAuthenticatedUser();

    // Remove admin-only fields that users shouldn't modify
    const { profile: profileLevel, is_admin, source_person_id, ...userEditableFields } = patch;

    const { data, error } = await this.supabase
      .from('profiles')
      .upsert({
        id: user.id,
        email: user.email || '', // Include email to satisfy NOT NULL constraint
        ...userEditableFields,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data as Profile;
  }

  /**
   * Link profile to people table if email matches and not already linked
   * Copy missing fields from people to profile
   */
  async ensureLinkPeople(): Promise<void> {
    const user = await this.getAuthenticatedUser();

    // Get current profile
    const profile = await this.getMyProfile();

    // If already linked, skip
    if (profile.source_person_id) return;

    // Try to find matching person by email
    const { data: person } = await this.supabase
      .from('people')
      .select('*')
      .eq('email', user.email || '')
      .maybeSingle();

    if (person) {
      const personData = person as Person;

      // Update profile with link and copy missing fields
      const updates: Partial<Profile> = {
        source_person_id: personData.id,
      };

      // Copy fields from people if profile fields are empty
      if (!profile.first_name && personData.first_name) {
        updates.first_name = personData.first_name;
      }
      if (!profile.last_name && personData.last_name) {
        updates.last_name = personData.last_name;
      }
      if (!profile.mission && personData.mission) {
        updates.mission = personData.mission;
      }

      const { error } = await this.supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) throw error;
    }
  }

  /**
   * Get authenticated user or redirect to login
   * Clears storage and redirects if user is not authenticated
   */
  private async getAuthenticatedUser(): Promise<User> {
    const { data, error } = await this.supabase.auth.getUser();

    if (error || !data.user) {
      console.error('User authentication error:', error);

      // Clear local storage (Supabase stores auth data here)
      localStorage.clear();

      // Clear session storage as well
      sessionStorage.clear();

      // Redirect to login page
      this.router.navigate(['/login']);

      throw new Error('Not authenticated');
    }

    return data.user;
  }
}
