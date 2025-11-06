// Supabase client singleton

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  private static instance: SupabaseClient;

  constructor() {
    if (!SupabaseService.instance) {
      const supabaseUrl = environment.supabase.url;
      const supabaseKey = environment.supabase.anonKey;

      if (!supabaseUrl || !supabaseKey) {
        throw new Error('Missing Supabase environment variables. Please check your configuration.');
      }

      SupabaseService.instance = createClient(supabaseUrl, supabaseKey);
    }
  }

  get client(): SupabaseClient {
    return SupabaseService.instance;
  }
}
