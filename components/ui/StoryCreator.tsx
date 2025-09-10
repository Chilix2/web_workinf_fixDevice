import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera, Image as ImageIcon, X, Users, Globe, UserCheck } from 'lucide-react-native';
import { useStories } from '../../hooks/useStories';
import { activeTheme } from '../../constants/themes';

interface StoryCreatorProps {
  visible: boolean;
  onClose: () => void;
}

const StoryCreator: React.FC<StoryCreatorProps> = ({ visible, onClose }) => {
  const { createStory } = useStories();
  const [loading, setLoading] = useState(false);
  const [visibility, setVisibility] = useState<'public' | 'followers' | 'close_friends'>('followers');

  const visibilityOptions = [
    {
      key: 'public' as const,
      label: 'Public',
      icon: <Globe size={20} color={activeTheme.colors.text} />,
      description: 'Anyone can see your story',
    },
    {
      key: 'followers' as const,
      label: 'Followers',
      icon: <Users size={20} color={activeTheme.colors.text} />,
      description: 'Only your followers can see',
    },
    {
      key: 'close_friends' as const,
      label: 'Close Friends',
      icon: <UserCheck size={20} color="#00D4AA" />,
      description: 'Only close friends can see',
    },
  ];

  const handleCreateStory = async (mediaType: 'image' | 'video') => {
    try {
      setLoading(true);

      // In a real app, you'd open camera/gallery here
      // For now, we'll use a placeholder
      const mockMediaUrl = mediaType === 'image' 
        ? 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400'
        : 'https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4';

      await createStory({
        media_url: mockMediaUrl,
        media_type: mediaType,
        duration_ms: mediaType === 'image' ? 5000 : 15000,
        visibility,
        thumbnail_url: mediaType === 'video' ? mockMediaUrl : undefined,
      });

      Alert.alert('Success', 'Story created successfully!');
      onClose();
    } catch (error) {
      console.error('Error creating story:', error);
      Alert.alert('Error', 'Failed to create story. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={activeTheme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.title}>Create Story</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Visibility Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Who can see your story?</Text>
            {visibilityOptions.map((option) => (
              <TouchableOpacity
                key={option.key}
                style={[
                  styles.visibilityOption,
                  visibility === option.key && styles.visibilityOptionSelected,
                ]}
                onPress={() => setVisibility(option.key)}
              >
                <View style={styles.visibilityOptionLeft}>
                  {option.icon}
                  <View style={styles.visibilityOptionText}>
                    <Text style={styles.visibilityOptionLabel}>{option.label}</Text>
                    <Text style={styles.visibilityOptionDescription}>
                      {option.description}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.radioButton,
                    visibility === option.key && styles.radioButtonSelected,
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Create Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Create your story</Text>
            
            <TouchableOpacity
              style={styles.createOption}
              onPress={() => handleCreateStory('image')}
              disabled={loading}
            >
              <View style={styles.createOptionIcon}>
                <ImageIcon size={24} color="white" />
              </View>
              <View style={styles.createOptionText}>
                <Text style={styles.createOptionLabel}>Photo Story</Text>
                <Text style={styles.createOptionDescription}>
                  Take a photo or choose from gallery
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.createOption}
              onPress={() => handleCreateStory('video')}
              disabled={loading}
            >
              <View style={styles.createOptionIcon}>
                <Camera size={24} color="white" />
              </View>
              <View style={styles.createOptionText}>
                <Text style={styles.createOptionLabel}>Video Story</Text>
                <Text style={styles.createOptionDescription}>
                  Record a video up to 60 seconds
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={activeTheme.colors.primary} />
              <Text style={styles.loadingText}>Creating your story...</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  closeButton: {
    padding: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 16,
  },
  visibilityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: activeTheme.colors.surface,
  },
  visibilityOptionSelected: {
    backgroundColor: activeTheme.colors.primary + '20',
    borderWidth: 1,
    borderColor: activeTheme.colors.primary,
  },
  visibilityOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  visibilityOptionText: {
    marginLeft: 12,
    flex: 1,
  },
  visibilityOptionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
  },
  visibilityOptionDescription: {
    fontSize: 14,
    color: activeTheme.colors.textSecondary,
    marginTop: 2,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: activeTheme.colors.border,
  },
  radioButtonSelected: {
    borderColor: activeTheme.colors.primary,
    backgroundColor: activeTheme.colors.primary,
  },
  createOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.surface,
    marginBottom: 12,
  },
  createOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: activeTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createOptionText: {
    marginLeft: 16,
    flex: 1,
  },
  createOptionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
  },
  createOptionDescription: {
    fontSize: 14,
    color: activeTheme.colors.textSecondary,
    marginTop: 2,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 16,
    color: activeTheme.colors.text,
    marginTop: 12,
  },
});

export default StoryCreator;
