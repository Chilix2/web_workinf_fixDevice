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
import { signUpWithOtp } from '../../features/auth/useAuth';
import { useOnboardingStore } from '../../lib/store';

type CurrentView = 'initial' | 'signup' | 'verify';

export default function SignUpScreen() {
  const [currentView, setCurrentView] = useState<CurrentView>('initial');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { email, setEmail } = useOnboardingStore();
  
  const router = useRouter();

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error } = await signUpWithOtp(email);
      
      if (error) {
        if (error.status === 429) {
          throw new Error('For security purposes, please wait before trying again.');
        }
        throw error;
      }

      router.push('/(auth)/verify-otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send verification code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSocialLogin = () => {
    // TODO: Implement social login
    console.log('Social login pressed');
  };

  if (currentView === 'initial') {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-1 px-6 justify-center">
          <View className="space-y-4">
            {/* Create Account Button */}
            <TouchableOpacity
              onPress={() => setCurrentView('signup')}
              className="bg-purple-500 rounded-md py-3 items-center"
            >
              <Text className="text-white font-medium text-base">Create Account</Text>
            </TouchableOpacity>

            {/* Log In Button */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/sign-in')}
              className="border border-gray-300 rounded-md py-3 items-center"
            >
              <Text className="text-gray-700 font-medium text-base">Log in</Text>
            </TouchableOpacity>

            {/* Divider */}
            <View className="relative flex-row items-center justify-center my-4">
              <View className="absolute inset-0 flex-row items-center">
                <View className="flex-1 border-t border-gray-300" />
              </View>
              <View className="bg-white px-4">
                <Text className="text-sm text-gray-500">or continue with</Text>
              </View>
            </View>

            {/* Social Login Buttons */}
            <View className="space-y-3">
              <TouchableOpacity
                onPress={handleSocialLogin}
                className="border border-gray-300 rounded-md py-3 items-center flex-row justify-center"
              >
                <Text className="text-gray-700 font-medium text-base ml-2">Continue with Google</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={handleSocialLogin}
                className="border border-gray-300 rounded-md py-3 items-center flex-row justify-center"
              >
                <Text className="text-gray-700 font-medium text-base ml-2">Continue with Apple</Text>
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
                onPress={() => setCurrentView('initial')}
                className="mr-4 p-2"
              >
                <ArrowLeft size={20} color="#374151" />
              </TouchableOpacity>
              <Text className="text-xl font-medium text-gray-900">Create your account</Text>
            </View>

            {/* Error Message */}
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-md p-4">
                <Text className="text-sm text-red-700">{error}</Text>
              </View>
            )}

            {/* Email Input */}
            <View className="space-y-2">
              <Text className="text-sm font-medium text-gray-700">Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isSubmitting}
                className="border border-gray-300 rounded-md px-3 py-3 text-base"
              />
            </View>

            {/* Continue Button */}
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
                <Text className="text-white font-medium text-base">Continue with email</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
