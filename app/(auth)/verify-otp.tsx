import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { verifyOtp, signUpWithOtp } from '../../lib/auth';
import { responsiveSize } from '../../utils/screenUtils';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const { email } = useLocalSearchParams<{ email: string }>();
  
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(60);
  
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (resendDisabled && countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      setResendDisabled(false);
      setCountdown(60);
    }
  }, [resendDisabled, countdown]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.charAt(0);
    }
    
    if (error) setError(null);
    
    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);
    
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    if (key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const code = verificationCode.join('');
    
    if (code.length !== 6) {
      setError('Please enter the complete verification code');
      return;
    }

    if (!email) {
      setError('Email is required for verification');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error } = await verifyOtp(email, code);
      
      if (error) {
        throw error;
      }

      if (data.session) {
        // Navigate to verification success screen
        router.replace('/(auth)/verification-success');
      } else {
        throw new Error('No session created after verification');
      }
    } catch (err: any) {
      console.error('Verification error:', err);
      
      if (err.message?.includes('Token has expired')) {
        setError('Verification code has expired. Please request a new one.');
      } else if (err.message?.includes('Invalid token')) {
        setError('Invalid verification code. Please check and try again.');
      } else {
        setError('Verification failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) return;
    
    setResendDisabled(true);
    setError(null);

    try {
      const { error } = await signUpWithOtp(email);
      
      if (error) {
        throw error;
      }
      
      Alert.alert('Code Sent', 'A new verification code has been sent to your email.');
      setVerificationCode(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err: any) {
      console.error('Resend error:', err);
      setError('Failed to resend code. Please try again.');
      setResendDisabled(false);
    }
  };

  if (!email) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.errorText}>Email is required for verification</Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.linkText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={styles.container}
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={24} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.title}>Enter Verification Code</Text>
          </View>

          {/* Instructions */}
          <Text style={styles.instructions}>
            Enter the 6-digit code that was sent to your email:
          </Text>
          <Text style={styles.emailText}>{email}</Text>

          {/* OTP Input */}
          <View style={styles.otpContainer}>
            {verificationCode.map((digit, index) => (
              <TextInput
                key={index}
                ref={(ref) => (inputRefs.current[index] = ref)}
                style={[
                  styles.otpInput,
                  digit ? styles.otpInputFilled : null,
                  error ? styles.otpInputError : null,
                ]}
                value={digit}
                onChangeText={(value) => handleChange(index, value)}
                onKeyPress={({ nativeEvent }) => handleKeyPress(index, nativeEvent.key)}
                keyboardType="numeric"
                maxLength={1}
                selectTextOnFocus
                autoFocus={index === 0}
              />
            ))}
          </View>

          {/* Error Message */}
          {error && (
            <Text style={styles.errorText}>{error}</Text>
          )}

          {/* Verify Button */}
          <TouchableOpacity
            style={[styles.button, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Verify Code</Text>
            )}
          </TouchableOpacity>

          {/* Resend Code */}
          <View style={styles.resendContainer}>
            <Text style={styles.resendText}>Didn't receive a code? </Text>
            <TouchableOpacity
              onPress={handleResendCode}
              disabled={resendDisabled}
            >
              <Text style={[
                styles.resendLink,
                resendDisabled && styles.resendLinkDisabled
              ]}>
                {resendDisabled ? `Resend in ${countdown}s` : 'Resend Code'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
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
    paddingHorizontal: responsiveSize(24),
    paddingTop: responsiveSize(20),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(32),
  },
  backButton: {
    marginRight: responsiveSize(16),
    padding: responsiveSize(8),
  },
  title: {
    fontSize: responsiveSize(24),
    fontWeight: '600',
    color: '#111827',
  },
  instructions: {
    fontSize: responsiveSize(16),
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: responsiveSize(8),
  },
  emailText: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: responsiveSize(32),
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: responsiveSize(12),
    marginBottom: responsiveSize(24),
  },
  otpInput: {
    width: responsiveSize(48),
    height: responsiveSize(56),
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    textAlign: 'center',
    fontSize: responsiveSize(24),
    fontWeight: '600',
    color: '#111827',
  },
  otpInputFilled: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F3F4F6',
  },
  otpInputError: {
    borderColor: '#EF4444',
  },
  errorText: {
    color: '#EF4444',
    fontSize: responsiveSize(14),
    textAlign: 'center',
    marginBottom: responsiveSize(16),
  },
  button: {
    backgroundColor: '#8B5CF6',
    borderRadius: 12,
    paddingVertical: responsiveSize(16),
    alignItems: 'center',
    marginBottom: responsiveSize(24),
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendText: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
  },
  resendLink: {
    fontSize: responsiveSize(14),
    color: '#8B5CF6',
    fontWeight: '600',
  },
  resendLinkDisabled: {
    color: '#9CA3AF',
  },
  linkText: {
    color: '#8B5CF6',
    fontSize: responsiveSize(16),
    fontWeight: '600',
    textAlign: 'center',
  },
});