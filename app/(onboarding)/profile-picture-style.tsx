import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Camera, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { updateUserProfile } from '../../lib/auth';
import { supabase } from '../../lib/supabase';
import { responsiveSize } from '../../utils/screenUtils';
import { uiLogger } from '../../utils/logger';

// Dresscode options with image URLs (using Unsplash for free images)
const OUTFIT_STYLES_FEMALE = [
  { 
    id: 'casual', 
    name: 'Casual', 
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'business-casual', 
    name: 'Business Casual', 
    image: 'https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'formal-business', 
    name: 'Formal Business', 
    image: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'urban-streetwear', 
    name: 'Urban Streetwear', 
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'elegant', 
    name: 'Elegant', 
    image: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'vintage', 
    name: 'Vintage/Bohemian', 
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'minimalist', 
    name: 'Minimalist', 
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'athleisure', 
    name: 'Athleisure', 
    image: 'https://images.unsplash.com/photo-1518459031867-a89b944bffe4?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'event-party', 
    name: 'Event/Party', 
    image: 'https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=400&fit=crop',
    selected: false 
  },
];

const OUTFIT_STYLES_MALE = [
  { 
    id: 'casual', 
    name: 'Casual', 
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'business-casual', 
    name: 'Business Casual', 
    image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'formal-business', 
    name: 'Formal Business', 
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'urban-streetwear', 
    name: 'Urban Streetwear', 
    image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'smart-casual', 
    name: 'Smart Casual', 
    image: 'https://images.unsplash.com/photo-1488161628813-04466f872be2?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'vintage', 
    name: 'Vintage', 
    image: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'minimalist', 
    name: 'Minimalist', 
    image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'athleisure', 
    name: 'Athleisure', 
    image: 'https://images.unsplash.com/photo-1483721310020-03333e577078?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'preppy', 
    name: 'Preppy', 
    image: 'https://images.unsplash.com/photo-1493146852326-2d9d3d3f1b80?w=400&h=400&fit=crop',
    selected: false 
  },
  { 
    id: 'event-party', 
    name: 'Event/Party', 
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    selected: false 
  },
];

