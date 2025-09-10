import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Heart, 
  ThumbsDown, 
  Share2, 
  Bookmark, 
  UserPlus, 
  Users, 
  ChevronRight,
  ArrowLeft,
  Calendar,
  Eye,
  MessageCircle,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import { activeTheme } from '../../../constants/themes';
import { FixedNavigation } from '../../../components/ui/FixedNavigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface ActivityItem {
  id: string;
  type: 'upvote' | 'downvote' | 'share' | 'save' | 'follow' | 'follower';
  title: string;
  subtitle: string;
  timestamp: string;
  imageUrl?: string;
  username?: string;
  postId?: string;
  userId?: string;
}

interface ActivitySection {
  title: string;
  icon: any;
  color: string;
  items: ActivityItem[];
}

export default function ActivityPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('upvotes');
  const [refreshing, setRefreshing] = useState(false);
  const [showTouring, setShowTouring] = useState(false);
  const [hasSeenTouring, setHasSeenTouring] = useState(false);

  // Mock activity data
  const [activityData, setActivityData] = useState<ActivitySection[]>([
    {
      title: 'Upvotes Given',
      icon: Heart,
      color: '#ef4444',
      items: [
        {
          id: '1',
          type: 'upvote',
          title: 'Liked "Futuristic Streetwear Jacket"',
          subtitle: 'by CyberStyle Designs',
          timestamp: '2 hours ago',
          imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop',
          username: 'cyberstyle_designs',
          postId: 'post1',
        },
        {
          id: '2',
          type: 'upvote',
          title: 'Liked "Minimalist Summer Dress"',
          subtitle: 'by CleanLines Fashion',
          timestamp: '5 hours ago',
          imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
          username: 'cleanlines_fashion',
          postId: 'post2',
        },
        {
          id: '3',
          type: 'upvote',
          title: 'Liked "Vintage Denim Collection"',
          subtitle: 'by RetroChic Vintage',
          timestamp: '1 day ago',
          imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=600&fit=crop',
          username: 'retrochic_vintage',
          postId: 'post3',
        },
      ],
    },
    {
      title: 'Downvotes Given',
      icon: ThumbsDown,
      color: '#3b82f6',
      items: [
        {
          id: '4',
          type: 'downvote',
          title: 'Disliked "Overly Trendy Piece"',
          subtitle: 'by TrendyFashion',
          timestamp: '3 days ago',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
          username: 'trendy_fashion',
          postId: 'post4',
        },
      ],
    },
    {
      title: 'Shared Posts',
      icon: Share2,
      color: '#10b981',
      items: [
        {
          id: '5',
          type: 'share',
          title: 'Shared "Athleisure Performance Set"',
          subtitle: 'by SportLuxe Active',
          timestamp: '1 week ago',
          imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=600&fit=crop',
          username: 'sportluxe_active',
          postId: 'post5',
        },
        {
          id: '6',
          type: 'share',
          title: 'Shared "Bohemian Maxi Dress"',
          subtitle: 'by BohoVibe Bohemian',
          timestamp: '2 weeks ago',
          imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
          username: 'bohovibe_bohemian',
          postId: 'post6',
        },
      ],
    },
    {
      title: 'Saved Posts',
      icon: Bookmark,
      color: '#f59e0b',
      items: [
        {
          id: '7',
          type: 'save',
          title: 'Saved "Luxury Evening Gown"',
          subtitle: 'by ElegantGowns Formal',
          timestamp: '3 days ago',
          imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=600&fit=crop',
          username: 'elegantgowns_formal',
          postId: 'post7',
        },
        {
          id: '8',
          type: 'save',
          title: 'Saved "Tech Wear Collection"',
          subtitle: 'by TechFashion Future',
          timestamp: '1 week ago',
          imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop',
          username: 'techfashion_future',
          postId: 'post8',
        },
      ],
    },
    {
      title: 'Following',
      icon: UserPlus,
      color: '#8b5cf6',
      items: [
        {
          id: '9',
          type: 'follow',
          title: 'Started following CyberStyle Designs',
          subtitle: 'Futuristic fashion designer',
          timestamp: '2 days ago',
          imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
          username: 'cyberstyle_designs',
          userId: 'd_futuristic_cyber',
        },
        {
          id: '10',
          type: 'follow',
          title: 'Started following CleanLines Fashion',
          subtitle: 'Minimalist fashion designer',
          timestamp: '1 week ago',
          imageUrl: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
          username: 'cleanlines_fashion',
          userId: 'd_minimalist_clean',
        },
      ],
    },
    {
      title: 'Followers',
      icon: Users,
      color: '#06b6d4',
      items: [
        {
          id: '11',
          type: 'follower',
          title: 'Fashion Lover 1 started following you',
          subtitle: 'Passionate about style',
          timestamp: '1 day ago',
          imageUrl: 'https://images.unsplash.com/photo-1500000000001?w=150&h=150&fit=crop&crop=face',
          username: 'fashion_lover_1',
          userId: 'u_regular_1',
        },
        {
          id: '12',
          type: 'follower',
          title: 'Style Enthusiast started following you',
          subtitle: 'Trend follower',
          timestamp: '3 days ago',
          imageUrl: 'https://images.unsplash.com/photo-1500000000002?w=150&h=150&fit=crop&crop=face',
          username: 'style_enthusiast',
          userId: 'u_regular_2',
        },
      ],
    },
  ]);

  useEffect(() => {
    if (!hasSeenTouring) {
      setShowTouring(true);
      setTimeout(() => {
        setShowTouring(false);
        setHasSeenTouring(true);
      }, 4000);
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleItemPress = (item: ActivityItem) => {
    if (item.postId) {
      // Navigate to post
      console.log('Navigate to post:', item.postId);
    } else if (item.userId) {
      // Navigate to user profile
      router.push(`/(creator)/${item.userId}`);
    }
  };

  const getActiveSection = () => {
    return activityData.find(section => 
      section.title.toLowerCase().includes(activeTab.toLowerCase())
    ) || activityData[0];
  };

  const renderActivityItem = ({ item }: { item: ActivityItem }) => {
    const section = getActiveSection();
    
    return (
      <TouchableOpacity
        style={styles.activityItem}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.activityItemLeft}>
          <View style={[styles.activityIcon, { backgroundColor: section.color + '20' }]}>
            <section.icon size={20} color={section.color} />
          </View>
          
          <View style={styles.activityContent}>
            <Text style={styles.activityTitle} numberOfLines={2}>
              {item.title}
            </Text>
            <Text style={styles.activitySubtitle}>
              {item.subtitle}
            </Text>
            <Text style={styles.activityTimestamp}>
              {item.timestamp}
            </Text>
          </View>
        </View>

        <View style={styles.activityItemRight}>
          {item.imageUrl && (
            <ExpoImage
              source={{ uri: item.imageUrl }}
              style={styles.activityImage}
              contentFit="cover"
            />
          )}
          <ChevronRight size={16} color={activeTheme.colors.subtext} />
        </View>
      </TouchableOpacity>
    );
  };

  const renderTabButton = (tab: string, section: ActivitySection) => {
    const isActive = activeTab === tab;
    const itemCount = section.items.length;
    
    return (
      <TouchableOpacity
        key={tab}
        style={[styles.tabButton, isActive && styles.tabButtonActive]}
        onPress={() => setActiveTab(tab)}
      >
        <View style={[styles.tabIcon, { backgroundColor: section.color + '20' }]}>
          <section.icon size={20} color={isActive ? section.color : activeTheme.colors.subtext} />
        </View>
        <Text style={[styles.tabText, isActive && { color: section.color }]}>
          {section.title}
        </Text>
        <View style={[styles.tabBadge, { backgroundColor: section.color }]}>
          <Text style={styles.tabBadgeText}>{itemCount}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FixedNavigation currentScreen="activity" />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 60 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Activity</Text>
        
        <View style={styles.headerRight} />
      </View>

      {/* Tab Navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
      >
        {activityData.map((section) => {
          const tab = section.title.toLowerCase().replace(/\s+/g, '');
          return renderTabButton(tab, section);
        })}
      </ScrollView>

      {/* Activity Content */}
      <View style={styles.contentContainer}>
        <FlatList
          data={getActiveSection().items}
          renderItem={renderActivityItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[activeTheme.colors.primary]}
              tintColor={activeTheme.colors.primary}
            />
          }
        />
      </View>

      {/* Touring Tooltip */}
      {showTouring && (
        <View style={styles.touringContainer}>
          <View style={styles.touringTip}>
            <Text style={styles.touringText}>
              💡 Track all your fashion interactions and connections
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerRight: {
    width: 40,
  },
  tabsContainer: {
    paddingHorizontal: 15,
    gap: 12,
  },
  tabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
  },
  tabIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: activeTheme.colors.subtext,
  },
  tabBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  tabBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  contentContainer: {
    flex: 1,
    marginTop: 20,
  },
  listContainer: {
    paddingHorizontal: 15,
    paddingBottom: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: activeTheme.colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  activityItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 4,
    lineHeight: 20,
  },
  activitySubtitle: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
    marginBottom: 4,
  },
  activityTimestamp: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  activityItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  touringContainer: {
    position: 'absolute',
    top: 120,
    left: 20,
    right: 20,
    zIndex: 1000,
  },
  touringTip: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'center',
  },
  touringText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});

