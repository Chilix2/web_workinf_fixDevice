import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signInWithPassword } from '../../lib/auth';
import { isRateLimited, getRemainingTime } from '../../utils/rateLimitHandler';
import { debugAuthState, debugDatabaseAccess } from '../../utils/authDebugger';
import { responsiveSize } from '../../utils/screenUtils';
import { supabase } from '../../lib/supabase';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isSmallScreen = screenHeight < 700;

export default function SimpleSignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }
    
    // Check client-side rate limit
    if (isRateLimited('signin')) {
      const remainingTime = getRemainingTime('signin');
      Alert.alert(
        'Too Many Attempts', 
        `Please wait ${remainingTime} seconds before trying again.`
      );
      return;
    }
    
    try {
      setLoading(true);
      console.log('🚀 Attempting signin for:', email);
      
      const { data, error } = await signInWithPassword(email, password);
      
      if (error) {
        console.error('❌ Signin error:', error.message);
        throw error;
      }
      
      console.log('✅ Signin successful');
      // Navigate based on user's onboarding status
      if (data?.session?.user) {
        // Check if user has completed onboarding
        const { data: profile } = await supabase
          .from('profiles')
          .select('username, outfit_style')
          .eq('id', data.session.user.id)
          .single();
        
        const hasCompletedOnboarding = profile && profile.username && profile.outfit_style;
        
        if (!hasCompletedOnboarding) {
          router.replace('/(onboarding)/personal-info-simple');
        } else {
          router.replace('/(tabs)/home');
        }
      }
    } catch (error: any) {
      let errorMessage = error.message || 'Failed to sign in';
      
      Alert.alert('Sign In Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleDebugAuth = async () => {
    console.log('🔍 Debug: Checking auth state...');
    await debugAuthState();
  };

  const handleDebugDatabase = async () => {
    console.log('🔍 Debug: Checking database access...');
    await debugDatabaseAccess();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Sign In</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleSignIn}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Signing In...' : 'Sign In'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => router.push('/(auth)/simple-signup')}>
          <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.linkText}>Back to Home</Text>
        </TouchableOpacity>
        
        {/* Debug buttons - remove in production */}
        <View style={styles.debugContainer}>
          <TouchableOpacity style={styles.debugButton} onPress={handleDebugAuth}>
            <Text style={styles.debugButtonText}>Debug Auth</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.debugButton} onPress={handleDebugDatabase}>
            <Text style={styles.debugButtonText}>Debug DB</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: screenWidth * 0.08,
    paddingVertical: isSmallScreen ? 16 : 20,
  },
  title: {
    fontSize: isSmallScreen ? 22 : 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: isSmallScreen ? 24 : 30,
    color: '#8B5CF6',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: isSmallScreen ? 14 : 16,
    marginBottom: isSmallScreen ? 12 : 16,
    fontSize: isSmallScreen ? 15 : 16,
  },
  button: {
    backgroundColor: '#8B5CF6',
    paddingVertical: isSmallScreen ? 14 : 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: isSmallScreen ? 12 : 16,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  linkText: {
    textAlign: 'center',
    color: '#8B5CF6',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  debugContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: responsiveSize(20),
    paddingTop: responsiveSize(20),
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  debugButton: {
    backgroundColor: '#6B7280',
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(8),
    borderRadius: responsiveSize(4),
  },
  debugButtonText: {
    color: '#ffffff',
    fontSize: responsiveSize(12),
  },
});
