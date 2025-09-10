import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
  TextInput,
  Alert,
  Share,
  Linking,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import {
  X,
  Search,
  MessageCircle,
  Bookmark,
  Flag,
  Link2,
  Mail,
  MoreHorizontal,
  Users,
  Heart,
  Share2,
  Copy,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { users, getUserById } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';

const { width, height } = Dimensions.get('window');

interface Follower {
  id: string;
  name: string;
  username: string;
  avatar: string;
  isVerified?: boolean;
  recentActivity?: string;
  mutualConnections?: number;
}

interface ShareOption {
  id: string;
  title: string;
  icon: any;
  action: () => void;
  color?: string;
}

interface StoryShareModalProps {
  visible: boolean;
  onClose: () => void;
  storyUrl?: string;
  storyCreator?: {
    id: string;
    username: string;
    avatar: string;
  };
}

const StoryShareModal: React.FC<StoryShareModalProps> = ({
  visible,
  onClose,
  storyUrl = 'https://fashionapp.com/story/123',
  storyCreator,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedTab, setSelectedTab] = useState<'followers' | 'activities' | 'external'>('followers');
  const scrollViewRef = useRef<ScrollView>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Lazy load followers data only when needed
  const [mockFollowers, setMockFollowers] = useState<Follower[]>([]);
  
  useEffect(() => {
    if (visible && selectedTab === 'followers' && mockFollowers.length === 0) {
      // Load followers data only when modal is visible and followers tab is selected
      const followersData = users.slice(0, 15).map((user) => ({ // Reduced from 20 to 15
        id: user.id,
        name: user.name,
        username: user.username,
        avatar: user.avatar,
        isVerified: Math.random() > 0.8, // Reduced verification rate for less processing
        recentActivity: ['liked your post', 'viewed your story', 'commented'][Math.floor(Math.random() * 3)],
        mutualConnections: Math.floor(Math.random() * 25), // Reduced range
      }));
      setMockFollowers(followersData);
    }
  }, [visible, selectedTab]);

  // Debounce search query for better performance
  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery]);

  const filteredFollowers = mockFollowers.filter(follower =>
    follower.name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
    follower.username.toLowerCase().includes(debouncedSearchQuery.toLowerCase())
  );

  // In-app activities
  const activityOptions: ShareOption[] = [
    {
      id: 'add-to-story',
      title: 'Add to Your Story',
      icon: <MessageCircle size={24} color={activeTheme.colors.primary} />,
      action: () => handleAddToStory(),
    },
    {
      id: 'save-post',
      title: 'Save Post',
      icon: <Bookmark size={24} color={activeTheme.colors.primary} />,
      action: () => handleSavePost(),
    },
    {
      id: 'report',
      title: 'Report',
      icon: <Flag size={24} color="#FF6B6B" />,
      action: () => handleReport(),
      color: '#FF6B6B',
    },
    {
      id: 'copy-link',
      title: 'Copy Link',
      icon: <Link2 size={24} color={activeTheme.colors.primary} />,
      action: () => handleCopyLink(),
    },
  ];

  // External sharing options
  const externalOptions: ShareOption[] = [
    {
      id: 'whatsapp',
      title: 'WhatsApp',
      icon: <MessageCircle size={24} color="#25D366" />,
      action: () => handleWhatsAppShare(),
      color: '#25D366',
    },
    {
      id: 'telegram',
      title: 'Telegram',
      icon: <MessageCircle size={24} color="#0088CC" />,
      action: () => handleTelegramShare(),
      color: '#0088CC',
    },
    {
      id: 'signal',
      title: 'Signal',
      icon: <MessageCircle size={24} color="#3A76F0" />,
      action: () => handleSignalShare(),
      color: '#3A76F0',
    },
    {
      id: 'email',
      title: 'Email',
      icon: <Mail size={24} color="#EA4335" />,
      action: () => handleEmailShare(),
      color: '#EA4335',
    },
    {
      id: 'more',
      title: 'More',
      icon: <MoreHorizontal size={24} color={activeTheme.colors.primary} />,
      action: () => handleMoreOptions(),
    },
  ];

  const handleFollowerShare = (follower: Follower) => {
    Alert.alert(
      'Share Story',
      `Share this story with ${follower.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Share', 
          onPress: () => {
            // Implement actual sharing logic here
            console.log(`Sharing story with ${follower.name}`);
            onClose();
          }
        }
      ]
    );
  };

  const handleAddToStory = () => {
    Alert.alert('Add to Story', 'This story will be added to your story highlights.');
    onClose();
  };

  const handleSavePost = () => {
    Alert.alert('Saved', 'Story saved to your collection.');
    onClose();
  };

  const handleReport = () => {
    Alert.alert(
      'Report Story',
      'What\'s wrong with this story?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Inappropriate Content', onPress: () => console.log('Reported') },
        { text: 'Spam', onPress: () => console.log('Reported as spam') },
        { text: 'False Information', onPress: () => console.log('Reported as false info') },
      ]
    );
  };

  const handleCopyLink = async () => {
    try {
      await Share.share({
        message: storyUrl,
        url: storyUrl,
      });
    } catch (error) {
      console.error('Error copying link:', error);
    }
    onClose();
  };

  const handleWhatsAppShare = () => {
    const message = `Check out this story: ${storyUrl}`;
    const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
    Linking.openURL(whatsappUrl).catch(() => {
      Alert.alert('Error', 'WhatsApp is not installed on this device.');
    });
    onClose();
  };

  const handleTelegramShare = () => {
    const message = `Check out this story: ${storyUrl}`;
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(storyUrl)}&text=${encodeURIComponent(message)}`;
    Linking.openURL(telegramUrl).catch(() => {
      Alert.alert('Error', 'Telegram is not installed on this device.');
    });
    onClose();
  };

  const handleSignalShare = () => {
    Alert.alert('Signal', 'Please copy the link and share manually in Signal.');
    handleCopyLink();
  };

  const handleEmailShare = () => {
    const subject = 'Check out this fashion story!';
    const body = `I thought you might like this story: ${storyUrl}`;
    const emailUrl = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    Linking.openURL(emailUrl);
    onClose();
  };

  const handleMoreOptions = async () => {
    try {
      await Share.share({
        message: `Check out this story: ${storyUrl}`,
        url: storyUrl,
        title: 'Fashion Story',
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
    onClose();
  };

  const renderFollower = ({ item }: { item: Follower }) => (
    <TouchableOpacity 
      style={styles.followerItem}
      onPress={() => handleFollowerShare(item)}
    >
      <View style={styles.followerAvatar}>
        <Image source={{ uri: item.avatar }} style={styles.avatarImage} />
        {item.isVerified && (
          <View style={styles.verifiedBadge}>
            <Text style={styles.checkMark}>✓</Text>
          </View>
        )}
      </View>
      <View style={styles.followerInfo}>
        <Text style={styles.followerName}>{item.name}</Text>
        <Text style={styles.followerActivity}>{item.recentActivity}</Text>
        {item.mutualConnections && item.mutualConnections > 0 && (
          <Text style={styles.mutualConnections}>
            {item.mutualConnections} mutual connections
          </Text>
        )}
      </View>
      <TouchableOpacity style={styles.shareButton}>
        <Text style={styles.shareButtonText}>Send</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderActivityOption = ({ item }: { item: ShareOption }) => (
    <TouchableOpacity style={styles.activityOption} onPress={item.action}>
      <View style={[styles.activityIcon, { backgroundColor: item.color ? `${item.color}20` : `${activeTheme.colors.primary}20` }]}>
        {item.icon}
      </View>
      <Text style={styles.activityTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderExternalOption = ({ item }: { item: ShareOption }) => (
    <TouchableOpacity style={styles.externalOption} onPress={item.action}>
      <View style={[styles.externalIcon, { backgroundColor: item.color ? `${item.color}20` : `${activeTheme.colors.primary}20` }]}>
        {item.icon}
      </View>
      <Text style={styles.externalTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <BlurView intensity={95} tint="dark" style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Share Story</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Search size={20} color="rgba(255, 255, 255, 0.6)" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search people..."
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScrollContent}
          >
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'followers' && styles.activeTab]}
              onPress={() => setSelectedTab('followers')}
            >
              <Users size={20} color={selectedTab === 'followers' ? activeTheme.colors.primary : 'rgba(255, 255, 255, 0.6)'} />
              <Text style={[styles.tabText, selectedTab === 'followers' && styles.activeTabText]}>
                Followers
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'activities' && styles.activeTab]}
              onPress={() => setSelectedTab('activities')}
            >
              <Heart size={20} color={selectedTab === 'activities' ? activeTheme.colors.primary : 'rgba(255, 255, 255, 0.6)'} />
              <Text style={[styles.tabText, selectedTab === 'activities' && styles.activeTabText]}>
                Activities
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.tab, selectedTab === 'external' && styles.activeTab]}
              onPress={() => setSelectedTab('external')}
            >
              <Share2 size={20} color={selectedTab === 'external' ? activeTheme.colors.primary : 'rgba(255, 255, 255, 0.6)'} />
              <Text style={[styles.tabText, selectedTab === 'external' && styles.activeTabText]}>
                Share To
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {selectedTab === 'followers' && (
            <FlatList
              data={filteredFollowers}
              renderItem={renderFollower}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.followersList}
            />
          )}

          {selectedTab === 'activities' && (
            <FlatList
              data={activityOptions}
              renderItem={renderActivityOption}
              keyExtractor={(item) => item.id}
              numColumns={2}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.activitiesList}
            />
          )}

          {selectedTab === 'external' && (
            <FlatList
              data={externalOptions}
              renderItem={renderExternalOption}
              keyExtractor={(item) => item.id}
              numColumns={3}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.externalList}
            />
          )}
        </View>
      </BlurView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
  },
  closeButton: {
    padding: 8,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    color: 'white',
    fontSize: 16,
  },
  tabContainer: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  tabScrollContent: {
    gap: 20,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    gap: 8,
  },
  activeTab: {
    backgroundColor: `${activeTheme.colors.primary}30`,
  },
  tabText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    fontWeight: '500',
  },
  activeTabText: {
    color: activeTheme.colors.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  followersList: {
    paddingBottom: 20,
  },
  followerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    marginBottom: 12,
  },
  followerAvatar: {
    position: 'relative',
    marginRight: 12,
  },
  avatarImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkMark: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  followerInfo: {
    flex: 1,
  },
  followerName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  followerActivity: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginBottom: 2,
  },
  mutualConnections: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
  },
  shareButton: {
    backgroundColor: activeTheme.colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  activitiesList: {
    paddingBottom: 20,
  },
  activityOption: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    margin: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
  },
  activityIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  activityTitle: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  externalList: {
    paddingBottom: 20,
  },
  externalOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    margin: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
  },
  externalIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  externalTitle: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});

export default StoryShareModal;