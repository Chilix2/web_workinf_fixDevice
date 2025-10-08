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
  StyleSheet,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check, X } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { validateUsername, formatUsernameInput, generateUsernameSuggestions } from '../../utils/usernameValidation';

type UsernameStatus = 'checking' | 'available' | 'taken' | 'invalid' | 'empty';

export default function PersonalInfoSimpleScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
  });
  
  const [errors, setErrors] = useState<{
    fullName?: string;
    username?: string;
  }>({});
  
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>('empty');
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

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
    // Format username input to follow social media standards
    const processedValue = field === 'username' ? formatUsernameInput(value) : value;
    
    setFormData(prev => ({ ...prev, [field]: processedValue }));
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const applySuggestion = (suggestion: string) => {
    setFormData(prev => ({ ...prev, username: suggestion }));
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      // Get current user session
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        Alert.alert('Error', 'No valid session found. Please sign in again.');
        router.replace('/(auth)/simple-signin');
        return;
      }

      // Create/update profile
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: session.user.id,
          name: formData.fullName,
          username: formData.username,
          updated_at: new Date().toISOString()
        });

      if (error) {
        Alert.alert('Error', error.message);
        return;
      }
      
      // Navigate to next step or back to profile setup
      if (returnTo === 'profile-setup') {
        router.push('/(onboarding)/profile-setup');
      } else {
        router.push('/(onboarding)/password-creation');
      }
    } catch (error: any) {
      console.error('Error saving personal info:', error);
      Alert.alert('Error', 'Failed to save information. Please try again.');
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

          <View style={styles.formContainer}>
            {/* Full Name */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                value={formData.fullName}
                onChangeText={(text) => handleChange('fullName', text)}
                placeholder="Enter your full name"
                style={[styles.input, errors.fullName && styles.inputError]}
              />
              {errors.fullName && (
                <Text style={styles.errorText}>{errors.fullName}</Text>
              )}
            </View>

            {/* Username */}
            <View style={styles.fieldContainer}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Username</Text>
                {usernameStatus === 'available' && (
                  <View style={styles.availableIndicator}>
                    <Check size={12} color="#10B981" />
                    <Text style={styles.availableText}>Available</Text>
                  </View>
                )}
                {usernameStatus === 'checking' && (
                  <Text style={styles.checkingText}>Checking...</Text>
                )}
              </View>
              
              <View style={styles.inputContainer}>
                <TextInput
                  value={formData.username}
                  onChangeText={(text) => handleChange('username', text)}
                  placeholder="@FashionStar"
                  autoCapitalize="none"
                  style={[
                    styles.input,
                    usernameStatus === 'taken' || errors.username ? styles.inputError : 
                    usernameStatus === 'available' ? styles.inputSuccess : null
                  ]}
                />
                
                {usernameStatus === 'available' && !isTyping && (
                  <View style={styles.inputIcon}>
                    <Check size={20} color="#10B981" />
                  </View>
                )}
                
                {(usernameStatus === 'taken' || usernameStatus === 'invalid') && !isTyping && (
                  <View style={styles.inputIcon}>
                    <X size={20} color="#EF4444" />
                  </View>
                )}
                
                {isTyping && (
                  <View style={styles.inputIcon}>
                    <ActivityIndicator size="small" color="#8B5CF6" />
                  </View>
                )}
              </View>

              {errors.username && (
                <Text style={styles.errorText}>{errors.username}</Text>
              )}

              {usernameStatus === 'taken' && suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  <Text style={styles.suggestionsText}>
                    This username is already taken. Try one of these:
                  </Text>
                  <View style={styles.suggestionsRow}>
                    {suggestions.map((suggestion) => (
                      <TouchableOpacity
                        key={suggestion}
                        onPress={() => applySuggestion(suggestion)}
                        style={styles.suggestionChip}
                      >
                        <Text style={styles.suggestionText}>{suggestion}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}

              {usernameStatus === 'invalid' && (
                <Text style={styles.errorText}>
                  Username must be at least 3 characters
                </Text>
              )}
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <TouchableOpacity
              onPress={handleSubmit}
              style={styles.submitButton}
            >
              <Text style={styles.submitButtonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '500',
    color: '#111827',
  },
  formContainer: {
    flex: 1,
    paddingTop: 24,
  },
  fieldContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  availableIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  availableText: {
    fontSize: 12,
    color: '#10B981',
    marginLeft: 4,
  },
  checkingText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  inputContainer: {
    position: 'relative',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    paddingRight: 48,
  },
  inputError: {
    borderColor: '#EF4444',
  },
  inputSuccess: {
    borderColor: '#10B981',
  },
  inputIcon: {
    position: 'absolute',
    right: 12,
    top: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#EF4444',
    marginTop: 4,
  },
  suggestionsContainer: {
    marginTop: 8,
  },
  suggestionsText: {
    fontSize: 12,
    color: '#EF4444',
    marginBottom: 8,
  },
  suggestionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  suggestionChip: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  suggestionText: {
    fontSize: 12,
    color: '#1F2937',
  },
  submitContainer: {
    paddingVertical: 24,
  },
  submitButton: {
    backgroundColor: '#8B5CF6',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '500',
    fontSize: 16,
  },
});
