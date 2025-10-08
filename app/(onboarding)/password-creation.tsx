import React, { useState } from 'react';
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
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Eye, EyeOff, Check, X } from 'lucide-react-native';
import { updateUserPassword } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { useOnboardingStore } from '../../lib/store';
import { responsiveSizes, isSmallScreen } from '../../utils/screenUtils';

export default function PasswordCreationScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const { setUserData } = useOnboardingStore();
  
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Password validation
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(password);

  const allRequirementsMet = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
  const passwordsMatch = password === confirmPassword && password !== '';

  const handleSubmit = async () => {
    if (!allRequirementsMet) {
      setError('Please meet all password requirements');
      return;
    }

    if (!passwordsMatch) {
      setError('Passwords do not match');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error: updateError } = await updateUserPassword(password);
      
      if (updateError) {
        if (updateError.message?.includes('Session expired') || updateError.message?.includes('No valid session')) {
          setError('Your session has expired. Please sign out and sign in again.');
          return;
        }
        throw updateError;
      }

      if (!data?.user) {
        throw new Error('Failed to update password');
      }

      // Update user metadata to mark password as set
      const { error: metadataError } = await supabase.auth.updateUser({
        data: {
          password_set: true
        }
      });

      if (metadataError) {
        throw metadataError;
      }

      // Save password to store for final profile creation
      setUserData({ password });
      router.push(returnTo === 'profile-setup' ? '/(onboarding)/profile-setup' : '/(onboarding)/size-preferences-simple');
    } catch (err: any) {
      setError(err.message || 'Failed to set password');
    } finally {
      setIsSubmitting(false);
    }
  };

  const RequirementItem = ({ met, text }: { met: boolean; text: string }) => (
    <View style={styles.requirementItem}>
      {met ? (
        <Check size={16} color="#10B981" />
      ) : (
        <X size={16} color="#9CA3AF" />
      )}
      <Text style={[styles.requirementText, { color: met ? '#047857' : '#6B7280' }]}>
        {text}
      </Text>
    </View>
  );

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
            <Text style={styles.headerTitle}>Create Password</Text>
          </View>

          {/* Error Message */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.formContainer}>
            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry={!showPassword}
                  style={[
                    styles.textInput,
                    password && !allRequirementsMet ? styles.inputError : 
                    allRequirementsMet ? styles.inputSuccess : styles.inputDefault
                  ]}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  {showPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm Password</Text>
              <View style={styles.inputContainer}>
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirm your password"
                  secureTextEntry={!showConfirmPassword}
                  style={[
                    styles.textInput,
                    styles.confirmPasswordInput,
                    confirmPassword && !passwordsMatch ? styles.inputError : 
                    passwordsMatch ? styles.inputSuccess : styles.inputDefault
                  ]}
                />
                
                {confirmPassword && (
                  <View style={styles.matchIcon}>
                    {passwordsMatch ? (
                      <Check size={20} color="#10B981" />
                    ) : (
                      <X size={20} color="#EF4444" />
                    )}
                  </View>
                )}
                
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} color="#6B7280" />
                  ) : (
                    <Eye size={20} color="#6B7280" />
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Password Requirements */}
            <View style={styles.requirementsContainer}>
              <Text style={styles.requirementsTitle}>Password requirements:</Text>
              
              <RequirementItem 
                met={hasMinLength} 
                text="At least 8 characters" 
              />
              <RequirementItem 
                met={hasUppercase} 
                text="At least one uppercase letter" 
              />
              <RequirementItem 
                met={hasLowercase} 
                text="At least one lowercase letter" 
              />
              <RequirementItem 
                met={hasNumber} 
                text="At least one number" 
              />
              <RequirementItem 
                met={hasSpecialChar} 
                text="At least one special character" 
              />
            </View>
          </View>

          {/* Submit Button */}
          <View style={styles.submitContainer}>
            <TouchableOpacity
              onPress={handleSubmit}
              disabled={isSubmitting || !allRequirementsMet || !passwordsMatch}
              style={[
                styles.submitButton,
                allRequirementsMet && passwordsMatch ? styles.submitButtonActive : styles.submitButtonInactive,
                isSubmitting && styles.submitButtonDisabled
              ]}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={[
                  styles.submitButtonText,
                  allRequirementsMet && passwordsMatch ? styles.submitButtonTextActive : styles.submitButtonTextInactive
                ]}>
                  Create Password
                </Text>
              )}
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
    paddingHorizontal: responsiveSizes.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveSizes.md,
  },
  backButton: {
    marginRight: responsiveSizes.md,
    padding: responsiveSizes.sm,
  },
  headerTitle: {
    fontSize: responsiveSizes.title,
    fontWeight: '500',
    color: '#111827',
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: responsiveSizes.sm,
    padding: responsiveSizes.md,
    marginBottom: responsiveSizes.lg,
  },
  errorText: {
    fontSize: responsiveSizes.caption,
    color: '#B91C1C',
  },
  formContainer: {
    gap: responsiveSizes.lg,
  },
  inputGroup: {
    gap: responsiveSizes.sm,
  },
  label: {
    fontSize: responsiveSizes.caption,
    fontWeight: '500',
    color: '#374151',
  },
  inputContainer: {
    position: 'relative',
  },
  textInput: {
    borderWidth: 1,
    borderRadius: responsiveSizes.sm,
    paddingHorizontal: responsiveSizes.md,
    paddingVertical: responsiveSizes.md,
    paddingRight: responsiveSizes.xl * 2,
    fontSize: responsiveSizes.body,
    height: responsiveSizes.inputHeight,
  },
  confirmPasswordInput: {
    paddingRight: responsiveSizes.xl * 3,
  },
  inputDefault: {
    borderColor: '#D1D5DB',
  },
  inputError: {
    borderColor: '#EF4444',
  },
  inputSuccess: {
    borderColor: '#10B981',
  },
  eyeButton: {
    position: 'absolute',
    right: responsiveSizes.md,
    top: responsiveSizes.md,
  },
  matchIcon: {
    position: 'absolute',
    right: responsiveSizes.xl * 2,
    top: responsiveSizes.md,
  },
  requirementsContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: responsiveSizes.sm,
    padding: responsiveSizes.md,
    gap: responsiveSizes.sm,
  },
  requirementsTitle: {
    fontSize: responsiveSizes.caption,
    fontWeight: '500',
    color: '#374151',
    marginBottom: responsiveSizes.sm,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: responsiveSizes.sm,
    paddingVertical: 2,
  },
  requirementText: {
    fontSize: responsiveSizes.caption,
    fontWeight: '500',
  },
  submitContainer: {
    marginTop: responsiveSizes.xl,
    paddingBottom: responsiveSizes.lg,
  },
  submitButton: {
    borderRadius: responsiveSizes.sm,
    paddingVertical: responsiveSizes.md,
    alignItems: 'center',
    height: responsiveSizes.buttonHeight,
    justifyContent: 'center',
  },
  submitButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  submitButtonInactive: {
    backgroundColor: '#F3F4F6',
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    fontWeight: '500',
    fontSize: responsiveSizes.body,
  },
  submitButtonTextActive: {
    color: '#ffffff',
  },
  submitButtonTextInactive: {
    color: '#9CA3AF',
  },
});
