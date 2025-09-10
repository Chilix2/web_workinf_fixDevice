import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, AlertCircle } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { signInWithPassword } from '../../features/auth/useAuth';
import { verifyEmail } from '../../lib/auth';

export default function SignInScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  
  const router = useRouter();

  useEffect(() => {
    loadRememberedCredentials();
  }, []);

  const loadRememberedCredentials = async () => {
    try {
      const rememberedEmail = await AsyncStorage.getItem('remembered_email');
      const rememberedPassword = await AsyncStorage.getItem('remembered_password');
      const wasRemembered = await AsyncStorage.getItem('remember_me');

      if (wasRemembered === 'true' && rememberedEmail && rememberedPassword) {
        setEmail(rememberedEmail);
        setPassword(rememberedPassword);
        setRememberMe(true);
      }
    } catch (error) {
      console.error('Error loading remembered credentials:', error);
    }
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await signInWithPassword(email, password);

      if (error) throw error;

      if (rememberMe) {
        await AsyncStorage.setItem('remembered_email', email);
        await AsyncStorage.setItem('remembered_password', password);
        await AsyncStorage.setItem('remember_me', 'true');
      } else {
        await AsyncStorage.removeItem('remembered_email');
        await AsyncStorage.removeItem('remembered_password');
        await AsyncStorage.removeItem('remember_me');
        setEmail('');
        setPassword('');
      }

      if (data) {
        // Navigation is handled by useAuth hook
        console.log('Login successful');
      }
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
      if (!rememberMe) {
        setPassword('');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { error } = await verifyEmail(email);
      if (error) throw error;
      
      setResetEmailSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email');
    } finally {
      setIsLoading(false);
    }
  };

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
            <View className="mb-4">
              <Text className="text-2xl font-medium text-gray-900">Welcome back</Text>
            </View>

            {/* Error Message */}
            {error && (
              <View className="bg-red-50 border border-red-200 rounded-md p-4 flex-row items-start">
                <AlertCircle size={20} color="#EF4444" className="mt-0.5 mr-2" />
                <Text className="text-sm text-red-700 flex-1">{error}</Text>
              </View>
            )}

            {/* Success Message */}
            {resetEmailSent && (
              <View className="bg-green-50 border border-green-200 rounded-md p-4">
                <Text className="text-sm text-green-700">
                  Password reset instructions have been sent to your email.
                </Text>
              </View>
            )}

            {/* Email Input */}
            <View className="space-y-2">
              <Text className="text-sm font-medium text-gray-700">Email</Text>
              <TextInput
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setError(null);
                  setResetEmailSent(false);
                }}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
                className="border border-gray-300 rounded-md px-3 py-3 text-base"
              />
            </View>

            {/* Password Input */}
            <View className="space-y-2">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm font-medium text-gray-700">Password</Text>
                <TouchableOpacity
                  onPress={handleForgotPassword}
                  disabled={isLoading}
                >
                  <Text className="text-sm text-purple-500">Forgot password?</Text>
                </TouchableOpacity>
              </View>
              <View className="relative">
                <TextInput
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  editable={!isLoading}
                  className="border border-gray-300 rounded-md px-3 py-3 pr-12 text-base"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  className="absolute right-3 top-3"
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Remember Me */}
            <TouchableOpacity
              onPress={() => setRememberMe(!rememberMe)}
              disabled={isLoading}
              className="flex-row items-center"
            >
              <View className={`w-5 h-5 border-2 rounded mr-3 items-center justify-center ${
                rememberMe ? 'bg-purple-500 border-purple-500' : 'border-gray-300'
              }`}>
                {rememberMe && <Text className="text-white text-xs">✓</Text>}
              </View>
              <Text className="text-sm text-gray-700">Remember me</Text>
            </TouchableOpacity>

            {/* Sign In Button */}
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isLoading}
              className={`bg-purple-500 rounded-md py-3 items-center ${
                isLoading ? 'opacity-50' : ''
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-medium text-base">Log in</Text>
              )}
            </TouchableOpacity>

            {/* Sign Up Link */}
            <View className="flex-row justify-center items-center">
              <Text className="text-sm text-gray-600">Don't have an account? </Text>
              <TouchableOpacity
                onPress={() => router.push('/(auth)/sign-up')}
                disabled={isLoading}
              >
                <Text className="text-sm text-purple-500 font-medium">Sign up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
