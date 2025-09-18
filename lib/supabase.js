import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

// Hardcoded values - original integration (restored)
const supabaseUrl = 'https://mcfijskttowhxbilxjxj.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1jZmlqc2t0dG93aHhiaWx4anhqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NDIwODksImV4cCI6MjA3MjExODA4OX0.geUEZ-5hpGJlvDyRkZPj75lh7j2apN0EDx_qpvWdOfo';

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key:', supabaseAnonKey ? 'Present' : 'Missing');

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Test connection function
export const testConnection = async () => {};

