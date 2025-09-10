import { supabase } from './supabase';
import { getOnboardingState } from './store';
import * as Linking from 'expo-linking';
import { isRateLimited, recordAttempt, getRemainingTime } from '../utils/rateLimitHandler';
import { authLogger, supabaseLogger } from '../utils/logger';

export async function signUpWithOtp(email: string) {
  try {
    // Check rate limiting
    if (isRateLimited('signup')) {
      const remainingTime = getRemainingTime('signup');
      throw new Error(`Too many signup attempts. Please wait ${remainingTime} seconds before trying again.`);
    }

    authLogger.info('Attempting OTP signup', { email });
    
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: true,
        // Remove emailRedirectTo to get OTP code instead of magic link
      },
    });

    // Record the attempt
    recordAttempt('signup', !error);

    if (error) {
      authLogger.error('Signup failed', error, { email, status: error.status });
      
      // Handle specific error types
      if (error.message?.includes('User already registered')) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      } else if (error.message?.includes('rate limit')) {
        throw new Error('Too many requests. Please wait a moment before trying again.');
      }
      
      throw error;
    }

    authLogger.info('OTP signup successful', { email, userId: data?.user?.id });
    return { data, error: null };
  } catch (error: any) {
    console.log('❌ Signup failed:', error.message);
    return { data: null, error };
  }
}

export async function verifyOtp(email: string, token: string) {
  try {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    });

    // Note: Session will be handled by useAuth hook automatically
    // No need to manually set user in store here

    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function verifyEmail(email: string) {
  try {
    const redirectUrl = Linking.createURL('/auth/update-password');
    
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: redirectUrl,
    });

    return { data, error };
  } catch (error) {
    return { data: null, error };
  }
}

export async function signInWithPassword(email: string, password: string) {
  try {
    // Check rate limiting
    if (isRateLimited('signin')) {
      const remainingTime = getRemainingTime('signin');
      throw new Error(`Too many signin attempts. Please wait ${remainingTime} seconds before trying again.`);
    }

    authLogger.info('Attempting signin', { email });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    // Record the attempt
    recordAttempt('signin', !error);

    if (error) {
      authLogger.error('Signin failed', error, { email, status: error.status });
      
      // Handle specific error types
      if (error.message?.includes('Invalid login credentials')) {
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      } else if (error.message?.includes('Email not confirmed')) {
        throw new Error('Please check your email and click the confirmation link before signing in.');
      } else if (error.message?.includes('rate limit')) {
        throw new Error('Too many requests. Please wait a moment before trying again.');
      }
      
      throw error;
    }

    if (data.session) {
      authLogger.info('Signin successful', { email, userId: data.session.user.id });
      // Session will be handled by useAuth hook automatically
    }

    return { data, error: null };
  } catch (error: any) {
    console.log('❌ Signin failed:', error.message);
    return { data: null, error };
  }
}

// Keep the old function name for backward compatibility
export const signIn = signInWithPassword;

export async function updateUserPassword(password: string) {
  try {
    // First, get and validate the session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      if (sessionError.message?.includes('JWT')) {
        throw new Error('Session expired. Please sign out and sign in again.');
      }
      throw sessionError;
    }

    if (!session?.user) {
      throw new Error('No valid session found. Please sign in again.');
    }

    // Now update the password
    const { data, error } = await supabase.auth.updateUser({
      password
    });

    if (error) throw error;

    return { data, error: null };
  } catch (error: any) {
    return { data: null, error };
  }
}

export async function signOut() {
  try {
    // First try normal signOut
    const { error } = await supabase.auth.signOut({ scope: 'global' });
    
    if (!error) {
      // Clear AsyncStorage items related to auth
      const AsyncStorage = await import('@react-native-async-storage/async-storage');
      await AsyncStorage.default.removeItem('onboarding-storage');
      await AsyncStorage.default.removeItem('supabase.auth.token');
    } else {
      // If normal signOut fails, force clear the session
      await supabase.auth.setSession(null);
      
      const AsyncStorage = await import('@react-native-async-storage/async-storage');
      await AsyncStorage.default.clear();
    }
    
    return { error: null };
  } catch (error) {
    console.error('Error during sign out:', error);
    // Even if there's an error, try to clear everything
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    await AsyncStorage.default.clear();
    return { error };
  }
}

export async function getSession() {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  // Session will be handled by useAuth hook automatically

  return { session, error };
}

export function onAuthStateChange(callback: (session: any) => void) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_event, session) => {
    // Session will be handled by useAuth hook automatically
    callback(session);
  });

  return subscription;
}

export async function updateUserProfile(userId: string, profileData: {
  name?: string;
  username?: string;
  outfit_style?: string;
  photo_url?: string;
  gender?: string;
  sizes?: Record<string, string>;
  phone?: string;
  phone_country_code?: string;
  password_set?: boolean;
  onboarding_completed?: boolean;
}) {
  try {
    // Use the provided data directly since our store is a simple mock
    const finalData = {
      ...profileData
    };

    // First, get and validate the session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      if (sessionError.message?.includes('JWT')) {
        throw new Error('Session expired. Please sign out and sign in again.');
      }
      throw sessionError;
    }

    if (!session?.user) {
      throw new Error('No valid session found. Please sign in again.');
    }

    // Update auth user metadata
    const { error: authError } = await supabase.auth.updateUser({
      data: {
        name: finalData.name,
        username: finalData.username,
        outfit_style: finalData.outfit_style,
        photo_url: finalData.photo_url,
        gender: finalData.gender,
        sizes: finalData.sizes,
        password_set: finalData.password_set,
        onboarding_completed: finalData.onboarding_completed
      }
    });

    if (authError) throw authError;

    // Update profile in profiles table
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        name: finalData.name,
        username: finalData.username,
        outfit_style: finalData.outfit_style,
        photo_url: finalData.photo_url,
        gender: finalData.gender,
        sizes: finalData.sizes,
        phone_number: finalData.phone?.replace(/\D/g, ''),
        phone_country_code: finalData.phone_country_code,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    return { data, error };
  } catch (error: any) {
    console.error('Error updating profile:', error);
    return { data: null, error };
  }
}

