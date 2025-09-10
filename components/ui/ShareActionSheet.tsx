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
  Send,
  Heart
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { activeTheme } from '../../constants/themes';

interface ShareActionSheetProps {
  visible: boolean;
  onClose: () => void;
  payload: {
    image?: string;
    caption?: string;
    url?: string;
  };
  type: 'story' | 'post';
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const ShareActionSheet: React.FC<ShareActionSheetProps> = ({ 
  visible, 
  onClose, 
  payload,
  type 
}) => {
  // Primary social media platforms (Instagram and TikTok first per design spec)
  const primaryPlatforms = [
    {
      id: 'instagram',
      icon: <Instagram size={24} color="white" />,
      title: 'Instagram',
      color: '#E4405F',
      action: () => {
        console.log('Share to Instagram:', payload);
        onClose();
      },
    },
    {
      id: 'tiktok',
      icon: <Heart size={24} color="white" />, // Using heart as TikTok icon
      title: 'TikTok',
      color: '#000000',
      action: () => {
        console.log('Share to TikTok:', payload);
        onClose();
      },
    },
  ];

  // Secondary social media platforms
  const secondaryPlatforms = [
    {
      id: 'facebook',
      icon: <Facebook size={24} color="white" />,
      title: 'Facebook',
      color: '#1877F2',
      action: () => {
        console.log('Share to Facebook:', payload);
        onClose();
      },
    },
    {
      id: 'twitter',
      icon: <Twitter size={24} color="white" />,
      title: 'Twitter',
      color: '#1DA1F2',
      action: () => {
        console.log('Share to Twitter:', payload);
        onClose();
      },
    },
    {
      id: 'whatsapp',
      icon: <Send size={24} color="white" />,
      title: 'WhatsApp',
      color: '#25D366',
      action: () => {
        console.log('Share to WhatsApp:', payload);
        onClose();
      },
    },
  ];

  const shareOptions = [
    {
      id: 'system-share',
      icon: <Share2 size={24} color="white" />,
      title: 'Share to...',
      subtitle: 'System share sheet',
      action: () => {
        console.log('System share:', payload);
        onClose();
      },
    },
    {
      id: 'copy-link',
      icon: <Copy size={24} color="white" />,
      title: 'Copy link',
      subtitle: 'Share via clipboard',
      action: () => {
        console.log('Copy link:', payload.url);
        onClose();
      },
    },
    {
      id: 'save-post',
      icon: <Bookmark size={24} color="white" />,
      title: 'Save post',
      subtitle: 'Save to your collection',
      action: () => {
        console.log('Save post');
        onClose();
      },
    },
    {
      id: 'download',
      icon: <Download size={24} color="white" />,
      title: 'Save to gallery',
      subtitle: 'Download image',
      action: () => {
        console.log('Download image:', payload.image);
        onClose();
      },
    },
    {
      id: 'dm-share',
      icon: <MessageCircle size={24} color="white" />,
      title: 'Send in DM',
      subtitle: 'Share privately',
      action: () => {
        console.log('DM share:', payload);
        onClose();
      },
    },
    {
      id: 'report',
      icon: <Flag size={24} color="white" />,
      title: 'Report',
      subtitle: 'Report inappropriate content',
      action: () => {
        console.log('Report content');
        onClose();
      },
    },
  ];

  const handleOptionPress = (option: any) => {
    option.action();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <BlurView intensity={20} style={StyleSheet.absoluteFill}>
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerHandle} />
              <Text style={styles.headerTitle}>
                Share {type === 'story' ? 'Story' : 'Post'}
              </Text>
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <X size={24} color="white" />
              </TouchableOpacity>
            </View>

            {/* Primary Social Media Platforms - Instagram and TikTok first */}
            <View style={styles.primaryPlatformsContainer}>
              <Text style={styles.sectionTitle}>Share to social media</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.primaryPlatformsScroll}
                contentContainerStyle={styles.primaryPlatformsContent}
              >
                {primaryPlatforms.map((platform) => (
                  <TouchableOpacity
                    key={platform.id}
                    style={[styles.primaryPlatformButton, { backgroundColor: platform.color }]}
                    onPress={platform.action}
                    activeOpacity={0.7}
                  >
                    {platform.icon}
                    <Text style={styles.primaryPlatformText}>{platform.title}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Secondary Social Media Platforms */}
            <View style={styles.secondaryPlatformsContainer}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.secondaryPlatformsScroll}
                contentContainerStyle={styles.secondaryPlatformsContent}
              >
                {secondaryPlatforms.map((platform) => (
                  <TouchableOpacity
                    key={platform.id}
                    style={[styles.secondaryPlatformButton, { backgroundColor: platform.color }]}
                    onPress={platform.action}
                    activeOpacity={0.7}
                  >
                    {platform.icon}
                    <Text style={styles.secondaryPlatformText}>{platform.title}</Text>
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
          </View>
        </BlurView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: SCREEN_HEIGHT * 0.8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  headerHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  closeButton: {
    padding: 8,
  },
  primaryPlatformsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  primaryPlatformsScroll: {
    marginBottom: 10,
  },
  primaryPlatformsContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  primaryPlatformButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryPlatformText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  secondaryPlatformsContainer: {
    marginBottom: 20,
  },
  secondaryPlatformsScroll: {
    marginBottom: 10,
  },
  secondaryPlatformsContent: {
    paddingHorizontal: 20,
    gap: 12,
  },
  secondaryPlatformButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  secondaryPlatformText: {
    fontSize: 10,
    fontWeight: '500',
    color: 'white',
    textAlign: 'center',
  },
  optionsContainer: {
    maxHeight: 300,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    fontWeight: '500',
    color: 'white',
    marginBottom: 2,
  },
  optionSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
  },
});

export default ShareActionSheet;

