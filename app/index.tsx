import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuthSession } from '../features/auth/useAuth';
import { supabase } from '../lib/supabase';
import { getDataSource } from '../lib/config';

export default function Gate() {
  const { session, loading } = useAuthSession();
  const [destination, setDestination] = useState<string | null>(null);
  
  console.log('🚪 Auth Gate - Loading:', loading, 'Session:', !!session, 'Destination:', destination);

  useEffect(() => {
    let isMounted = true;

    const decide = async () => {
      if (loading) return;

      if (!session) {
        if (isMounted) setDestination('/(auth)/simple-signup');
        return;
      }

      try {
        console.log('🔧 Checking user profile for:', session.user.id);
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('username, outfit_style')
          .eq('id', session.user.id)
          .single();

        console.log('📋 Profile data:', profile);
        console.log('❌ Profile error:', error);

        const completed = !!(profile?.username && profile?.outfit_style) && !error;
        console.log('✅ Profile completed:', completed);
        console.log('📝 Username:', profile?.username);
        console.log('👕 Outfit style:', profile?.outfit_style);
        
        // If no profile exists at all, start onboarding
        if (error && error.code === 'PGRST116') {
          console.log('🆕 No profile found - starting onboarding');
          if (isMounted) setDestination('/(onboarding)/personal-info-simple');
          return;
        }
        
        if (isMounted) setDestination(completed ? '/(tabs)/home' : '/(onboarding)/personal-info-simple');
      } catch (e) {
        console.log('🚨 Profile check exception:', e);
        if (isMounted) setDestination('/(onboarding)/personal-info-simple');
      }
    };

    decide();
    return () => { isMounted = false; };
  }, [session, loading]);

  if (destination) {
    return <Redirect href={destination} />;
  }

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff' }}>
      <ActivityIndicator size="large" color="#8B5CF6" />
    </View>
  );
}