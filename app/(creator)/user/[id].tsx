import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MessageCircle, Heart, Users, Share2, ShoppingBag, ArrowBigUp, ArrowBigDown, CircleCheck, LayoutGrid, Award, Star, TrendingUp } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { getUserById, getPostsByUserId } from '../../../constants/mockData';
import { getPostClothingInfo } from '../../../constants/mockData';
import { 
  getClothingTypeById, 
  getSustainableProductionOptionById,
  getFitById,
  getColorById,
  getFabricById,
  getSpecialityById
} from '../../../constants/clothingDetails';
import { formatSocialNumber } from '../../../utils/formatters';
import { ReanimatedPopcornButton } from '../../../components/ui/CreatorProfileShared';

const { width, height } = Dimensions.get('window');

// Dark theme colors
const darkTheme = {
  background: '#0e0e0e',
  card: '#1a1a1a',
  text: '#ffffff',
  subtext: '#a0a0a0',
  border: '#333333',
  primary: '#927AFF',
  secondary: '#A694FF',
  accent: '#F59E0B',
};

export default function UserProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = getUserById(id as string);
  const posts = getPostsByUserId(id as string);
  
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  
  // Animation values for disappearing header
  const lastScrollY = useSharedValue(0);
  const headerTranslateY = useSharedValue(0);
  
  // Local state for post interactions
  const [localPosts, setLocalPosts] = useState(
    posts.map(post => ({
      ...post,
      isLiked: false,
      isCommented: false,
      isShared: false,
    }))
  );

  // Reset local posts when user changes
  useEffect(() => {
    setLocalPosts(
      posts.map(post => ({
        ...post,
        isLiked: false,
        isCommented: false,
        isShared: false,
      }))
    );
  }, [id]);

  // Animated scroll handler for disappearing header
  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentScrollY = event.contentOffset.y;
      const diff = currentScrollY - lastScrollY.value;
      
      if (diff > 5 && currentScrollY > 50) {
        // Scrolling down - hide header
        headerTranslateY.value = withTiming(-100, { duration: 200 });
      } else if (diff < -5) {
        // Scrolling up - show header
        headerTranslateY.value = withTiming(0, { duration: 200 });
      }
      
      lastScrollY.value = currentScrollY;
    },
  });

  // Animated style for header
  const animatedHeaderStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: headerTranslateY.value }],
    };
  });

  if (!user || user.isDesigner) {
    return (
      <View style={styles.container}>
        <Animated.View style={[styles.fixedHeader, { paddingTop: insets.top + 15 }, animatedHeaderStyle]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={darkTheme.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>User Profile</Text>
          <View style={styles.headerSpacer} />
        </Animated.View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>User not found</Text>
        </View>
      </View>
    );
  }

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
  };

  const handleShare = () => {
    setIsSharing(true);
    setTimeout(() => setIsSharing(false), 2000);
  };

  const handleUpvote = (postId: string) => {
    setLocalPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId
          ? { 
              ...post, 
              isLiked: !post.isLiked, 
              upvotes: post.isLiked ? post.upvotes - 1 : post.upvotes + 1 
            }
          : post
      )
    );
  };

  const handleComment = (postId: string) => {
    setLocalPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, isCommented: !post.isCommented } : post
      )
    );
  };

  const handleContentShare = (postId: string) => {
    setLocalPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === postId ? { ...post, isShared: true } : post
      )
    );
    setTimeout(() => {
      setLocalPosts(prevPosts =>
        prevPosts.map(post =>
          post.id === postId ? { ...post, isShared: false } : post
        )
      );
    }, 2000);
  };

  return (
    <View style={styles.container}>
      {/* Header embedded as layer over content */}
      <Animated.View style={[styles.fixedHeader, { paddingTop: insets.top + 10 }, animatedHeaderStyle]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color={darkTheme.text} size={24} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{user.username}</Text>
          <CircleCheck 
            size={18} 
            color={darkTheme.primary}
            fill={darkTheme.primary}
          />
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleShare} style={styles.headerActionButton}>
            <Share2 size={20} color={isSharing ? darkTheme.primary : darkTheme.text} />
            <Text style={[styles.headerActionText, { color: darkTheme.text }, isSharing && { color: darkTheme.primary }]}>
              Share
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleFollow} style={styles.headerActionButton}>
            <Heart 
              size={20} 
              color={isFollowing ? "#EF4444" : darkTheme.text}
              fill={isFollowing ? "#EF4444" : "transparent"}
            />
            <Text style={[styles.headerActionText, { color: darkTheme.text }, isFollowing && { color: "#EF4444" }]}>
              {isFollowing ? 'Following' : 'Follow'}
            </Text>
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: insets.top + 60 }}
      >
        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{formatSocialNumber(user.followerCount)}</Text>
              <Users size={16} color="white" />
            </View>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValueLarge}>{user.postsCount}</Text>
            <Text style={styles.statLabel}>Designs</Text>
          </View>
          <View style={styles.statItem}>
            <View style={styles.statValueContainer}>
              <Text style={styles.statValue}>{formatSocialNumber(user.dcPoints || 0)}</Text>
              <Star size={16} color="#FFD700" />
            </View>
            <Text style={styles.statLabel}>DC</Text>
          </View>
        </View>

        {/* Profile Image */}
        <View style={styles.profileImageContainer}>
          <View style={styles.profileImageWrapper}>
            <Image
              source={{ uri: 'https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg' }}
              style={styles.profileImage}
            />
          </View>
          <View style={styles.avatarContainer}>
            <View style={styles.avatarBorder}>
            <Image
              source={{ uri: user.avatar }}
              style={[styles.avatar, styles.circleAvatar]}
              contentFit="cover"
              transition={300}
            />
            </View>
          </View>
        </View>

        {/* Bio Section */}
        <View style={styles.bioSection}>
          <View style={styles.nameDresscodeContainer}>
            <Text style={styles.nameText}>{user.name || user.username}</Text>
            <Text style={styles.dresscodeText}>Casual</Text>
          </View>
          
          {(user.bio || user.quote) && (
            <View style={styles.bioContainerWrapper}>
              <View style={styles.bioHighlightTopLeft} />
              <View style={styles.bioHighlightBottomRight} />
              <Text style={styles.bioText}>
                {user.quote ? `"${user.quote}"` : user.bio}
              </Text>
            </View>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'posts' && styles.activeTab]} 
            onPress={() => setActiveTab('posts')}
          >
            <LayoutGrid size={28} color={activeTab === 'posts' ? darkTheme.primary : darkTheme.subtext} />
            <Text style={[styles.tabLabel, { color: activeTab === 'posts' ? darkTheme.primary : darkTheme.subtext }]}>
              Posts
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'awards' && styles.activeTab]} 
            onPress={() => setActiveTab('awards')}
          >
            <Award size={28} color={activeTab === 'awards' ? darkTheme.primary : darkTheme.subtext} />
            <Text style={[styles.tabLabel, { color: activeTab === 'awards' ? darkTheme.primary : darkTheme.subtext }]}>
              Awards
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tabItem, activeTab === 'aftermarket' && styles.activeTab]} 
            onPress={() => setActiveTab('aftermarket')}
          >
            <ShoppingBag size={28} color={activeTab === 'aftermarket' ? darkTheme.primary : darkTheme.subtext} />
            <Text style={[styles.tabLabel, { color: activeTab === 'aftermarket' ? darkTheme.primary : darkTheme.subtext }]}>
              Aftermarket
            </Text>
          </TouchableOpacity>
        </View>

        {/* Highlights Section */}
        <View style={styles.highlightsSection}>
          <Text style={styles.sectionTitle}>Highlights</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.highlightsScroll}>
            {localPosts.slice(0, 4).map((post, index) => (
              <TouchableOpacity key={post.id} style={styles.highlightItem}>
                <Image source={{ uri: post.imageUrl }} style={styles.highlightImage} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Content Grid */}
        {activeTab === 'posts' && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>For You</Text>
            <View style={styles.gridContainer}>
              {localPosts.map((post) => (
                <View key={post.id} style={styles.gridItem}>
                  <Image source={{ uri: post.imageUrl }} style={styles.gridImage} />
                  
                  {/* Clothing Details Overlay */}
                  {(() => {
                    const clothingInfo = getPostClothingInfo(post.id);
                    if (!clothingInfo) return null;
                    
                    return (
                      <View style={styles.clothingDetailsOverlay}>
                        <View style={styles.clothingDetailsContainer}>
                          {clothingInfo.clothingType && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailText}>
                                {getClothingTypeById(clothingInfo.clothingType)?.label || clothingInfo.clothingType}
                              </Text>
                            </View>
                          )}
                          
                          {clothingInfo.clothingDetails?.fit && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailText}>
                                {getFitById(clothingInfo.clothingDetails.fit)?.label.replace(' Fit', '') || clothingInfo.clothingDetails.fit}
                              </Text>
                            </View>
                          )}
                          
                          {clothingInfo.clothingDetails?.fabric && (
                            <View style={styles.detailBadge}>
                              <Text style={styles.detailText}>
                                {getFabricById(clothingInfo.clothingDetails.fabric)?.label || clothingInfo.clothingDetails.fabric}
                              </Text>
                            </View>
                          )}
                          
                          {clothingInfo.sustainableOptions && clothingInfo.sustainableOptions.length > 0 && (
                            <View style={styles.sustainableBadge}>
                              <Text style={styles.sustainableText}>
                                {getSustainableProductionOptionById(clothingInfo.sustainableOptions[0])?.label.split(' ')[0] || 'Eco'}
                              </Text>
                            </View>
                          )}
                          
                          {clothingInfo.clothingDetails?.colors && clothingInfo.clothingDetails.colors.length > 0 && (
                            <View style={styles.colorsContainer}>
                              {clothingInfo.clothingDetails.colors.slice(0, 3).map((colorId) => {
                                const color = getColorById(colorId);
                                return color ? (
                                  <View 
                                    key={colorId} 
                                    style={[styles.colorDot, { backgroundColor: color.hex }]} 
                                  />
                                ) : null;
                              })}
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })()}
                  
                  {post.moqStatus !== undefined && (
                    <View style={styles.moqBadge}>
                      <Text style={styles.moqText}>{post.moqStatus}%</Text>
                    </View>
                  )}
                  <View style={styles.gridActions}>
                    <ReanimatedPopcornButton
                      onPress={() => handleUpvote(post.id)}
                      isLiked={post.isLiked}
                      likes={post.upvotes}
                    />
                    <TouchableOpacity onPress={() => handleComment(post.id)} style={styles.actionButton}>
                      <MessageCircle size={24} color={post.isCommented ? darkTheme.secondary : 'white'} />
                      <Text style={styles.actionText}>{formatSocialNumber(post.commentCount)}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => handleContentShare(post.id)} style={styles.actionButton}>
                      <Share2 size={24} color={post.isShared ? darkTheme.accent : 'white'} />
                      <Text style={styles.actionText}>Share</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {activeTab === 'awards' && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>Awards & Achievements</Text>
            <View style={styles.emptyState}>
              <Award size={48} color={darkTheme.subtext} />
              <Text style={styles.emptyStateText}>No awards yet</Text>
            </View>
          </View>
        )}

        {activeTab === 'aftermarket' && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>Aftermarket Items</Text>
            <View style={styles.emptyState}>
              <ShoppingBag size={48} color={darkTheme.subtext} />
              <Text style={styles.emptyStateText}>No items for sale</Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: darkTheme.background,
  },
  
  // Fixed Header - now positioned as overlay with transparent background
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingBottom: 10,
    backgroundColor: 'transparent', // Made transparent
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    justifyContent: 'center',
    marginRight: 80,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: darkTheme.text,
  },
  headerSpacer: {
    width: 24,
  },
  backButton: {
    padding: 8,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  headerActionButton: {
    alignItems: 'center',
    gap: 4,
  },
  headerActionText: {
    fontSize: 12,
    fontWeight: '500',
  },

  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: darkTheme.subtext,
  },

  // User Profile Styles (Circle Avatar)
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '90%',
    height: 60,
    marginTop: 10,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    paddingVertical: 12,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  statValueLarge: {
    color: 'white',
    fontSize: 20,
    fontWeight: '700',
  },
  statLabel: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
  profileImageContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  profileImageWrapper: {
    width: width * 0.8,
    aspectRatio: 0.8,
    overflow: 'hidden',
    backgroundColor: darkTheme.card,
    borderTopLeftRadius: width * 0.4,
    borderTopRightRadius: width * 0.4,
  },
  profileImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  avatarContainer: {
    position: 'absolute',
    bottom: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: darkTheme.primary,
    borderWidth: 3,
    borderColor: darkTheme.background,
  },
  avatarBorder: {
    width: 54,
    height: 54,
    borderRadius: 27,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  circleAvatar: {
    borderRadius: 27,
  },
  bioSection: {
    marginTop: 40,
    paddingHorizontal: 20,
  },
  nameDresscodeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  nameText: {
    fontSize: 18,
    color: darkTheme.text,
    fontWeight: '600',
    flex: 1,
  },
  dresscodeText: {
    fontSize: 14,
    color: darkTheme.subtext,
    fontWeight: '500',
  },
  bioContainerWrapper: {
    alignSelf: 'center',
    maxWidth: width * 0.9,
    padding: 16,
    borderRadius: 20,
    position: 'relative',
    backgroundColor: darkTheme.card,
    marginBottom: 16,
  },
  bioHighlightTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 32,
    height: 32,
    borderTopLeftRadius: 20,
    backgroundColor: `${darkTheme.primary}40`,
  },
  bioHighlightBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderBottomRightRadius: 20,
    backgroundColor: `${darkTheme.primary}40`,
  },
  bioText: {
    fontSize: 14,
    color: darkTheme.text,
    textAlign: 'center',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  tabsContainer: {
    flexDirection: 'row',
    marginTop: 32,
    borderBottomWidth: 1,
    borderBottomColor: darkTheme.border,
    paddingBottom: 12,
    marginHorizontal: 20,
    height: 60,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: darkTheme.primary,
  },
  tabLabel: {
    textAlign: 'center',
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  highlightsSection: {
    marginTop: 24,
    paddingLeft: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: darkTheme.text,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  highlightsScroll: {
    gap: 12,
    paddingRight: 20,
  },
  highlightItem: {
    width: 140,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
  },
  highlightImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

  // Common Content Styles
  contentGridSection: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  gridContainer: {
    gap: 16,
  },
  gridItem: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    backgroundColor: darkTheme.card,
    overflow: 'hidden',
    position: 'relative',
  },
  gridImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  moqBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: darkTheme.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moqText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  gridActions: {
    position: 'absolute',
    bottom: 16,
    right: 12,
    gap: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    padding: 8,
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: darkTheme.subtext,
    fontWeight: '500',
  },
  clothingDetailsOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
  },
  clothingDetailsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  detailBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  detailText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '500',
    textShadow: '0px 1px 3px rgba(0, 0, 0, 0.75)',
  },
  sustainableBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.3)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  sustainableText: {
    color: 'white',
    fontSize: 9,
    fontWeight: '500',
    textShadow: '0px 1px 3px rgba(0, 0, 0, 0.75)',
  },
  colorsContainer: {
    flexDirection: 'row',
    gap: 2,
    alignItems: 'center',
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
});