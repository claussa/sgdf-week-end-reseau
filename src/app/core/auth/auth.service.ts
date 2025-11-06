import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.client';
import type { Session, User } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private supabase = inject(SupabaseService).client;
  private router = inject(Router);

  currentUser = signal<User | null>(null);
  currentSession = signal<Session | null>(null);

  constructor() {
    // Check for existing session on init
    this.supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        this.handleAuthError(error);
        return;
      }
      this.currentSession.set(data.session);
      this.currentUser.set(data.session?.user ?? null);
    });

    // Listen for auth state changes
    this.supabase.auth.onAuthStateChange((event, session) => {
      this.currentSession.set(session);
      this.currentUser.set(session?.user ?? null);

      if (event === 'SIGNED_IN' && session) {
        // Redirect to onboarding after sign-in
        this.router.navigate(['/onboarding']);
      } else if (event === 'SIGNED_OUT') {
        this.router.navigate(['/login']);
      }
    });
  }

  /**
   * Send magic link to user's email
   */
  async signInWithMagic(email: string): Promise<{ error: any }> {
    const { error } = await this.supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });
    return { error };
  }

  /**
   * Handle auth callback from magic link
   */
  async handleCallback(): Promise<void> {
    // Supabase SDK automatically handles the callback
    // Session will be set via onAuthStateChange
  }

  /**
   * Get current session
   */
  async getSession(): Promise<Session | null> {
    const { data, error } = await this.supabase.auth.getSession();
    console.log('Session:', data);
    console.log('Error:', error);
    if (error) {
      this.handleAuthError(error);
      return null;
    }
    return data.session;
  }

  /**
   * Sign out current user
   */
  async signOut(): Promise<void> {
    await this.supabase.auth.signOut();
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.currentSession();
  }

  /**
   * Handle authentication errors by clearing storage and redirecting to login
   */
  private handleAuthError(error: any): void {
    console.error('Authentication error:', error);

    // Clear local storage (Supabase stores auth data here)
    localStorage.clear();

    // Clear session storage as well
    sessionStorage.clear();

    // Clear current session and user signals
    this.currentSession.set(null);
    this.currentUser.set(null);

    // Redirect to login page
    this.router.navigate(['/login']);
  }
}
