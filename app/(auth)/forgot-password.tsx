import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { verifyEmail } from '../../lib/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  
  const router = useRouter();

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error } = await verifyEmail(email);
      
      if (error) {
        throw error;
      }
      
      setEmailSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (emailSent) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 px-6 justify-center">
          <View className="space-y-6">
            {/* Success Icon */}
            <View className="items-center">
              <View className="w-16 h-16 bg-green-100 rounded-full items-center justify-center mb-4">
                <Text className="text-2xl">✓</Text>
              </View>
            </View>

            {/* Success Message */}
            <View className="space-y-2">
              <Text className="text-xl font-medium text-gray-900 text-center">
                Check your email
              </Text>
              <Text className="text-sm text-gray-600 text-center">
                We've sent password reset instructions to:
              </Text>
              <Text className="text-sm font-medium text-gray-900 text-center">
                {email}
              </Text>
            </View>

            {/* Back to Sign In */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/sign-in')}
              className="bg-purple-500 rounded-md py-3 items-center"
            >
              <Text className="text-white font-medium text-base">Back to Sign In</Text>
            </TouchableOpacity>

            {/* Resend Link */}
            <View className="items-center">
              <TouchableOpacity onPress={() => setEmailSent(false)}>
                <Text className="text-sm text-purple-500">
                  Didn't receive the email? Try again
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView 
          className="flex-1 px-6"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
        >
          <View className="space-y-6">
            {/* Header */}
            <View className="flex-row items-center">
              <TouchableOpacity
                onPress={() => router.back()}
                className="mr-4 p-2"
              >
                <ArrowLeft size={20} color="#374151" />
              </TouchableOpacity>
              <Text className="text-xl font-medium text-gray-900">Forgot Your Password?</Text>
            </View>

            {/* Instructions */}
            <View className="space-y-4">
              <Text className="text-sm text-gray-600">
                No worries, we just need to verify your email address. We'll send you a verification code.
              </Text>

              {/* Email Input */}
              <View className="space-y-2">
                <Text className="text-sm font-medium text-gray-700">Email</Text>
                <TextInput
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (error) setError(null);
                  }}
                  placeholder="you@example.com"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isSubmitting}
                  className={`border rounded-md px-3 py-3 text-base ${
                    error ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {error && (
                  <Text className="text-sm text-red-500">{error}</Text>
                )}
              </View>
            </View>

            {/* Reset Button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting}
              className={`bg-purple-500 rounded-md py-3 items-center ${
                isSubmitting ? 'opacity-50' : ''
              }`}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-medium text-base">Reset My Password</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}


