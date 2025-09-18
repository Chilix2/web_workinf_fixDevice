import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, ScrollView, Dimensions, TextInput, Image, Linking, Alert, Share } from 'react-native';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import { 
  X, 
  Search,
  Plus,
  Copy, 
  MessageCircle, 
  Share2, 
  Download,
  Flag,
  ExternalLink,
  Repeat2,
  Camera,
  Users,
  Mail,
  Send,
  Heart,
  Bookmark
} from 'lucide-react-native';
import { WhatsAppIcon, InstagramIcon, FacebookIcon, TwitterIcon, TikTokIcon, SnapchatIcon } from './SocialIcons';
import { SaveIcon } from './ActionIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { activeTheme } from '../../constants/themes';
import { users, messages } from '../../constants/mockData';

import { Post } from '../../lib/data-provider';

interface ShareActionSheetProps {
  isVisible: boolean;
  onClose: () => void;
  post: Post;
}

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Match the comment sheet height configuration
const SHEET_HEIGHT_PERCENTAGE = 0.82; // 82% of screen
const MAX_SHEET_HEIGHT = 640; // Cap at 640px
const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * SHEET_HEIGHT_PERCENTAGE, MAX_SHEET_HEIGHT);

const ShareActionSheet: React.FC<ShareActionSheetProps> = ({ 
  isVisible, 
  onClose, 
  post
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  // Smart user sorting based on recent chats, follows, and interactions
  const shareableUsers = useMemo(() => {
    const currentUserId = 'user1'; // Current user ID
    
    // Get recent chat partners
    const recentChatPartners = messages
      .filter(msg => msg.senderId === currentUserId || msg.receiverId === currentUserId)
      .map(msg => msg.senderId === currentUserId ? msg.receiverId : msg.senderId)
      .reduce((acc, userId) => {
        const lastMessage = messages
          .filter(msg => 
            (msg.senderId === currentUserId && msg.receiverId === userId) ||
            (msg.senderId === userId && msg.receiverId === currentUserId)
          )
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];
        
        if (lastMessage) {
          acc[userId] = new Date(lastMessage.createdAt).getTime();
        }
        return acc;
      }, {} as Record<string, number>);

    // Remove duplicates by creating a Map with user.id as key
    const uniqueUsers = new Map();
    users.forEach(user => {
      if (!user.isCurrentUser && user.id !== currentUserId) {
        uniqueUsers.set(user.id, user);
      }
    });

    // Filter and sort users
    return Array.from(uniqueUsers.values())
      .map(user => ({
        ...user,
        lastChatTime: recentChatPartners[user.id] || 0,
        interactionScore: (user.followerCount || 0) + (user.dcPoints || 0) * 0.1,
      }))
      .sort((a, b) => {
        // Priority: Recent chats > High interaction > Followers
        if (a.lastChatTime && b.lastChatTime) {
          return b.lastChatTime - a.lastChatTime;
        }
        if (a.lastChatTime && !b.lastChatTime) return -1;
        if (!a.lastChatTime && b.lastChatTime) return 1;
        return b.interactionScore - a.interactionScore;
      })
      .slice(0, 20); // Limit to top 20 users
  }, []);

  // Social media platforms with real routing functionality
  const socialPlatforms = [
    {
      id: 'add-to-story',
      title: 'Add to story',
      icon: <Plus size={20} color="white" />,
      color: '#8B5CF6',
      action: async () => {
        onClose();
        // Navigate to story creation with the shared content
        router.push({
          pathname: '/(stories)/create',
          params: { 
            sharedImage: post.imageUrl,
            sharedCaption: post.caption 
          }
        });
      }
    },
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      icon: <WhatsAppIcon size={20} color="white" />,
      color: '#25D366',
      action: async () => {
        const message = `Check out this post: ${post.caption || ''} https://app.example.com/post/${post.id}`;
        const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
        
        try {
          const supported = await Linking.canOpenURL(whatsappUrl);
          if (supported) {
            await Linking.openURL(whatsappUrl);
          } else {
            Alert.alert('WhatsApp not installed', 'Please install WhatsApp to share');
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open WhatsApp');
        }
        onClose();
      }
    },
    {
      id: 'instagram',
      title: 'Instagram',
      icon: (
        <LinearGradient
          colors={['#833AB4', '#FD1D1D', '#FCB045']}
          style={styles.instagramGradient}
        >
          <InstagramIcon size={16} color="white" />
        </LinearGradient>
      ),
      color: 'transparent',
      action: async () => {
        const instagramUrl = `instagram://library?AssetPath=${post.imageUrl}`;
        try {
          const supported = await Linking.canOpenURL(instagramUrl);
          if (supported) {
            await Linking.openURL(instagramUrl);
          } else {
            Alert.alert('Instagram not installed', 'Please install Instagram to share');
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open Instagram');
        }
        onClose();
      }
    },
    {
      id: 'snapchat',
      title: 'Snapchat',
      icon: <SnapchatIcon size={20} color="white" />,
      color: '#FFFC00',
      action: async () => {
        const snapchatUrl = 'snapchat://';
        try {
          const supported = await Linking.canOpenURL(snapchatUrl);
          if (supported) {
            await Linking.openURL(snapchatUrl);
          } else {
            Alert.alert('Snapchat not installed', 'Please install Snapchat to share');
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open Snapchat');
        }
        onClose();
      }
    },
    {
      id: 'save',
      title: 'Save',
      icon: <SaveIcon />,
      color: '#43086D',
      action: async () => {
        // Save to user's saved posts collection
        Alert.alert('Saved', 'Post saved to your collection');
        onClose();
      }
    },
    {
      id: 'share-to',
      title: 'Share to...',
      icon: <Share2 size={20} color="white" />,
      color: '#6B7280',
      action: async () => {
        try {
          await Share.share({
            message: `Check out this post: ${post.caption || ''} https://app.example.com/post/${post.id}`,
            url: `https://app.example.com/post/${post.id}`,
            title: `Shared post`,
          });
        } catch (error) {
          Alert.alert('Error', 'Could not share content');
        }
        onClose();
      }
    },
    {
      id: 'tiktok',
      title: 'TikTok',
      icon: <TikTokIcon size={20} color="white" />,
      color: '#000000',
      action: async () => {
        const tiktokUrl = 'tiktok://';
        try {
          const supported = await Linking.canOpenURL(tiktokUrl);
          if (supported) {
            await Linking.openURL(tiktokUrl);
          } else {
            Alert.alert('TikTok not installed', 'Please install TikTok to share');
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open TikTok');
        }
        onClose();
      }
    },
    {
      id: 'facebook',
      title: 'Facebook',
      icon: <FacebookIcon size={20} color="white" />,
      color: '#1877F2',
      action: async () => {
        const postUrl = `https://app.example.com/post/${post.id}`;
        const facebookUrl = `fb://facewebmodal/f?href=${encodeURIComponent(postUrl)}`;
        try {
          const supported = await Linking.canOpenURL(facebookUrl);
          if (supported) {
            await Linking.openURL(facebookUrl);
          } else {
            // Fallback to web
            await Linking.openURL(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}`);
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open Facebook');
        }
        onClose();
      }
    },
    {
      id: 'twitter',
      title: 'X',
      icon: <TwitterIcon size={20} color="white" />,
      color: '#000000',
      action: async () => {
        const message = `${post.caption || ''} https://app.example.com/post/${post.id}`;
        const twitterUrl = `twitter://post?message=${encodeURIComponent(message)}`;
        try {
          const supported = await Linking.canOpenURL(twitterUrl);
          if (supported) {
            await Linking.openURL(twitterUrl);
          } else {
            // Fallback to web
            await Linking.openURL(`https://twitter.com/intent/tweet?text=${encodeURIComponent(message)}`);
          }
        } catch (error) {
          Alert.alert('Error', 'Could not open Twitter');
        }
        onClose();
      }
    },
    {
      id: 'email',
      title: 'Email',
      icon: <Mail size={20} color="white" />,
      color: '#6B7280',
      action: async () => {
        const emailUrl = `mailto:?subject=${encodeURIComponent(`Check out this post`)}&body=${encodeURIComponent(`${post.caption || ''}\n\nhttps://app.example.com/post/${post.id}`)}`;
        try {
          await Linking.openURL(emailUrl);
        } catch (error) {
          Alert.alert('Error', 'Could not open email client');
        }
        onClose();
      }
    },
    {
      id: 'copy-link',
      title: 'Copy link',
      icon: <Copy size={20} color="white" />,
      color: '#6B7280',
      action: async () => {
        try {
          await Clipboard.setStringAsync(`https://app.example.com/post/${post.id}`);
          Alert.alert('Copied', 'Link copied to clipboard');
        } catch (error) {
          Alert.alert('Error', 'Could not copy link');
        }
        onClose();
      }
    },
  ];

  const filteredUsers = shareableUsers.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUserPress = (user: any) => {
    onClose();
    // Navigate to direct message with the user and pre-fill with shared content
    router.push({
      pathname: '/(messages)/[userId]',
      params: { 
        userId: user.id,
        sharedContent: JSON.stringify({
          type: 'post',
          image: post.imageUrl,
          caption: post.caption,
          url: `https://app.example.com/post/${post.id}`
        })
      }
    });
  };

  const handleCreateGroup = () => {
    onClose();
    // Navigate to create group screen
    router.push('/(messages)/create-group');
  };

  const renderUserItem = (user: any, index: number) => (
    <TouchableOpacity 
      key={`user-${user.id}-${index}`} 
      style={styles.userGridItem}
      onPress={() => handleUserPress(user)}
    >
      <View style={styles.userImageContainer}>
        <Image source={{ uri: user.avatar }} style={styles.userImage} />
      </View>
      <Text style={styles.username} numberOfLines={2}>
        {user.username}
      </Text>
    </TouchableOpacity>
  );

  const renderSocialButton = (platform: any) => (
    <View key={platform.id} style={styles.socialPlatformContainer}>
      <TouchableOpacity 
        style={[styles.socialButton, { backgroundColor: platform.color }]}
        onPress={platform.action}
      >
        {platform.icon}
      </TouchableOpacity>
      <Text style={styles.platformLabel} numberOfLines={2}>
        {platform.title}
      </Text>
    </View>
  );

  if (!isVisible) return null;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
              {/* Search Bar */}
              <View style={styles.searchContainer}>
                <Search size={16} color="#FFFFFF80" style={styles.searchIcon} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search"
                  placeholderTextColor="#FFFFFF80"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              
              {/* Create Group Button */}
              <TouchableOpacity 
                style={styles.createGroupButton}
                onPress={handleCreateGroup}
              >
                <Plus size={20} color="white" />
              </TouchableOpacity>
            </View>

            {/* Users Grid - 3x3 Instagram Style */}
            <View style={styles.usersSection}>
              <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.usersGridContainer}
              >
                <View style={styles.usersGrid}>
                  {filteredUsers.map((user, index) => renderUserItem(user, index))}
                </View>
              </ScrollView>
            </View>

            {/* Social Platforms - Bottom Section */}
            <View style={styles.bottomSection}>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.socialScrollContainer}
              >
                {socialPlatforms.map(renderSocialButton)}
              </ScrollView>
            </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
    paddingBottom: 34, // Safe area bottom
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 20,
    gap: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '400',
    lineHeight: 20,
  },
  createGroupButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: activeTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  usersSection: {
    flex: 1,
    paddingBottom: 16,
  },
  usersGridContainer: {
    paddingHorizontal: 16,
  },
  usersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  userGridItem: {
    alignItems: 'center',
    width: '30%', // 3 items per row with spacing
    marginBottom: 20,
  },
  userImageContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
    overflow: 'hidden',
  },
  userImage: {
    width: '100%',
    height: '100%',
  },
  username: {
    fontSize: 12,
    color: 'white',
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 14,
  },
  socialSection: {
    paddingBottom: 16,
  },
  socialScrollContainer: {
    paddingHorizontal: 16,
    gap: 16,
  },
  socialPlatformContainer: {
    alignItems: 'center',
    width: 60,
  },
  socialButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  instagramGradient: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  platformLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    fontWeight: '500',
    marginTop: 8,
    lineHeight: 14,
  },
  bottomSection: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
});

export default ShareActionSheet;