export default function ProfilePictureStyleScreen() {
  const router = useRouter();
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [photoUri, setPhotoUri] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [outfitStyles, setOutfitStyles] = useState(OUTFIT_STYLES_FEMALE);

  useEffect(() => {
    loadUserGender();
  }, []);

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
        setOutfitStyles(profile.gender === 'male' ? OUTFIT_STYLES_MALE : OUTFIT_STYLES_FEMALE);
      }
    } catch (error) {
      console.error('Error loading user gender:', error);
    }
  };

  const isFormComplete = selectedStyles.length > 0;

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera roll permissions to select a profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      uiLogger.info('Profile picture selected', { uri: result.assets[0].uri });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need camera permissions to take a profile picture.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
      uiLogger.info('Profile picture taken', { uri: result.assets[0].uri });
    }
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Profile Picture',
      'Choose from where you want to select an image',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Gallery', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const toggleStyle = (styleId: string) => {
    setSelectedStyles(prev => {
      if (prev.includes(styleId)) {
        return prev.filter(id => id !== styleId);
      } else {
        return [...prev, styleId];
      }
    });
  };

  const handleSubmit = async () => {
    if (!isFormComplete) {
      Alert.alert('Incomplete', 'Please select at least one style preference.');
      return;
    }

    setIsSubmitting(true);
    uiLogger.info('Submitting profile picture and styles', { selectedStyles, hasPhoto: !!photoUri });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.user) {
        throw new Error('No session found');
      }

      const { error } = await updateUserProfile(session.user.id, {
        outfit_style: selectedStyles.join(', '),
        photo_url: photoUri, // In production, this would be the uploaded URL
      });

      if (error) throw error;

      uiLogger.info('Profile picture and style updated successfully');
      router.push('/(onboarding)/profile-review');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.title}>Design Your Profile</Text>
        <TouchableOpacity 
          onPress={handleSubmit} 
          disabled={!isFormComplete || isSubmitting}
          style={styles.checkButton}
        >
          <Check size={24} color={isFormComplete ? "#8B5CF6" : "#D1D5DB"} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Profile Picture Section */}
        <View style={styles.photoSection}>
          <Text style={styles.sectionTitle}>Profile Picture <Text style={styles.optionalText}>(Optional)</Text></Text>
          <TouchableOpacity onPress={showImageOptions} style={styles.photoContainer}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Camera size={40} color="#9CA3AF" />
                <Text style={styles.photoPlaceholderText}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>
          
          <TouchableOpacity onPress={showImageOptions} style={styles.changePhotoButton}>
            <Text style={styles.changePhotoText}>
              {photoUri ? 'Change profile photo' : 'Add profile photo'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Dresscode Section */}
        <View style={styles.styleSection}>
          <Text style={styles.sectionTitle}>What's your Dresscode?</Text>
          <Text style={styles.sectionSubtitle}>Select one or more styles that match your fashion preference</Text>
          
          <View style={styles.stylesGrid}>
            {outfitStyles.map((style) => (
              <TouchableOpacity
                key={style.id}
                style={[
                  styles.styleCard,
                  selectedStyles.includes(style.id) && styles.styleCardSelected
                ]}
                onPress={() => toggleStyle(style.id)}
              >
                <Image source={{ uri: style.image }} style={styles.styleImage} />
                <View style={styles.styleOverlay}>
                  <Text style={[
                    styles.styleName,
                    selectedStyles.includes(style.id) && styles.styleNameSelected
                  ]}>
                    {style.name}
                  </Text>
                  {selectedStyles.includes(style.id) && (
                    <View style={styles.checkMark}>
                      <Check size={16} color="#FFFFFF" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Continue Button */}
        <TouchableOpacity
          style={[styles.button, !isFormComplete && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={!isFormComplete || isSubmitting}
        >
          <Text style={styles.buttonText}>
            {isSubmitting ? 'Saving...' : 'Continue'}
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
  checkButton: {
    padding: responsiveSize(4),
  },
  title: {
    fontSize: responsiveSize(20),
    fontWeight: '600',
    color: '#111827',
  },
  scrollContent: {
    paddingHorizontal: responsiveSize(20),
    paddingTop: responsiveSize(24),
    paddingBottom: responsiveSize(40),
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: responsiveSize(32),
  },
  sectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: '#374151',
    marginBottom: responsiveSize(16),
    alignSelf: 'flex-start',
  },
  sectionSubtitle: {
    fontSize: responsiveSize(14),
    color: '#6B7280',
    marginBottom: responsiveSize(16),
    alignSelf: 'flex-start',
  },
  photoContainer: {
    width: responsiveSize(120),
    height: responsiveSize(120),
    borderRadius: responsiveSize(60),
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: responsiveSize(12),
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    alignItems: 'center',
  },
  photoPlaceholderText: {
    marginTop: responsiveSize(8),
    fontSize: responsiveSize(14),
    color: '#9CA3AF',
  },
  changePhotoButton: {
    paddingVertical: responsiveSize(8),
  },
  changePhotoText: {
    color: '#8B5CF6',
    fontSize: responsiveSize(14),
    fontWeight: '500',
  },
  styleSection: {
    marginBottom: responsiveSize(32),
  },
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -responsiveSize(6),
  },
  styleCard: {
    width: '48%',
    aspectRatio: 1,
    marginHorizontal: '1%',
    marginBottom: responsiveSize(12),
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  styleCardSelected: {
    borderColor: '#8B5CF6',
  },
  styleImage: {
    width: '100%',
    height: '100%',
  },
  styleOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingVertical: responsiveSize(8),
    paddingHorizontal: responsiveSize(12),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  styleName: {
    color: '#FFFFFF',
    fontSize: responsiveSize(14),
    fontWeight: '500',
  },
  styleNameSelected: {
    fontWeight: '600',
  },
  checkMark: {
    width: responsiveSize(24),
    height: responsiveSize(24),
    borderRadius: responsiveSize(12),
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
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
    backgroundColor: '#D1D5DB',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: responsiveSize(16),
    fontWeight: '600',
  },
  optionalText: {
    fontSize: responsiveSize(14),
    color: '#9CA3AF',
    fontWeight: '400',
  },
});
