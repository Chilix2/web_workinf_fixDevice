import { supabase } from '../lib/supabase';

/**
 * Debug function to check if a user exists in the database
 */
export async function checkUserExists(email: string) {
  try {
    // Note: This will only work if you have proper RLS policies
    // or if you're checking from an admin context
    const { data, error } = await supabase.auth.admin?.listUsers();
    
    if (error) {
      console.log('❌ Could not check users (admin access required):', error.message);
      return { exists: false, error: error.message };
    }

    const userExists = data?.users?.some(user => user.email === email);
    console.log(`🔍 User ${email} exists:`, userExists);
    return { exists: userExists };
  } catch (err: any) {
    console.log('❌ Error checking user existence:', err.message);
    return { exists: false, error: err.message };
  }
}

/**
 * Debug function to check current auth state
 */
export async function debugAuthState() {
  try {
    // Get current session
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    console.log('🔐 Current session:', sessionData.session ? 'Active' : 'None');
    
    if (sessionError) {
      console.log('❌ Session error:', sessionError.message);
    }

    if (sessionData.session) {
      console.log('👤 User ID:', sessionData.session.user.id);
      console.log('📧 Email:', sessionData.session.user.email);
      console.log('✅ Email confirmed:', sessionData.session.user.email_confirmed_at ? 'Yes' : 'No');
      
      // Try to get profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sessionData.session.user.id)
        .single();
        
      if (profileError) {
        console.log('❌ Profile error:', profileError.message);
      } else {
        console.log('👤 Profile data:', profile);
      }
    }

    return {
      session: sessionData.session,
      sessionError,
    };
  } catch (err: any) {
    console.log('❌ Auth debug error:', err.message);
    return { error: err.message };
  }
}

/**
 * Debug function to test database connection and table access
 */
export async function debugDatabaseAccess() {
  try {
    console.log('🔍 Testing database access...');
    
    // Test profiles table
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('count', { count: 'exact' });
      
    if (profilesError) {
      console.log('❌ Profiles table error:', profilesError.message);
    } else {
      console.log('✅ Profiles table accessible, count:', profiles);
    }

    return {
      profilesAccessible: !profilesError,
      profilesError: profilesError?.message,
    };
  } catch (err: any) {
    console.log('❌ Database debug error:', err.message);
    return { error: err.message };
  }
}