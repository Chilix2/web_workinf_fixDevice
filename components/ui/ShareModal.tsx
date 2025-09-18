import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView, Dimensions } from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  X, 
  Copy, 
  MessageCircle, 
  Share2, 
  Download,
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
import { SaveIcon } from './ActionIcons';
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
      icon: <SaveIcon />,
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
        
        <BlurView intensity={60} style={styles.modalContainer}>
          {/* Header - Instagram Style */}
          <View style={styles.header}>
            <View style={styles.dragHandle} />
            <View style={styles.headerContent}>
              <Text style={styles.title}>Share</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Social Media Platforms - Instagram Style */}
          <View style={styles.socialPlatformsContainer}>
            <Text style={styles.sectionTitle}>Share to</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.socialScrollView}
              contentContainerStyle={styles.socialScrollContent}
            >
              {socialPlatforms.map((platform) => (
                <TouchableOpacity
                  key={platform.id}
                  style={[styles.socialPlatformButton, { 
                    backgroundColor: platform.id === 'instagram' ? '#8B5CF6' : platform.color // Use primary color for Instagram
                  }]}
                  onPress={() => {
                    platform.action();
                    onClose();
                  }}
                  activeOpacity={0.8}
                >
                  {platform.icon}
                  <Text style={styles.socialPlatformText}>{platform.title}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Share Options - Instagram Style */}
          <ScrollView 
            style={styles.optionsContainer}
            showsVerticalScrollIndicator={false}
            bounces={false}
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
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: 'rgba(31, 41, 55, 0.98)', // Dark theme card color
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: SCREEN_HEIGHT * 0.7,
    paddingBottom: 34, // Safe area bottom
    borderTopWidth: 1,
    borderTopColor: 'rgba(139, 92, 246, 0.2)', // Primary color with opacity
  },
  header: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  dragHandle: {
    width: 36,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'center', // Center title like Instagram
    alignItems: 'center',
    paddingHorizontal: 20,
    position: 'relative', // For absolute positioning of close button
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  closeButton: {
    padding: 8,
    position: 'absolute',
    right: 8,
    top: -2,
  },
  socialPlatformsContainer: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.06)',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 16,
    textAlign: 'center',
  },
  socialScrollView: {
    height: 110,
  },
  socialScrollContent: {
    paddingRight: 12,
    paddingLeft: 12,
  },
  socialPlatformButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  socialPlatformText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 6,
    textAlign: 'center',
  },
  optionsContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.03)',
    marginVertical: 2,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(139, 92, 246, 0.15)', // Primary color with opacity
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)', // Primary color with opacity
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: 'white',
    marginBottom: 3,
  },
  optionSubtitle: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
  },
});

export default ShareModal;