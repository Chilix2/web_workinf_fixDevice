import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
  Alert,
  Dimensions,
} from 'react-native';
import { X, Camera, Image as ImageIcon, Type, Settings, Home } from 'lucide-react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { activeTheme } from '../../constants/themes';
import { isSmallScreen } from '../../utils/screenUtils';
import { StorySettings, StoryUpload as StoryUploadType } from '../../types/story';
import { useStoryStore } from '../../store/storyStoreContext';

const { width, height } = Dimensions.get('window');

const StoryUploadEnhanced: React.FC = () => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [textOverlay, setTextOverlay] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [storySettings, setStorySettings] = useState<StorySettings>({
    whoCanSee: 'followers',
    allowReplies: true,
    allowSharing: true,
    hideViewCount: false,
  });

  const { addStory } = useStoryStore();

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera roll permissions to upload stories.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedMedia(result.assets[0].uri);
      setMediaType(result.assets[0].type === 'video' ? 'video' : 'image');
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please grant camera permissions to take photos.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [9, 16],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setSelectedMedia(result.assets[0].uri);
      setMediaType(result.assets[0].type === 'video' ? 'video' : 'image');
    }
  };

  const uploadStory = () => {
    if (!selectedMedia) {
      Alert.alert('No media selected', 'Please select an image or video first.');
      return;
    }

    const storyUpload: StoryUploadType = {
      mediaUri: selectedMedia,
      mediaType,
      textOverlay: textOverlay.trim() || undefined,
      settings: storySettings,
    };

    addStory(storyUpload, 'current-user-id'); // Replace with actual user ID
    
    // Reset state
    setSelectedMedia(null);
    setTextOverlay('');
    setShowTextInput(false);
    setShowSettings(false);
    
    Alert.alert('Story uploaded!', 'Your story has been shared successfully.');
    goToHome();
  };

  const resetUpload = () => {
    setSelectedMedia(null);
    setTextOverlay('');
    setShowTextInput(false);
    setShowSettings(false);
  };

  const goToHome = () => {
    router.replace('/(tabs)/home');
  };

  const handleClose = () => {
    resetUpload();
    router.back();
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
          <X size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Story</Text>
        <TouchableOpacity 
          onPress={() => setShowSettings(true)} 
          style={styles.settingsButton}
        >
          <Settings size={24} color="white" />
        </TouchableOpacity>
      </View>

      {selectedMedia ? (
        /* Preview Mode */
        <View style={styles.previewContainer}>
          <Image
            source={{ uri: selectedMedia }}
            style={styles.previewImage}
            contentFit="cover"
          />
          
          {/* Text Overlay */}
          {textOverlay && (
            <View style={styles.textOverlayContainer}>
              <Text style={styles.textOverlay}>{textOverlay}</Text>
            </View>
          )}

          {/* Controls */}
          <View style={styles.previewControls}>
            <TouchableOpacity 
              onPress={() => setShowTextInput(true)}
              style={styles.controlButton}
            >
              <Type size={24} color="white" />
            </TouchableOpacity>
            
            <TouchableOpacity onPress={resetUpload} style={styles.controlButton}>
              <X size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Upload Button */}
          <TouchableOpacity onPress={uploadStory} style={styles.uploadButton}>
            <LinearGradient
              colors={['#4ED8CF', '#6A0DAD']}
              style={styles.uploadButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.uploadButtonText}>Share Story</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        /* Selection Mode */
        <View style={styles.selectionContainer}>
          <TouchableOpacity onPress={takePhoto} style={styles.optionButton}>
            <LinearGradient
              colors={['#4ED8CF', '#6A0DAD']}
              style={styles.optionButtonGradient}
            >
              <Camera size={32} color="white" />
              <Text style={styles.optionButtonText}>Take Photo</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={pickImage} style={styles.optionButton}>
            <LinearGradient
              colors={['#6A0DAD', '#4ED8CF']}
              style={styles.optionButtonGradient}
            >
              <ImageIcon size={32} color="white" />
              <Text style={styles.optionButtonText}>Choose from Library</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}

      {/* Home Button - Circular design matching tab navigation */}
      <View style={[styles.homeButtonContainer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity 
          style={styles.homeButton}
          onPress={goToHome}
        >
          <Home size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Text Input Modal */}
      <Modal visible={showTextInput} transparent animationType="slide">
        <View style={styles.textInputModal}>
          <View style={styles.textInputContainer}>
            <Text style={styles.textInputTitle}>Add Text</Text>
            <TextInput
              style={styles.textInput}
              value={textOverlay}
              onChangeText={setTextOverlay}
              placeholder="Enter your text..."
              placeholderTextColor="rgba(255,255,255,0.5)"
              multiline
              autoFocus
            />
            <View style={styles.textInputButtons}>
              <TouchableOpacity 
                onPress={() => setShowTextInput(false)}
                style={[styles.textInputButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setShowTextInput(false)}
                style={[styles.textInputButton, styles.confirmButton]}
              >
                <Text style={styles.confirmButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Settings Modal */}
      <Modal visible={showSettings} transparent animationType="slide">
        <View style={styles.settingsModal}>
          <View style={styles.settingsContainer}>
            <Text style={styles.settingsTitle}>Story Settings</Text>
            
            <View style={styles.settingItem}>
              <Text style={styles.settingLabel}>Who can see your story</Text>
              <View style={styles.settingOptions}>
                {(['everyone', 'followers', 'close_friends'] as const).map((option) => (
                  <TouchableOpacity
                    key={option}
                    onPress={() => setStorySettings(prev => ({ ...prev, whoCanSee: option }))}
                    style={[
                      styles.settingOption,
                      storySettings.whoCanSee === option && styles.selectedOption
                    ]}
                  >
                    <Text style={[
                      styles.settingOptionText,
                      storySettings.whoCanSee === option && styles.selectedOptionText
                    ]}>
                      {option.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.settingButtons}>
              <TouchableOpacity 
                onPress={() => setShowSettings(false)}
                style={[styles.settingButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => setShowSettings(false)}
                style={[styles.settingButton, styles.confirmButton]}
              >
                <Text style={styles.confirmButtonText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  closeButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  settingsButton: {
    padding: 8,
  },
  selectionContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    gap: 30,
  },
  optionButton: {
    width: '100%',
    height: 120,
  },
  optionButtonGradient: {
    flex: 1,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  optionButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  previewContainer: {
    flex: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  textOverlayContainer: {
    position: 'absolute',
    top: '40%',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  textOverlay: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  previewControls: {
    position: 'absolute',
    top: 100,
    right: 20,
    gap: 15,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadButton: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
  },
  uploadButtonGradient: {
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  textInputModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInputContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  textInputTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 15,
    textAlign: 'center',
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    color: 'white',
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  textInputButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  textInputButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  confirmButton: {
    backgroundColor: activeTheme.colors.primary,
  },
  cancelButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  confirmButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  settingsModal: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  settingsContainer: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
  },
  settingItem: {
    marginBottom: 20,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: 'white',
    marginBottom: 10,
  },
  settingOptions: {
    gap: 8,
  },
  settingOption: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedOption: {
    backgroundColor: activeTheme.colors.primary,
  },
  settingOptionText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  selectedOptionText: {
    color: 'white',
    fontWeight: '500',
  },
  settingButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  settingButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  homeButtonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingVertical: 15,
    alignItems: 'center',
  },
  homeButton: {
    width: isSmallScreen ? 48 : 56,
    height: isSmallScreen ? 48 : 56,
    borderRadius: isSmallScreen ? 24 : 28,
    backgroundColor: '#8B5CF6',
    borderWidth: 2,
    borderColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});

export default StoryUploadEnhanced;

