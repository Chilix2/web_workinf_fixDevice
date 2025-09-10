import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  X, 
  Copy, 
  MessageCircle, 
  Share2, 
  Download,
  Bookmark,
  Flag,
  ExternalLink,
  Repeat2,
  Camera,
  Users,
  Instagram,
  Facebook,
  Twitter,
  Send
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { activeTheme } from '../../constants/themes';
import { Post, getUserById } from '../../constants/mockData';

interface ShareModalProps {
  visible: boolean;
  onClose: () => void;
  postId: string;
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const ShareModal: React.FC<ShareModalProps> = ({ visible, onClose, postId }) => {
  // Top social media platforms (round icons)
  const socialPlatforms = [
    {
      id: 'instagram',
      icon: <Instagram size={24} color="white" />,
      title: 'Instagram',
      color: '#E4405F',
      action: () => console.log('Share to Instagram'),
    },
    {
      id: 'facebook',
      icon: <Facebook size={24} color="white" />,
      title: 'Facebook',
      color: '#1877F2',
      action: () => console.log('Share to Facebook'),
    },
    {
      id: 'twitter',
      icon: <Twitter size={24} color="white" />,
      title: 'Twitter',
      color: '#1DA1F2',
      action: () => console.log('Share to Twitter'),
    },
    {
      id: 'whatsapp',
      icon: <Send size={24} color="white" />,
      title: 'WhatsApp',
      color: '#25D366',
      action: () => console.log('Share to WhatsApp'),
    },
    {
      id: 'telegram',
      icon: <Send size={24} color="white" />,
      title: 'Telegram',
      color: '#0088CC',
      action: () => console.log('Share to Telegram'),
    },
  ];

  const shareOptions = [
    {
      id: 'system-share',
      icon: <Share2 size={24} color="white" />,
      title: 'Share to...',
      subtitle: 'System share sheet',
      action: () => console.log('System share'),
    },
    {
      id: 'copy-link',
      icon: <Copy size={24} color="white" />,
      title: 'Copy link',
      subtitle: 'Share via clipboard',
      action: () => console.log('Copy link'),
    },
    {
      id: 'open-challenge',
      icon: <ExternalLink size={24} color="white" />,
      title: 'Open challenge',
      subtitle: 'View original challenge',
      action: () => console.log('Open challenge'),
    },
    {
      id: 'repost-story',
      icon: <Repeat2 size={24} color="white" />,
      title: 'Repost to story',
      subtitle: 'Add to your story',
      action: () => console.log('Repost to story'),
    },
    {
      id: 'repost-editor',
      icon: <Camera size={24} color="white" />,
      title: 'Repost to editor',
      subtitle: 'Edit and repost',
      action: () => console.log('Repost to editor'),
    },
    {
      id: 'dm-share',
      icon: <MessageCircle size={24} color="white" />,
      title: 'Send in DM',
      subtitle: 'Share privately',
      action: () => console.log('DM share'),
    },
    {
      id: 'save-post',
      icon: <Bookmark size={24} color="white" />,
      title: 'Save post',
      subtitle: 'Save to your collection',
      action: () => console.log('Save post'),
    },
    {
      id: 'download',
      icon: <Download size={24} color="white" />,
      title: 'Save to gallery',
      subtitle: 'Download image',
      action: () => console.log('Download'),
    },
    {
      id: 'collaborate',
      icon: <Users size={24} color="white" />,
      title: 'Collaborate',
      subtitle: 'Invite to collab',
      action: () => console.log('Collaborate'),
    },
    {
      id: 'report',
      icon: <Flag size={24} color="white" />,
      title: 'Report',
      subtitle: 'Report content',
      action: () => console.log('Report'),
    },
  ];

  const handleOptionPress = (option: typeof shareOptions[0]) => {
    option.action();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <BlurView intensity={80} style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.dragHandle} />
            <View style={styles.headerContent}>
              <Text style={styles.title}>Share</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={24} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Social Media Platforms - Round Icons */}
          <View style={styles.socialPlatformsContainer}>
            <Text style={styles.sectionTitle}>Share to social media</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.socialScrollView}
              contentContainerStyle={styles.socialScrollContent}
            >
              {socialPlatforms.map((platform) => (
                <TouchableOpacity
                  key={platform.id}
                  style={[styles.socialPlatformButton, { backgroundColor: platform.color }]}
                  onPress={() => {
                    platform.action();
                    onClose();
                  }}
                  activeOpacity={0.7}
                >
                  {platform.icon}
                  <Text style={styles.socialPlatformText}>{platform.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Share Options */}
          <ScrollView 
            style={styles.optionsContainer}
            showsVerticalScrollIndicator={false}
          >
            {shareOptions.map((option, index) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.option,
                  index === shareOptions.length - 1 && styles.lastOption
                ]}
                onPress={() => handleOptionPress(option)}
                activeOpacity={0.7}
              >
                <View style={styles.optionIcon}>
                  {option.icon}
                </View>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </BlurView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.7,
    paddingBottom: 34, // Safe area bottom
  },
  header: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  closeButton: {
    padding: 4,
  },
  socialPlatformsContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 12,
  },
  socialScrollView: {
    height: 100,
  },
  socialScrollContent: {
    paddingRight: 20,
  },
  socialPlatformButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  socialPlatformText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
});

export default ShareModal;