import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthSession } from '../features/auth/useAuth';
import { supabase } from '../lib/supabase';

export function useAuth() {
  const { session, loading } = useAuthSession();
  const segments = useSegments();
  const router = useRouter();

  // TEMPORARILY DISABLED - Remove all automatic redirects for testing
  // useEffect(() => {
  //   if (loading) return;

  //   const inAuthGroup = segments[0] === '(auth)';
  //   const inOnboardingGroup = segments[0] === '(onboarding)';
  //   const inMainApp = segments[0] === '(tabs)' || segments[0] === '(stories)';

  //   if (!session) {
  //     // User is not signed in - let them stay on splash screen
  //     // Only redirect if they're trying to access protected routes
  //     if (inMainApp || segments[0] === '(onboarding)') {
  //       router.replace('/');
  //     }
  //   } else {
  //     // User is signed in, check onboarding status
  //     checkOnboardingStatus(session.user.id, inAuthGroup, inOnboardingGroup, inMainApp);
  //   }
  // }, [session, loading, segments]);

  const checkOnboardingStatus = async (
    userId: string, 
    inAuthGroup: boolean, 
    inOnboardingGroup: boolean, 
    inMainApp: boolean
  ) => {
    try {
      // Check if user has completed onboarding
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username, outfit_style')
        .eq('id', userId)
        .single();

      const hasCompletedOnboarding = profile && profile.username && profile.outfit_style;

      if (!hasCompletedOnboarding) {
        // User needs to complete onboarding
        if (!inOnboardingGroup) {
          router.replace('/(onboarding)/personal-info-simple');
        } else if (segments[1] === 'size-preferences') {
          // Redirect to simplified version if they're trying to access the broken one
          router.replace('/(onboarding)/size-preferences-simple');
        }
      } else {
        // User has completed onboarding
        if (inAuthGroup || inOnboardingGroup) {
          router.replace('/(tabs)/home');
        }
      }
    } catch (error) {
      console.error('Error checking onboarding status:', error);
      // If there's an error, assume onboarding is needed
      if (!inOnboardingGroup) {
        router.replace('/(onboarding)/personal-info-simple');
      }
    }
  };

  return { session, loading };
}