import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, X } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';
import { supabase } from '../../lib/supabase';
import { useOnboardingStore } from '../../lib/store';

const COUNTRY_CODES = [
  { code: '+44', country: 'United Kingdom' },
  { code: '+353', country: 'Ireland' },
  { code: '+33', country: 'France' },
  { code: '+49', country: 'Germany' },
  { code: '+39', country: 'Italy' },
  { code: '+34', country: 'Spain' },
  { code: '+351', country: 'Portugal' },
  { code: '+31', country: 'Netherlands' },
  { code: '+32', country: 'Belgium' },
  { code: '+352', country: 'Luxembourg' },
  { code: '+41', country: 'Switzerland' },
  { code: '+43', country: 'Austria' },
  { code: '+45', country: 'Denmark' },
  { code: '+46', country: 'Sweden' },
  { code: '+47', country: 'Norway' },
  { code: '+358', country: 'Finland' },
  { code: '+354', country: 'Iceland' },
  { code: '+90', country: 'Türkiye' },
  { code: '+30', country: 'Greece' },
  { code: '+48', country: 'Poland' },
].sort((a, b) => a.country.localeCompare(b.country));

type UsernameStatus = 'checking' | 'available' | 'taken' | 'invalid' | 'empty';

export default function PersonalInfoScreen() {
  const router = useRouter();
  const { userData, setUserData, email } = useOnboardingStore();
  
  const [formData, setFormData] = useState({
    fullName: userData.fullName || '',
    username: userData.username || '',
    phoneNumber: userData.phoneNumber || '',
    phoneCountryCode: userData.phoneCountryCode || '+44',
  });
  
  const [errors, setErrors] = useState<{
    fullName?: string;
    username?: string;
  }>({});
  
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('empty');
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  useEffect(() => {
    if (!formData.username) {
      setUsernameStatus('empty');
      setSuggestions([]);
      return;
    }

    if (formData.username.length < 3) {
      setUsernameStatus('invalid');
      setSuggestions([]);
      return;
    }

    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }

    setIsTyping(true);
    setUsernameStatus('checking');

    const timeout = setTimeout(async () => {
      await checkUsername(formData.username.toLowerCase());
      setIsTyping(false);
    }, 500);

    setTypingTimeout(timeout);

    return () => {
      if (typingTimeout) clearTimeout(typingTimeout);
    };
  }, [formData.username]);

  const checkUsername = async (username: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error checking username:', error);
        return;
      }

      if (data) {
        setUsernameStatus('taken');
        generateSuggestions(username);
      } else {
        setUsernameStatus('available');
        setSuggestions([]);
      }
    } catch (err) {
      console.error('Error checking username:', err);
    }
  };

  const generateSuggestions = async (username: string) => {
    const suggestions = [
      `${username}1`,
      `${username}2`,
      `${username}3`,
      `${username}_`,
      `real${username}`,
    ];

    const availableSuggestions: string[] = [];

    for (const suggestion of suggestions) {
      const { data } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', suggestion)
        .single();

      if (!data) {
        availableSuggestions.push(suggestion);
        if (availableSuggestions.length >= 3) break;
      }
    }

    setSuggestions(availableSuggestions);
  };

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (usernameStatus !== 'available') {
      newErrors.username = 'Please choose an available username';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field: keyof typeof formData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const formatPhoneNumber = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 3) return numbers;
    if (numbers.length <= 6) return `${numbers.slice(0, 3)}-${numbers.slice(3)}`;
    return `${numbers.slice(0, 3)}-${numbers.slice(3, 6)}-${numbers.slice(6, 10)}`;
  };

  const handlePhoneChange = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 10) {
      handleChange('phoneNumber', formatPhoneNumber(numbers));
    }
  };

  const applySuggestion = (suggestion: string) => {
    setFormData(prev => ({ ...prev, username: suggestion }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      // Save data to store for next steps
      setUserData(formData);
      
      // Navigate to next step
      router.push('/(onboarding)/password-creation');
    } catch (error: any) {
      console.error('Error saving personal info:', error);
      // Still navigate on error since this is just local storage
      router.push('/(onboarding)/password-creation');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <ArrowLeft size={20} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Create your account</Text>
          </View>

          <View className="space-y-6">
            {/* Full Name */}
            <View className="space-y-2">
              <Text className="text-sm font-medium text-gray-700">Full Name</Text>
              <TextInput
                value={formData.fullName}
                onChangeText={(text) => handleChange('fullName', text)}
                placeholder="Enter your full name"
                className={`border rounded-md px-3 py-3 text-base ${
                  errors.fullName ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.fullName && (
                <Text className="text-sm text-red-500">{errors.fullName}</Text>
              )}
            </View>

            {/* Username */}
            <View className="space-y-2">
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-gray-700">Username</Text>
                {usernameStatus === 'available' && (
                  <View className="flex-row items-center">
                    <Check size={12} color="#10B981" />
                    <Text className="text-xs text-green-500 ml-1">Available</Text>
                  </View>
                )}
                {usernameStatus === 'checking' && (
                  <Text className="text-xs text-gray-400">Checking...</Text>
                )}
              </View>
              
              <View className="relative">
                <TextInput
                  value={formData.username}
                  onChangeText={(text) => handleChange('username', text)}
                  placeholder="@FashionStar"
                  autoCapitalize="none"
                  className={`border rounded-md px-3 py-3 pr-12 text-base ${
                    usernameStatus === 'taken' || errors.username ? 'border-red-500' : 
                    usernameStatus === 'available' ? 'border-green-500' : 'border-gray-300'
                  }`}
                />
                
                {usernameStatus === 'available' && !isTyping && (
                  <View className="absolute right-3 top-3">
                    <Check size={20} color="#10B981" />
                  </View>
                )}
                
                {(usernameStatus === 'taken' || usernameStatus === 'invalid') && !isTyping && (
                  <View className="absolute right-3 top-3">
                    <X size={20} color="#EF4444" />
                  </View>
                )}
                
                {isTyping && (
                  <View className="absolute right-3 top-3">
                    <ActivityIndicator size="small" color="#8B5CF6" />
                  </View>
                )}
              </View>

              {errors.username && (
                <Text className="text-sm text-red-500">{errors.username}</Text>
              )}

              {usernameStatus === 'taken' && suggestions.length > 0 && (
                <View className="mt-2">
                  <Text className="text-xs text-red-500 mb-2">
                    This username is already taken. Try one of these:
                  </Text>
                  <View className="flex-row flex-wrap gap-2">
                    {suggestions.map((suggestion) => (
                      <TouchableOpacity
                        key={suggestion}
                        onPress={() => applySuggestion(suggestion)}
                        className="bg-gray-100 px-3 py-1 rounded-full"
                      >
                        <Text className="text-xs text-gray-800">{suggestion}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {usernameStatus === 'invalid' && (
                <Text className="text-xs text-red-500">
                  Username must be at least 3 characters
                </Text>
              )}
            </View>

            {/* Phone Number */}
            <View className="space-y-2">
              <Text className="text-sm font-medium text-gray-700">Phone Number (Optional)</Text>
              <View className="flex-row space-x-2">
                <TouchableOpacity
                  onPress={() => setShowCountryPicker(true)}
                  className="border border-gray-300 rounded-md px-3 py-3 w-32"
                >
                  <Text className="text-base text-gray-700">
                    {formData.phoneCountryCode}
                  </Text>
                </TouchableOpacity>
                
                <TextInput
                  value={formData.phoneNumber}
                  onChangeText={handlePhoneChange}
                  placeholder="123-456-7890"
                  keyboardType="phone-pad"
                  className="flex-1 border border-gray-300 rounded-md px-3 py-3 text-base"
                />
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <View className="mt-8 pb-6">
            <TouchableOpacity
              onPress={handleSubmit}
              className="bg-purple-500 rounded-md py-3 items-center"
            >
              <Text className="text-white font-medium text-base">Continue</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Country Code Picker Modal */}
        {showCountryPicker && (
          <View className="absolute inset-0 bg-black bg-opacity-50 justify-end">
            <View className="bg-white rounded-t-lg p-4">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-medium">Select Country Code</Text>
                <TouchableOpacity onPress={() => setShowCountryPicker(false)}>
                  <Text className="text-purple-500 font-medium">Done</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView className="max-h-64">
                {COUNTRY_CODES.map((country) => (
                  <TouchableOpacity
                    key={country.code}
                    onPress={() => {
                      handleChange('phoneCountryCode', country.code);
                      setShowCountryPicker(false);
                    }}
                    className="py-3 border-b border-gray-100"
                  >
                    <Text className="text-base">
                      {country.code} {country.country}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
