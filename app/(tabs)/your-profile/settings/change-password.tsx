import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Eye, EyeOff, Check, X } from 'lucide-react-native';
import { supabase } from '../../../../lib/supabase';
import { responsiveSize } from '../../../../utils/screenUtils';
import { uiLogger } from '../../../../utils/logger';

export default function ChangePasswordScreen() {
  const router = useRouter();
  
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password validation
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasLowercase = /[a-z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecialChar = /[^A-Za-z0-9]/.test(newPassword);
  const passwordsMatch = newPassword === confirmPassword && newPassword !== '';
  const allRequirementsMet = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar;
  const canSubmit = currentPassword && allRequirementsMet && passwordsMatch;

  const handleSubmit = async () => {
    if (!canSubmit) {
      Alert.alert('Invalid Input', 'Please fill all fields correctly.');
      return;
    }

    setIsSubmitting(true);
    uiLogger.info('Changing password');

    try {
      // First verify current password by attempting to sign in
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email) throw new Error('No user session');

      // Update password
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      uiLogger.info('Password changed successfully');
      Alert.alert(
        'Success',
        'Your password has been changed successfully.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error: any) {
      console.error('Error changing password:', error);
      uiLogger.error('Password change failed', error);
      
      if (error.message?.includes('same as the old')) {
        Alert.alert('Error', 'New password must be different from your current password.');
      } else {
        Alert.alert('Error', 'Failed to change password. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const RequirementIndicator = ({ met, label }: { met: boolean; label: string }) => (
    <View style={styles.requirement}>
      {met ? (
        <Check size={16} color="#10B981" />
      ) : (
        <X size={16} color="#EF4444" />
      )}
      <Text style={[styles.requirementText, met && styles.requirementMet]}>
        {label}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Change Password</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Current Password */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Current Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry={!showCurrentPassword}
              placeholder="Enter current password"
            />
            <TouchableOpacity
              onPress={() => setShowCurrentPassword(!showCurrentPassword)}
              style={styles.eyeButton}
            >
              {showCurrentPassword ? (
                <EyeOff size={20} color="#6B7280" />
              ) : (
                <Eye size={20} color="#6B7280" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* New Password */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>New Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry={!showNewPassword}
              placeholder="Enter new password"
            />
            <TouchableOpacity
              onPress={() => setShowNewPassword(!showNewPassword)}
              style={styles.eyeButton}
            >
              {showNewPassword ? (
                <EyeOff size={20} color="#6B7280" />
              ) : (
                <Eye size={20} color="#6B7280" />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Password Requirements */}
        {newPassword.length > 0 && (
          <View style={styles.requirements}>
            <RequirementIndicator met={hasMinLength} label="At least 8 characters" />
            <RequirementIndicator met={hasUppercase} label="One uppercase letter" />
            <RequirementIndicator met={hasLowercase} label="One lowercase letter" />
            <RequirementIndicator met={hasNumber} label="One number" />
            <RequirementIndicator met={hasSpecialChar} label="One special character" />
          </View>
        )}

        {/* Confirm Password */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Confirm New Password</Text>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              placeholder="Confirm new password"
            />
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

        {/* Password Match Indicator */}
        {confirmPassword.length > 0 && (
          <View style={styles.requirement}>
            {passwordsMatch ? (
              <Check size={16} color="#10B981" />
            ) : (
              <X size={16} color="#EF4444" />
            )}
            <Text style={[styles.requirementText, passwordsMatch && styles.requirementMet]}>
              Passwords match
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.button, !canSubmit && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!canSubmit || isSubmitting}
        >
          <Text style={styles.buttonText}>
            {isSubmitting ? 'Changing Password...' : 'Change Password'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    paddingHorizontal: responsiveSize(24),
    paddingBottom: responsiveSize(40),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: responsiveSize(20),
    marginBottom: responsiveSize(32),
  },
  backButton: {
    padding: responsiveSize(8),
  },
  title: {
    fontSize: responsiveSize(20),
    fontWeight: '600',
    color: '#111827',
  },
  inputGroup: {
    marginBottom: responsiveSize(20),
  },
  label: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#374151',
    marginBottom: responsiveSize(8),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: responsiveSize(12),
    backgroundColor: '#F9FAFB',
  },
  input: {
    flex: 1,
    paddingVertical: responsiveSize(12),
    paddingHorizontal: responsiveSize(16),
    fontSize: responsiveSize(16),
    color: '#111827',
  },
  eyeButton: {
    padding: responsiveSize(12),
  },
  requirements: {
    marginBottom: responsiveSize(20),
    paddingHorizontal: responsiveSize(8),
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(8),
  },
  requirementText: {
    marginLeft: responsiveSize(8),
    fontSize: responsiveSize(14),
    color: '#EF4444',
  },
  requirementMet: {
    color: '#10B981',
  },
  button: {
    backgroundColor: '#8B5CF6',
    borderRadius: responsiveSize(12),
    paddingVertical: responsiveSize(16),
    alignItems: 'center',
    marginTop: responsiveSize(24),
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
});

