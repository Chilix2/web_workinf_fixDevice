import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthSession } from '../features/auth/useAuth';
import { supabase } from '../lib/supabase';
import { logger } from '../utils/logger';

interface AuthGuardProps {
  children: React.ReactNode;
  requireOnboarding?: boolean;
  fallbackRoute?: string;
}

export default function AuthGuard({ 
  children, 
  requireOnboarding = false,
  fallbackRoute = '/'
}: AuthGuardProps) {
  const { session, loading: sessionLoading } = useAuthSession();
  const [onboardingStatus, setOnboardingStatus] = useState<{
    checked: boolean;
    completed: boolean;
  }>({ checked: false, completed: false });

  useEffect(() => {
    if (session?.user?.id && requireOnboarding) {
      checkOnboardingStatus();
    } else if (!requireOnboarding) {
      setOnboardingStatus({ checked: true, completed: false });
    }
  }, [session, requireOnboarding]);

  const checkOnboardingStatus = async () => {
    if (!session?.user?.id) {
      setOnboardingStatus({ checked: true, completed: false });
      return;
    }

    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username, outfit_style')
        .eq('id', session.user.id)
        .single();

      if (error) {
        logger.error('Failed to check onboarding status', error);
        setOnboardingStatus({ checked: true, completed: false });
        return;
      }

      const isCompleted = !!(profile?.username && profile?.outfit_style);
      setOnboardingStatus({ checked: true, completed: isCompleted });
      
      logger.info('Onboarding status checked in AuthGuard', {
        userId: session.user.id,
        completed: isCompleted
      });
    } catch (error) {
      logger.error('Error in onboarding check', error);
      setOnboardingStatus({ checked: true, completed: false });
    }
  };

  // Show loading while checking authentication
  if (sessionLoading || (requireOnboarding && !onboardingStatus.checked)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  // Not authenticated - redirect to fallback
  if (!session) {
    logger.info('AuthGuard: No session, redirecting to', fallbackRoute);
    return <Redirect href={fallbackRoute} />;
  }

  // Authenticated but onboarding required and not completed
  if (requireOnboarding && !onboardingStatus.completed) {
    logger.info('AuthGuard: Onboarding not completed, redirecting');
    return <Redirect href="/(onboarding)/personal-info-simple" />;
  }

  // All checks passed - render children
  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
});
