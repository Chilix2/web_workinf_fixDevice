import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Pencil, Camera } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import { useOnboardingStore } from '../../lib/store';
import { supabase } from '../../lib/supabase';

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
  
  const [selectedStyle, setSelectedStyle] = useState(userData.outfitStyle || '');
  const [profilePhoto, setProfilePhoto] = useState(userData.photo || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pickImage = async () => {
    // Request permission
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'Permission to access camera roll is required!');
      return;
    }

    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setProfilePhoto(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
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
  };

  const showImageOptions = () => {
    Alert.alert(
      'Select Photo',
      'Choose how you want to add your profile photo',
      [
        { text: 'Camera', onPress: takePhoto },
        { text: 'Photo Library', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const uploadPhotoToSupabase = async (photoUri: string): Promise<string | null> => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      // Create a unique filename
      const fileExt = photoUri.split('.').pop();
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

      if (error) throw error;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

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
      let photoUrl = profilePhoto;
      
      // Upload photo to Supabase if it's a local file
      if (profilePhoto && profilePhoto.startsWith('file://')) {
        const uploadedUrl = await uploadPhotoToSupabase(profilePhoto);
        if (uploadedUrl) {
          photoUrl = uploadedUrl;
        }
      }

      const profileData = {
        outfitStyle: selectedStyle,
        photo: photoUrl,
      };
      
      setUserData(profileData);
      router.push('/(onboarding)/completed');
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const EditButton = ({ onPress }: { onPress: () => void }) => (
    <TouchableOpacity
      onPress={onPress}
      className="absolute right-0 top-1/2 -translate-y-1/2 p-2"
    >
      <Pencil size={16} color="#8B5CF6" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4">
          <TouchableOpacity
            onPress={() => router.back()}
            className="p-2"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-medium text-gray-900">Profile Setup</Text>
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting || !selectedStyle}
            className="p-2"
          >
            <Check size={20} color={selectedStyle ? "#8B5CF6" : "#9CA3AF"} />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-6">
          {/* Profile Photo Section */}
          <View className="items-center mb-8">
            <TouchableOpacity
              onPress={showImageOptions}
              className="relative"
            >
              <View className="w-24 h-24 rounded-full bg-gray-200 items-center justify-center overflow-hidden">
                {profilePhoto ? (
                  <Image
                    source={{ uri: profilePhoto }}
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Camera size={32} color="#9CA3AF" />
                )}
              </View>
              <View className="absolute -bottom-1 -right-1 w-8 h-8 bg-purple-500 rounded-full items-center justify-center">
                <Camera size={16} color="white" />
              </View>
            </TouchableOpacity>
            <Text className="text-sm text-gray-500 mt-2">Add Profile Photo</Text>
          </View>

          {/* Profile Summary */}
          <View className="space-y-4 mb-8">
            <Text className="text-lg font-medium text-gray-900">Profile Summary</Text>
            
            <View className="border-b border-gray-200 pb-3 relative">
              <Text className="text-sm text-gray-500">Name</Text>
              <Text className="text-base font-medium mt-1 pr-8">{userData.fullName}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/personal-info')} />
            </View>

            <View className="border-b border-gray-200 pb-3 relative">
              <Text className="text-sm text-gray-500">Username</Text>
              <Text className="text-base font-medium mt-1 pr-8">@{userData.username}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/personal-info')} />
            </View>

            {userData.phoneNumber && (
              <View className="border-b border-gray-200 pb-3 relative">
                <Text className="text-sm text-gray-500">Phone</Text>
                <Text className="text-base font-medium mt-1 pr-8">
                  {userData.phoneCountryCode} {userData.phoneNumber}
                </Text>
                <EditButton onPress={() => router.push('/(onboarding)/personal-info')} />
              </View>
            )}

            <View className="border-b border-gray-200 pb-3 relative">
              <Text className="text-sm text-gray-500">Password</Text>
              <Text className="text-base font-medium mt-1 pr-8">••••••••</Text>
              <EditButton onPress={() => router.push('/(onboarding)/password-creation')} />
            </View>

            <View className="border-b border-gray-200 pb-3 relative">
              <Text className="text-sm text-gray-500">Gender</Text>
              <Text className="text-base font-medium mt-1 pr-8">{userData.gender}</Text>
              <EditButton onPress={() => router.push('/(onboarding)/size-preferences')} />
            </View>

            {userData.sizes && Object.keys(userData.sizes).length > 0 && (
              <View className="space-y-2 relative">
                <View className="flex-row items-center justify-between">
                  <Text className="text-sm text-gray-500">Your Sizes</Text>
                  <TouchableOpacity
                    onPress={() => router.push('/(onboarding)/size-preferences')}
                    className="p-2"
                  >
                    <Pencil size={16} color="#8B5CF6" />
                  </TouchableOpacity>
                </View>
                <View className="bg-gray-50 rounded-lg p-3 space-y-2">
                  {Object.entries(userData.sizes).slice(0, 3).map(([item, size]) => (
                    <View key={item} className="flex-row justify-between">
                      <Text className="text-sm text-gray-600">{item}</Text>
                      <Text className="text-sm font-medium text-gray-900">{size}</Text>
                    </View>
                  ))}
                  {Object.keys(userData.sizes).length > 3 && (
                    <Text className="text-xs text-gray-500 text-center">
                      +{Object.keys(userData.sizes).length - 3} more sizes
                    </Text>
                  )}
                </View>
              </View>
            )}
          </View>

          {/* Style Preference */}
          <View className="space-y-4 mb-8">
            <Text className="text-lg font-medium text-gray-900">Style Preference</Text>
            <Text className="text-sm text-gray-500">
              Choose the style that best represents your fashion taste
            </Text>
            
            <View className="space-y-3">
              {STYLE_OPTIONS.map((style) => (
                <TouchableOpacity
                  key={style}
                  onPress={() => setSelectedStyle(style)}
                  className={`p-4 rounded-lg border-2 ${
                    selectedStyle === style
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 bg-white'
                  }`}
                >
                  <View className="flex-row items-center justify-between">
                    <Text className={`font-medium ${
                      selectedStyle === style ? 'text-purple-700' : 'text-gray-900'
                    }`}>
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
        <View className="p-4 bg-white border-t border-gray-200">
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting || !selectedStyle}
            className={`py-3 rounded-md items-center ${
              selectedStyle ? 'bg-purple-500' : 'bg-gray-200'
            } ${isSubmitting ? 'opacity-50' : ''}`}
          >
            <Text className={`font-medium text-base ${
              selectedStyle ? 'text-white' : 'text-gray-400'
            }`}>
              {isSubmitting ? 'Completing...' : 'Complete Profile'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
