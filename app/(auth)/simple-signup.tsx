import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { signUpWithOtp } from '../../lib/auth';
import { isRateLimited, getRemainingTime } from '../../utils/rateLimitHandler';
import { responsiveSize } from '../../utils/screenUtils';

export default function SimpleSignUpScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async () => {
    if (!email) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    
    // Check client-side rate limit
    if (isRateLimited('signup')) {
      const remainingTime = getRemainingTime('signup');
      Alert.alert(
        'Too Many Attempts',
        `Please wait ${remainingTime} seconds before trying again.`
      );
      return;
    }
    
    try {
      setLoading(true);
      
      const { data, error } = await signUpWithOtp(email);
      
      if (error) {
        throw error;
      }
      
      // Navigate to OTP verification screen
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { email }
      });
    } catch (error: any) {
      let errorMessage = error.message || 'Failed to send verification code';
      Alert.alert('Sign Up Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Sign Up</Text>
        
        <TextInput
          style={[styles.input, { fontSize: responsiveSize(16) }]}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleSignUp}
          disabled={loading}
        >
          <Text style={[styles.buttonText, { fontSize: responsiveSize(16) }]}>
            {loading ? 'Sending Code...' : 'Send Verification Code'}
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => router.push('/(auth)/simple-signin')}>
          <Text style={[styles.linkText, { fontSize: responsiveSize(14) }]}>Already have an account? Sign In</Text>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={[styles.linkText, { fontSize: responsiveSize(14) }]}>Back to Home</Text>
        </TouchableOpacity>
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
    padding: responsiveSize(20),
  },
  title: {
    fontSize: responsiveSize(24),
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: responsiveSize(30),
    color: '#8B5CF6',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: responsiveSize(8),
    padding: responsiveSize(12),
    marginBottom: responsiveSize(16),
    fontSize: responsiveSize(16),
  },
  button: {
    backgroundColor: '#8B5CF6',
    padding: responsiveSize(12),
    borderRadius: responsiveSize(8),
    alignItems: 'center',
    marginBottom: responsiveSize(16),
  },
  buttonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
  linkText: {
    textAlign: 'center',
    color: '#8B5CF6',
    marginTop: responsiveSize(8),
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
