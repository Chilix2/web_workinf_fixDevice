import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Edit2 } from 'lucide-react-native';
import { supabase } from '../../lib/supabase';
import { updateUserProfile } from '../../lib/auth';
import { responsiveSize } from '../../utils/screenUtils';
import { uiLogger } from '../../utils/logger';

export default function ProfileReviewScreen() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        router.replace('/(auth)/simple-signin');
        return;
      }

      // Get profile data from database
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (error) {
        console.error('Error loading profile:', error);
        // Use user metadata as fallback
        setProfileData({
          name: session.user.user_metadata?.name || '',
          username: session.user.user_metadata?.username || '',
          phone_number: session.user.user_metadata?.phone || '',
          phone_country_code: session.user.user_metadata?.phone_country_code || '+44',
          outfit_style: session.user.user_metadata?.outfit_style || '',
          photo_url: session.user.user_metadata?.photo_url || '',
          gender: session.user.user_metadata?.gender || '',
          sizes: session.user.user_metadata?.sizes || {},
        });
      } else {
        setProfileData(profile);
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    uiLogger.info('Completing onboarding');

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error('No user session');

      // Mark onboarding as complete
      const { error } = await updateUserProfile(session.user.id, {
        onboarding_completed: true,
      });

      if (error) throw error;

      uiLogger.info('Onboarding completed successfully');
      
      // Navigate to completion animation
      router.replace('/(onboarding)/completed');
    } catch (error: any) {
      console.error('Error completing onboarding:', error);
      Alert.alert('Error', 'Failed to complete profile setup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const EditButton = ({ onPress }: { onPress: () => void }) => (
    <TouchableOpacity onPress={onPress} style={styles.editButton}>
      <Edit2 size={16} color="#8B5CF6" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8B5CF6" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.title}>Review Your Profile</Text>
          <TouchableOpacity onPress={handleComplete} disabled={isSubmitting}>
            <Check size={24} color="#8B5CF6" />
          </TouchableOpacity>
        </View>

        {/* Profile Picture */}
        <View style={styles.photoSection}>
          <View style={styles.photoContainer}>
            {profileData?.photo_url ? (
              <Image source={{ uri: profileData.photo_url }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>No photo</Text>
              </View>
            )}
          </View>
        </View>

        {/* Profile Details */}
        <View style={styles.detailsSection}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Name</Text>
            <Text style={styles.detailValue}>{profileData?.name || 'Not set'}</Text>
            <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple')} />
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Username</Text>
            <Text style={styles.detailValue}>@{profileData?.username || 'Not set'}</Text>
            <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple')} />
          </View>

          {profileData?.phone_number && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone</Text>
              <Text style={styles.detailValue}>
                {profileData.phone_country_code} {profileData.phone_number}
              </Text>
              <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple')} />
            </View>
          )}

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Password</Text>
            <Text style={styles.detailValue}>••••••••</Text>
            <EditButton onPress={() => router.push('/(onboarding)/password-creation')} />
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Style Preference</Text>
            <Text style={styles.detailValue}>{profileData?.outfit_style || 'Not set'}</Text>
            <EditButton onPress={() => router.push('/(onboarding)/profile-picture-style')} />
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Gender</Text>
            <Text style={styles.detailValue}>
              {profileData?.gender === 'male' ? 'Man' : 'Woman'}
            </Text>
            <EditButton onPress={() => router.push('/(onboarding)/size-preferences-simple')} />
          </View>

          {/* Sizes Section */}
          <View style={styles.sizesSection}>
            <View style={styles.sizeHeader}>
              <Text style={styles.detailLabel}>Your Sizes</Text>
              <EditButton onPress={() => router.push('/(onboarding)/size-preferences-simple')} />
            </View>
            
            <View style={styles.sizesContainer}>
              {profileData?.sizes && Object.keys(profileData.sizes).length > 0 ? (
                Object.entries(profileData.sizes).map(([item, size]) => (
                  <View key={item} style={styles.sizeRow}>
                    <Text style={styles.sizeItem}>{item}</Text>
                    <Text style={styles.sizeValue}>{size as string}</Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noSizesText}>No sizes set</Text>
              )}
            </View>
          </View>
        </View>

        {/* Complete Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={handleComplete}
          disabled={isSubmitting}
        >
          <Text style={styles.buttonText}>
            {isSubmitting ? 'Completing...' : 'Complete Profile'}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  photoSection: {
    alignItems: 'center',
    marginBottom: responsiveSize(32),
  },
  photoContainer: {
    width: responsiveSize(96),
    height: responsiveSize(96),
    borderRadius: responsiveSize(48),
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: responsiveSize(14),
    color: '#9CA3AF',
  },
  detailsSection: {
    marginBottom: responsiveSize(32),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: responsiveSize(12),
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  detailLabel: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    width: responsiveSize(100),
  },
  detailValue: {
    flex: 1,
    fontSize: responsiveSize(16),
    color: '#111827',
    fontWeight: '500',
  },
  editButton: {
    padding: responsiveSize(8),
  },
  sizesSection: {
    marginTop: responsiveSize(16),
  },
  sizeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: responsiveSize(12),
  },
  sizesContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: responsiveSize(12),
    padding: responsiveSize(16),
  },
  sizeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: responsiveSize(8),
  },
  sizeItem: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
  },
  sizeValue: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#111827',
  },
  noSizesText: {
    fontSize: responsiveSize(14),
    color: '#9CA3AF',
    textAlign: 'center',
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
  buttonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
});

