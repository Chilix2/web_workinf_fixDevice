import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export function useAuthSession() {
  const [session, setSession] = useState<Awaited<ReturnType<typeof supabase.auth.getSession>>['data']['session'] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      sub?.subscription.unsubscribe();
    };
  }, []);

  return { session, loading };
}

export async function signInWithEmail(email: string) {
  // Sends a magic link (OTP)
  const { error } = await supabase.auth.signInWithOtp({ 
    email, 
    options: { 
      shouldCreateUser: true,
      emailRedirectTo: 'designersdesign://auth-callback'
    } 
  });
  if (error) throw error;
  return true;
}

export async function signUpWithOtp(email: string) {
  // Sends OTP for signup
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
    }
  });
  if (error) throw error;
  return true;
}

export async function verifyOtp(email: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'signup',
  });
  if (error) throw error;
  return data;
}

export async function signInWithPassword(email: string, password: string) {
  console.log('Attempting to sign in with:', email);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      console.error('Sign in error:', error.message, error.status);
      throw error;
    }
    
    console.log('Sign in successful:', data.user?.email);
    return data;
  } catch (err: any) {
    console.error('Sign in exception:', err.message);
    throw err;
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
