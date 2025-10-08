import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Pencil, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useOnboardingStore } from '../../lib/store';
import { supabase } from '../../lib/supabase';
import { responsiveSize } from '../../utils/screenUtils';

const STYLE_OPTIONS = [
  'Minimalist Chic',
  'Bohemian Free Spirit',
  'Classic Elegance',
  'Street Style Edge',
  'Romantic Feminine',
  'Modern Professional',
  'Vintage Inspired',
  'Sporty Casual',
  'Artistic Creative',
  'Luxury Fashion'
];

export default function ProfileSetupScreen() {
  const router = useRouter();
  const { userData, setUserData } = useOnboardingStore();
  
  const [selectedStyle, setSelectedStyle] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading profile:', error);
        return;
      }

      if (profile) {
        setProfileData(profile);
        setSelectedStyle(profile.outfit_style || '');
        setProfilePhoto(profile.photo_url || '');
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      console.log('📸 Starting image picker...');
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      console.log('📸 Launching image picker...');
      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('📸 Image picker result:', result);

      if (!result.canceled && result.assets[0]) {
        console.log('📸 Setting profile photo:', result.assets[0].uri);
        setProfilePhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera is required!');
        return;
      }

      // Launch camera
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setProfilePhoto(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Photo',
      'Choose how you want to add your profile photo',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' }
      ],
      { cancelable: true }
    );
  };

  const uploadPhotoToSupabase = async (photoUri: string): Promise<string | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Create a unique filename
      const fileExt = photoUri.split('.').pop() || 'jpg';
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Convert URI to blob for upload
      const response = await fetch(photoUri);
      const blob = await response.blob();

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(filePath, blob, {
          contentType: `image/${fileExt}`,
          upsert: true
        });

      if (error) {
        console.error('Upload error:', error);
        throw error;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      console.log('Photo uploaded successfully:', publicUrl);
      return publicUrl;
    } catch (error) {
      console.error('Error uploading photo:', error);
      return null;
    }
  };

  const handleSubmit = async () => {
    if (!selectedStyle) {
      Alert.alert('Style Required', 'Please select your style preference to continue.');
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert('Error', 'No authenticated user found');
        return;
      }

      let photoUrl = profilePhoto;
      
      // Upload photo to Supabase if it's a local file
      if (profilePhoto && profilePhoto.startsWith('file://')) {
        const uploadedUrl = await uploadPhotoToSupabase(profilePhoto);
        if (uploadedUrl) {
          photoUrl = uploadedUrl;
        }
      }

      // Update the profile in Supabase
      const { error } = await supabase
        .from('profiles')
        .update({
          outfit_style: selectedStyle,
          photo_url: photoUrl,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) {
        throw error;
      }

      // Update the store
      const profileData = {
        outfitStyle: selectedStyle,
        photo: photoUrl,
        onboardingCompleted: true,
      };
      
      setUserData(profileData);
      router.push('/(onboarding)/completed');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const EditButton = ({ onPress }: { onPress: () => void }) => (
    <TouchableOpacity
      onPress={onPress}
      style={styles.editButton}
    >
      <Pencil size={16} color="#8B5CF6" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile Setup</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting || !selectedStyle}
            style={styles.backButton}
          >
            <Check size={20} color={selectedStyle ? "#8B5CF6" : "#9CA3AF"} />
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8B5CF6" />
            <Text style={styles.loadingText}>Loading profile...</Text>
          </View>
        ) : (
          <>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
          {/* Profile Photo Section */}
          <View style={styles.photoSection}>
            <TouchableOpacity
              onPress={showImageOptions}
              style={styles.photoContainer}
            >
              <View style={styles.photoCircle}>
                {profilePhoto ? (
                  <Image
                    source={{ uri: profilePhoto }}
                    style={styles.photo}
                    resizeMode="cover"
                  />
                ) : (
                  <Camera size={32} color="#9CA3AF" />
                )}
              </View>
            </TouchableOpacity>
            <Text style={styles.photoLabel}>
              {profilePhoto ? 'Tap to change photo' : 'Add Profile Photo'}
            </Text>
          </View>

          {/* Profile Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Profile Summary</Text>
            
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Name</Text>
              <Text style={styles.summaryValue}>{profileData?.name || 'Not set'}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple?returnTo=profile-setup')} />
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Username</Text>
              <Text style={styles.summaryValue}>@{profileData?.username || 'Not set'}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple?returnTo=profile-setup')} />
            </View>

            {profileData?.phone_number && (
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Phone</Text>
                <Text style={styles.summaryValue}>
                  {profileData?.phone_country_code || '+44'} {profileData?.phone_number}
                </Text>
                <EditButton onPress={() => router.push('/(onboarding)/personal-info-simple?returnTo=profile-setup')} />
              </View>
            )}

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Password</Text>
              <Text style={styles.summaryValue}>••••••••</Text>
              <EditButton onPress={() => router.push('/(onboarding)/password-creation?returnTo=profile-setup')} />
            </View>

            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Gender</Text>
              <Text style={styles.summaryValue}>{profileData?.gender || 'Not set'}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/size-preferences-simple?returnTo=profile-setup')} />
            </View>

            {profileData?.sizes && Object.keys(profileData.sizes).length > 0 && (
              <View style={styles.sizesContainer}>
                <View style={styles.sizesHeader}>
                  <Text style={styles.summaryLabel}>Your Sizes</Text>
                  <TouchableOpacity
                    onPress={() => router.push('/(onboarding)/size-preferences-simple?returnTo=profile-setup')}
                    style={styles.editButton}
                  >
                    <Pencil size={16} color="#8B5CF6" />
                  </TouchableOpacity>
                </View>
                <View style={styles.sizesBox}>
                  {Object.entries(profileData.sizes).slice(0, 3).map(([item, size]) => (
                    <View key={item} style={styles.sizeRow}>
                      <Text style={styles.sizeItem}>{item}</Text>
                      <Text style={styles.sizeValue}>{size}</Text>
                    </View>
                  ))}
                  {Object.keys(profileData.sizes).length > 3 && (
                    <Text style={styles.moreSizes}>
                      +{Object.keys(profileData.sizes).length - 3} more sizes
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Style Preference */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Style Preference</Text>
            <Text style={styles.sectionSubtitle}>
              Choose the style that best represents your fashion taste
            </Text>
            
            <View style={styles.styleOptions}>
              {STYLE_OPTIONS.map((style) => (
                <TouchableOpacity
                  key={style}
                  onPress={() => setSelectedStyle(style)}
                  style={[
                    styles.styleOption,
                    selectedStyle === style ? styles.styleOptionSelected : styles.styleOptionDefault
                  ]}
                >
                  <View style={styles.styleOptionContent}>
                    <Text style={[
                      styles.styleOptionText,
                      selectedStyle === style ? styles.styleOptionTextSelected : styles.styleOptionTextDefault
                    ]}>
                      {style}
                    </Text>
                    {selectedStyle === style && (
                      <Check size={20} color="#8B5CF6" />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
            </ScrollView>

            {/* Bottom Button */}
            <View style={styles.bottomContainer}>
              <TouchableOpacity
                onPress={handleSubmit}
                disabled={isSubmitting || !selectedStyle}
                style={[
                  styles.bottomButton,
                  selectedStyle ? styles.bottomButtonActive : styles.bottomButtonInactive,
                  isSubmitting && styles.bottomButtonDisabled
                ]}
              >
                <Text style={[
                  styles.bottomButtonText,
                  selectedStyle ? styles.bottomButtonTextActive : styles.bottomButtonTextInactive
                ]}>
                  {isSubmitting ? 'Completing...' : 'Complete Profile'}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveSize(24),
    paddingVertical: responsiveSize(16),
  },
  backButton: {
    padding: responsiveSize(8),
  },
  headerTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '500',
    color: '#111827',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: responsiveSize(24),
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: responsiveSize(32),
  },
  photoContainer: {
    position: 'relative',
  },
  photoCircle: {
    width: responsiveSize(96),
    height: responsiveSize(96),
    borderRadius: responsiveSize(48),
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoLabel: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    marginTop: responsiveSize(8),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: responsiveSize(16),
    color: '#6B7280',
    marginTop: responsiveSize(16),
  },
  section: {
    marginBottom: responsiveSize(32),
  },
  sectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '500',
    color: '#111827',
    marginBottom: responsiveSize(16),
  },
  sectionSubtitle: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    marginBottom: responsiveSize(16),
  },
  summaryItem: {
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingBottom: responsiveSize(12),
    marginBottom: responsiveSize(16),
    position: 'relative',
  },
  summaryLabel: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
  },
  summaryValue: {
    fontSize: responsiveSize(16),
    fontWeight: '500',
    color: '#111827',
    marginTop: responsiveSize(4),
    paddingRight: responsiveSize(32),
  },
  editButton: {
    position: 'absolute',
    right: 0,
    top: '50%',
    padding: responsiveSize(8),
    transform: [{ translateY: -responsiveSize(16) }],
  },
  sizesContainer: {
    marginBottom: responsiveSize(16),
  },
  sizesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: responsiveSize(8),
  },
  sizesBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: responsiveSize(8),
    padding: responsiveSize(12),
  },
  sizeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveSize(8),
  },
  sizeItem: {
    fontSize: responsiveSize(14),
    color: '#4B5563',
  },
  sizeValue: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#111827',
  },
  moreSizes: {
    fontSize: responsiveSize(12),
    color: '#6B7280',
    textAlign: 'center',
    marginTop: responsiveSize(4),
  },
  styleOptions: {
    gap: responsiveSize(12),
  },
  styleOption: {
    padding: responsiveSize(16),
    borderRadius: responsiveSize(8),
    borderWidth: 2,
  },
  styleOptionDefault: {
    borderColor: '#E5E7EB',
    backgroundColor: '#ffffff',
  },
  styleOptionSelected: {
    borderColor: '#8B5CF6',
    backgroundColor: '#F3F4F6',
  },
  styleOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  styleOptionText: {
    fontWeight: '500',
  },
  styleOptionTextDefault: {
    color: '#111827',
  },
  styleOptionTextSelected: {
    color: '#7C3AED',
  },
  bottomContainer: {
    padding: responsiveSize(16),
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  bottomButton: {
    paddingVertical: responsiveSize(12),
    borderRadius: responsiveSize(8),
    alignItems: 'center',
  },
  bottomButtonActive: {
    backgroundColor: '#8B5CF6',
  },
  bottomButtonInactive: {
    backgroundColor: '#E5E7EB',
  },
  bottomButtonDisabled: {
    opacity: 0.5,
  },
  bottomButtonText: {
    fontWeight: '500',
    fontSize: responsiveSize(16),
  },
  bottomButtonTextActive: {
    color: '#ffffff',
  },
  bottomButtonTextInactive: {
    color: '#9CA3AF',
  },
});
