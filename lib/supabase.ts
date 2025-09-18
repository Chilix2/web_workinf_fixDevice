import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Database } from '../types/supabase';
import { supabaseLogger } from '../utils/logger';

// Hardcoded values - original integration (kept as-is per revert request)
const SUPABASE_URL = 'https://mcfijskttowhxbilxjxj.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZmlqc2t0dG93aHhiaWx4anhqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NDIwODksImV4cCI6MjA3MjExODA4OX0.geUEZ-5hpGJlvDyRkZPj75lh7j2apN0EDx_qpvWdOfo';

// Create Supabase client with React Native configuration
export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // set true for web
  },
});

// Test connection function
export const testConnection = async () => {
  try {
    supabaseLogger.info('Testing Supabase connection...');
    const { data, error } = await supabase.from('profiles').select('count', { count: 'exact' });
    if (error) {
      supabaseLogger.error('Connection test failed', error);
      return { success: false, error: error.message };
    }
    supabaseLogger.info('Connection test successful', { count: data });
    return { success: true, message: 'Connected to Supabase!' };
  } catch (err: any) {
    supabaseLogger.error('Connection test error', err);
    return { success: false, error: err.message };
  }
};

// Function to reset Supabase session for React Native
export const resetSupabaseSession = async () => {
  try {
    // First try normal signOut
    await supabase.auth.signOut({ scope: 'global' });
  } catch (error) {
    console.warn('Normal signOut failed, forcing session clear');
  }

  try {
    // Force clear the session
    await supabase.auth.setSession(null);
    
    // Clear AsyncStorage
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Failed to clear session:', error);
  }
};
