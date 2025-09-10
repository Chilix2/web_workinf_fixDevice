import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  TextInput, 
  Dimensions,
  Alert,
  Platform
} from 'react-native';
import { 
  X, 
  Type, 
  Smile, 
  Sticker, 
  Send, 
  ArrowLeft,
  Palette,
  AlignCenter,
  AlignLeft,
  AlignRight
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
// TODO: Replace expo-av with expo-video when migrating to SDK 54+
import { Video, ResizeMode } from 'expo-av';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { activeTheme } from '../../constants/themes';

const { width, height } = Dimensions.get('window');

const TEXT_COLORS = ['#FFFFFF', '#000000', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD'];
const TEXT_ALIGNMENTS = ['left', 'center', 'right'] as const;

export default function StoryPreview() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams();
  const videoRef = useRef<Video>(null);
  
  const [textOverlay, setTextOverlay] = useState('');
  const [showTextTools, setShowTextTools] = useState(false);
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [textAlignment, setTextAlignment] = useState<'left' | 'center' | 'right'>('center');
  const [isPosting, setIsPosting] = useState(false);

  const { mediaUri, mediaType, width: mediaWidth, height: mediaHeight, duration } = params;

  const handleBack = () => {
    router.back();
  };

  const handlePostStory = async () => {
    setIsPosting(true);
    
    // Mock posting process
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Story data processed for MVP

      Alert.alert(
        'Story Posted!',
        'Your story has been shared successfully.',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back to home or stories
              router.replace('/(tabs)/home');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to post story. Please try again.');
    } finally {
      setIsPosting(false);
    }
  };

  const toggleTextTools = () => {
    setShowTextTools(!showTextTools);
  };

  const renderMedia = () => {
    if (mediaType === 'video') {
      return (
        <Video
          ref={videoRef}
          source={{ uri: mediaUri as string }}
          style={styles.media}
          shouldPlay={true}
          isLooping={true}
          isMuted={false}
          resizeMode={ResizeMode.COVER}
          useNativeControls={false}
        />
      );
    }

    return (
      <Image
        source={{ uri: mediaUri as string }}
        style={styles.media}
        contentFit="cover"
        transition={300}
      />
    );
  };

  const getTextAlignmentIcon = () => {
    switch (textAlignment) {
      case 'left':
        return <AlignLeft size={20} color="white" />;
      case 'right':
        return <AlignRight size={20} color="white" />;
      default:
        return <AlignCenter size={20} color="white" />;
    }
  };

  const cycleTextAlignment = () => {
    const currentIndex = TEXT_ALIGNMENTS.indexOf(textAlignment);
    const nextIndex = (currentIndex + 1) % TEXT_ALIGNMENTS.length;
    setTextAlignment(TEXT_ALIGNMENTS[nextIndex]);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Media Background */}
      <View style={styles.mediaContainer}>
        {renderMedia()}
        
        {/* Dark overlay for better text visibility */}
        <LinearGradient
          colors={['rgba(0,0,0,0.3)', 'transparent', 'rgba(0,0,0,0.3)']}
          style={StyleSheet.absoluteFill}
        />
      </View>

      {/* Text Overlay */}
      {textOverlay.length > 0 && (
        <View style={[styles.textOverlayContainer, { textAlign: textAlignment }]}>
          <Text 
            style={[
              styles.textOverlay, 
              { 
                color: textColor,
                textAlign: textAlignment,
              }
            ]}
          >
            {textOverlay}
          </Text>
        </View>
      )}

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.headerButton}>
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Preview</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Bottom Controls */}
      <View style={[styles.bottomControls, { paddingBottom: insets.bottom + 20 }]}>
        {/* Text Input */}
        <View style={styles.textInputContainer}>
          <TextInput
            style={styles.textInput}
            placeholder="Add text to your story..."
            placeholderTextColor="rgba(255, 255, 255, 0.7)"
            value={textOverlay}
            onChangeText={setTextOverlay}
            multiline
            maxLength={150}
          />
          <TouchableOpacity onPress={toggleTextTools} style={styles.textToolsButton}>
            <Type size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Text Tools */}
        {showTextTools && (
          <View style={styles.textTools}>
            {/* Color Picker */}
            <View style={styles.colorPicker}>
              <Text style={styles.toolLabel}>Color</Text>
              <View style={styles.colorRow}>
                {TEXT_COLORS.map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color },
                      textColor === color && styles.selectedColorOption,
                    ]}
                    onPress={() => setTextColor(color)}
                  />
                ))}
              </View>
            </View>

            {/* Alignment */}
            <View style={styles.alignmentPicker}>
              <Text style={styles.toolLabel}>Alignment</Text>
              <TouchableOpacity onPress={cycleTextAlignment} style={styles.alignmentButton}>
                {getTextAlignmentIcon()}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {/* Mock Emoji/Sticker Buttons */}
          <TouchableOpacity style={styles.actionButton}>
            <Smile size={24} color="white" />
            <Text style={styles.actionButtonText}>Emoji</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton}>
            <Sticker size={24} color="white" />
            <Text style={styles.actionButtonText}>Stickers</Text>
          </TouchableOpacity>

          {/* Post Button */}
          <TouchableOpacity
            style={[styles.postButton, isPosting && styles.postButtonDisabled]}
            onPress={handlePostStory}
            disabled={isPosting}
          >
            <LinearGradient
              colors={[activeTheme.colors.primary, activeTheme.colors.secondary]}
              style={styles.postButtonGradient}
            />
            <Send size={20} color="white" />
            <Text style={styles.postButtonText}>
              {isPosting ? 'Posting...' : 'Post Story'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  mediaContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  media: {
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
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    lineHeight: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  headerSpacer: {
    width: 40,
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  textInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  textInput: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    maxHeight: 80,
  },
  textToolsButton: {
    marginLeft: 12,
    padding: 8,
  },
  textTools: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  toolLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  colorPicker: {
    marginBottom: 16,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 8,
  },
  colorOption: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColorOption: {
    borderColor: 'white',
  },
  alignmentPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alignmentButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionButtonText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  postButton: {
    flex: 1,
    marginLeft: 16,
    position: 'relative',
    borderRadius: 25,
    overflow: 'hidden',
  },
  postButtonDisabled: {
    opacity: 0.6,
  },
  postButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    gap: 8,
  },
  postButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
});