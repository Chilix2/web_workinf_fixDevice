import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import MediaUploader from './MediaUploader';
import { activeTheme } from '../../constants/themes';

const CreatePostButton: React.FC = () => {
  const [showUploader, setShowUploader] = useState(false);
  const router = useRouter();

  const handleMediaSelected = (media: { uri: string; type: 'image' | 'video' }) => {
    setShowUploader(false);
    
    // Navigate to camera/editor with the selected media
    // You can pass the media data through navigation params
    router.push({
      pathname: '/camera/editor',
      params: {
        mediaUri: media.uri,
        mediaType: media.type,
      },
    });
  };

  const handleCancel = () => {
    setShowUploader(false);
  };

  return (
    <>
      <TouchableOpacity
        style={styles.createButton}
        onPress={() => setShowUploader(true)}
        activeOpacity={0.8}
      >
        <Plus size={24} color="white" />
      </TouchableOpacity>

      <Modal
        visible={showUploader}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCancel}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={handleCancel}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Create Post</Text>
            <View style={styles.placeholder} />
          </View>
          
          <MediaUploader
            onMediaSelected={handleMediaSelected}
            onCancel={handleCancel}
          />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  createButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: activeTheme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  cancelText: {
    fontSize: 16,
    color: activeTheme.colors.primary,
  },
  placeholder: {
    width: 60, // Same width as cancel text to center the title
  },
});

export default CreatePostButton;
