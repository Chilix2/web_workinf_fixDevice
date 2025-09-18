import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Video } from 'expo-av';
import { Image } from 'expo-image';
import { Camera, Upload, X } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

interface MediaUploaderProps {
  onMediaSelected: (media: { uri: string; type: 'image' | 'video' }) => void;
  onCancel?: () => void;
}

const MediaUploader: React.FC<MediaUploaderProps> = ({ onMediaSelected, onCancel }) => {
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; type: 'image' | 'video' } | null>(null);

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Sorry, we need camera roll permissions to upload media!');
        return false;
      }
    }
    return true;
  };

  const pickFromGallery = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [9, 16], // Vertical aspect ratio for social media
        quality: 0.8,
        videoQuality: ImagePicker.VideoQuality.Medium,
        videoMaxDuration: 60, // 60 seconds max for fashion videos
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mediaType = asset.type === 'video' ? 'video' : 'image';
        const media = { uri: asset.uri, type: mediaType };
        
        setSelectedMedia(media);
        onMediaSelected(media);
      }
    } catch (error) {
      console.error('Error picking media:', error);
      Alert.alert('Error', 'Failed to pick media. Please try again.');
    }
  };

  const takePhoto = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    // Request camera permissions
    const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
    if (cameraPermission.status !== 'granted') {
      Alert.alert('Permission Required', 'Sorry, we need camera permissions to take photos!');
      return;
    }

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.8,
        videoQuality: ImagePicker.VideoQuality.Medium,
        videoMaxDuration: 60,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const mediaType = asset.type === 'video' ? 'video' : 'image';
        const media = { uri: asset.uri, type: mediaType };
        
        setSelectedMedia(media);
        onMediaSelected(media);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const clearSelection = () => {
    setSelectedMedia(null);
    onCancel?.();
  };

  return (
    <View style={styles.container}>
      {selectedMedia ? (
        <View style={styles.previewContainer}>
          <View style={styles.mediaContainer}>
            {selectedMedia.type === 'video' ? (
              <Video
                source={{ uri: selectedMedia.uri }}
                style={styles.previewMedia}
                shouldPlay={false}
                isLooping={true}
                isMuted={true}
                useNativeControls={true}
                resizeMode="cover"
              />
            ) : (
              <Image
                source={{ uri: selectedMedia.uri }}
                style={styles.previewMedia}
                contentFit="cover"
              />
            )}
            <TouchableOpacity style={styles.clearButton} onPress={clearSelection}>
              <X size={20} color="white" />
            </TouchableOpacity>
          </View>
          <Text style={styles.previewText}>
            {selectedMedia.type === 'video' ? 'Video selected' : 'Image selected'}
          </Text>
        </View>
      ) : (
        <View style={styles.uploadOptions}>
          <Text style={styles.title}>Add Media to Your Post</Text>
          <Text style={styles.subtitle}>Share your fashion moment</Text>
          
          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.uploadButton} onPress={pickFromGallery}>
              <Upload size={24} color={activeTheme.colors.primary} />
              <Text style={styles.buttonText}>Choose from Gallery</Text>
              <Text style={styles.buttonSubtext}>Photos & Videos</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.uploadButton} onPress={takePhoto}>
              <Camera size={24} color={activeTheme.colors.primary} />
              <Text style={styles.buttonText}>Take Photo/Video</Text>
              <Text style={styles.buttonSubtext}>Camera</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.supportedFormats}>
            <Text style={styles.formatTitle}>Supported Formats:</Text>
            <Text style={styles.formatText}>• Images: JPG, PNG, HEIC</Text>
            <Text style={styles.formatText}>• Videos: MP4, MOV (max 60s)</Text>
            <Text style={styles.formatText}>• Max size: 50MB</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  uploadOptions: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: activeTheme.colors.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: activeTheme.colors.textSecondary,
    marginBottom: 40,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  uploadButton: {
    backgroundColor: activeTheme.colors.card,
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: activeTheme.colors.border,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginTop: 8,
  },
  buttonSubtext: {
    fontSize: 14,
    color: activeTheme.colors.textSecondary,
    marginTop: 4,
  },
  supportedFormats: {
    marginTop: 40,
    padding: 16,
    backgroundColor: activeTheme.colors.card,
    borderRadius: 8,
    width: '100%',
  },
  formatTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 8,
  },
  formatText: {
    fontSize: 12,
    color: activeTheme.colors.textSecondary,
    marginBottom: 4,
  },
  previewContainer: {
    flex: 1,
    padding: 20,
  },
  mediaContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
  },
  previewMedia: {
    width: '100%',
    aspectRatio: 9 / 16,
  },
  clearButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    fontSize: 16,
    color: activeTheme.colors.text,
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '500',
  },
});

export default MediaUploader;
