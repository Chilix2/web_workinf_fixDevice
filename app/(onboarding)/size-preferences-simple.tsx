import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { responsiveSize } from '../../utils/screenUtils';
import { MANDATORY_SIZES, getSizesForCategory, SizeOption } from '../../utils/sizeData';
import StylishPicker from '../../components/ui/StylishPicker';

export default function SizePreferencesSimpleScreen() {
  const router = useRouter();
  const { returnTo } = useLocalSearchParams<{ returnTo?: string }>();
  const [gender, setGender] = useState<'male' | 'female' | null>(null);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [allRequiredFieldsFilled, setAllRequiredFieldsFilled] = useState(false);

  useEffect(() => {
    loadUserGender();
  }, []);

  useEffect(() => {
    checkRequiredFields();
  }, [gender, selectedSizes]);

  const checkRequiredFields = () => {
    if (!gender) {
      setAllRequiredFieldsFilled(false);
      return;
    }

    const mandatoryItems = MANDATORY_SIZES[gender].filter(item => item.isMandatory);
    const allFilled = mandatoryItems.every(item => selectedSizes[item.category]);
    setAllRequiredFieldsFilled(allFilled);
  };

  const loadUserGender = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('gender')
        .eq('id', user.id)
        .single();

      if (profile?.gender) {
        setGender(profile.gender as 'male' | 'female');
        // Initialize default sizes for mandatory items
        const mandatorySizes = MANDATORY_SIZES[profile.gender as 'male' | 'female']
          .filter(item => item.isMandatory);
        
        const defaults: Record<string, string> = {};
        mandatorySizes.forEach(item => {
          const sizes = getSizesForCategory(item.category, profile.gender as 'male' | 'female');
          if (item.hasCountryVariants && Array.isArray(sizes) && sizes.length > 0) {
            // For shoes, set middle option as default
            const middleIndex = Math.floor(sizes.length / 2);
            defaults[item.category] = (sizes[middleIndex] as SizeOption).display;
          } else if (Array.isArray(sizes) && sizes.length > 0) {
            // For regular sizes, default to M or middle option
            defaults[item.category] = sizes.includes('M') ? 'M' : sizes[Math.floor(sizes.length / 2)] as string;
          }
        });
        setSelectedSizes(defaults);
      }
    } catch (error) {
      console.error('Error loading user gender:', error);
    }
  };

  const handleSizeChange = (category: string, size: string) => {
    setSelectedSizes(prev => ({
      ...prev,
      [category]: size
    }));
  };

  const validateForm = () => {
    if (!gender) {
      Alert.alert('Error', 'Please select your gender first');
      return false;
    }

    const mandatoryItems = MANDATORY_SIZES[gender].filter(item => item.isMandatory);
    const missingItems = mandatoryItems.filter(item => !selectedSizes[item.category]);

    if (missingItems.length > 0) {
      Alert.alert('Missing Sizes', `Please select sizes for: ${missingItems.map(i => i.category).join(', ')}`);
      return false;
    }

    return true;
  };

  const handleContinue = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'No authenticated user found');
        return;
      }
      
      // Save size preferences to user profile
      const { error } = await supabase
        .from('profiles')
        .update({
          gender,
          sizes: selectedSizes,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }
      
      router.push(returnTo === 'profile-setup' ? '/(onboarding)/profile-setup' : '/(onboarding)/profile-setup');
    } catch (error: any) {
      console.error('Error saving size preferences:', error);
      Alert.alert('Error', 'Failed to save size preferences. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!gender) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Size Preferences</Text>
          <View style={{ width: 24 }} />
        </View>
        
        <View style={styles.genderSelection}>
          <Text style={styles.genderPrompt}>Select your gender to continue</Text>
          <View style={styles.genderButtons}>
            <TouchableOpacity
              style={styles.genderButton}
              onPress={() => setGender('female')}
            >
              <Text style={styles.genderButtonText}>Female</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.genderButton}
              onPress={() => setGender('male')}
            >
              <Text style={styles.genderButtonText}>Male</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const sizeItems = MANDATORY_SIZES[gender];

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Size Preferences</Text>
          {allRequiredFieldsFilled ? (
            <View style={styles.checkmarkContainer}>
              <Check size={20} color="#10B981" />
            </View>
          ) : (
            <View style={{ width: 32 }} />
          )}
        </View>

        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.subtitle}>
            Please select your sizes for a personalized experience
          </Text>

          {/* Mandatory Sizes Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Required Sizes</Text>
            {sizeItems
              .filter(item => item.isMandatory)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((item) => {
                const sizes = getSizesForCategory(item.category, gender);
                
                return (
                  <View key={item.category} style={styles.sizeItem}>
                    <Text style={styles.sizeLabel}>{item.category}</Text>
                    <StylishPicker
                      selectedValue={selectedSizes[item.category] || ''}
                      onValueChange={(value) => handleSizeChange(item.category, value)}
                      items={sizes}
                      placeholder="Select size"
                      style={styles.stylishPicker}
                    />
                  </View>
                );
              })}
          </View>

          {/* Optional Sizes Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Optional Sizes</Text>
            {sizeItems
              .filter(item => !item.isMandatory)
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((item) => {
                const sizes = getSizesForCategory(item.category, gender);
                
                return (
                  <View key={item.category} style={styles.sizeItem}>
                    <Text style={styles.sizeLabel}>{item.category}</Text>
                    <StylishPicker
                      selectedValue={selectedSizes[item.category] || ''}
                      onValueChange={(value) => handleSizeChange(item.category, value)}
                      items={sizes}
                      placeholder="Select size"
                      style={styles.stylishPicker}
                    />
                  </View>
                );
              })}
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={[
              styles.continueButton,
              !allRequiredFieldsFilled && styles.continueButtonDisabled
            ]}
            onPress={handleContinue}
            disabled={isSubmitting || !allRequiredFieldsFilled}
          >
            <Text style={[
              styles.continueButtonText,
              !allRequiredFieldsFilled && styles.continueButtonTextDisabled
            ]}>
              {isSubmitting ? 'Saving...' : 'Continue'}
            </Text>
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveSize(20),
    paddingVertical: responsiveSize(16),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: responsiveSize(4),
  },
  title: {
    fontSize: responsiveSize(20),
    fontWeight: '600',
    color: '#111827',
  },
  checkmarkContainer: {
    backgroundColor: '#10B981',
    borderRadius: responsiveSize(16),
    width: responsiveSize(32),
    height: responsiveSize(32),
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: responsiveSize(24),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: responsiveSize(20),
    paddingTop: responsiveSize(20),
    paddingBottom: responsiveSize(40),
  },
  section: {
    marginBottom: responsiveSize(32),
  },
  sectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: '#374151',
    marginBottom: responsiveSize(16),
  },
  sizeItem: {
    marginBottom: responsiveSize(16),
  },
  sizeLabel: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#374151',
    marginBottom: responsiveSize(8),
  },
  stylishPicker: {
    marginTop: responsiveSize(4),
  },
  continueButton: {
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
  continueButtonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
  continueButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  continueButtonTextDisabled: {
    color: '#D1D5DB',
  },
  genderSelection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
  },
  genderPrompt: {
    fontSize: responsiveSize(18),
    color: '#374151',
    marginBottom: responsiveSize(32),
    textAlign: 'center',
  },
  genderButtons: {
    flexDirection: 'row',
    gap: responsiveSize(16),
  },
  genderButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: responsiveSize(32),
    paddingVertical: responsiveSize(16),
    borderRadius: responsiveSize(12),
  },
  genderButtonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
});
