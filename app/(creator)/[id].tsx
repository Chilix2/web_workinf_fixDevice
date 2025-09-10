import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MessageCircle, Heart, Users, Share2, ShoppingBag, ArrowBigUp, ArrowBigDown, CircleCheck, LayoutGrid, Award, Star, TrendingUp, Palette } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
// TODO: Replace expo-av with expo-video when migrating to SDK 54+
import { Video, ResizeMode, AVPlaybackStatus } from 'expo-av';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { getUserById, getPostsByUserId } from '../../constants/mockData';
import StoryRing from '../../components/ui/StoryRing';
import { formatSocialNumber } from '../../utils/formatters';

const { width, height } = Dimensions.get('window');
const GRID_SPACING = 12;
const CARD_WIDTH = (width - 60) / 2; // 20px margin + 12px spacing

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

// Reanimated Popcorn Button Component
const ReanimatedPopcornButton = ({ onPress, isLiked, likes }) => {
  const scaleAnim = useSharedValue(1);
  const popcornAnim1 = useSharedValue(0);
  const popcornAnim2 = useSharedValue(0);

  useEffect(() => {
    if (isLiked) {
      scaleAnim.value = withSpring(1.2, { damping: 8, stiffness: 150 });
      popcornAnim1.value = withTiming(1, { duration: 800 });
      popcornAnim2.value = withTiming(1, { duration: 800 });
      
      setTimeout(() => {
        scaleAnim.value = withSpring(1);
        popcornAnim1.value = withTiming(0);
        popcornAnim2.value = withTiming(0);
      }, 800);
    } else {
      scaleAnim.value = withSpring(1);
    }
  }, [isLiked]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const popcornStyle1 = useAnimatedStyle(() => ({
    position: 'absolute',
    top: -8,
    left: '30%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: darkTheme.primary,
    opacity: interpolate(
      popcornAnim1.value,
      [0, 0.5, 1],
      [0, 1, 0],
      Extrapolate.CLAMP
    ),
    transform: [
      {
        translateY: interpolate(
          popcornAnim1.value,
          [0, 0.5, 1],
          [0, -20, -10],
          Extrapolate.CLAMP
        ),
      },
      {
        scale: interpolate(
          popcornAnim1.value,
          [0, 0.5, 1],
          [1, 1.5, 1],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  const popcornStyle2 = useAnimatedStyle(() => ({
    position: 'absolute',
    top: -5,
    right: '30%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: darkTheme.primary,
    opacity: interpolate(
      popcornAnim2.value,
      [0, 0.5, 1],
      [0, 1, 0],
      Extrapolate.CLAMP
    ),
    transform: [
      {
        translateY: interpolate(
          popcornAnim2.value,
          [0, 0.5, 1],
          [0, -25, -15],
          Extrapolate.CLAMP
        ),
      },
      {
        scale: interpolate(
          popcornAnim2.value,
          [0, 0.5, 1],
          [1, 1.2, 1],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  return (
    <TouchableOpacity onPress={onPress} style={styles.actionButton}>
      <View style={{ position: 'relative' }}>
        <Animated.View style={iconAnimatedStyle}>
          <ArrowBigUp size={28} color={isLiked ? darkTheme.primary : 'white'} />
        </Animated.View>
        <Animated.View style={popcornStyle1} />
        <Animated.View style={popcornStyle2} />
      </View>
      <Text style={styles.actionText}>{formatSocialNumber(likes)}</Text>
    </TouchableOpacity>
  );
};

// Product Card Component
const ProductCard = ({ product, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.productCard}>
      <View style={styles.productImageContainer}>
        <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.productGradient}
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>€{product.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Category Tab Component
const CategoryTab = ({ category, isActive, onPress }) => {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.categoryTab, isActive && styles.activeCategoryTab]}
    >
      <Text style={[styles.categoryTabText, isActive && styles.activeCategoryTabText]}>
        {category}
      </Text>
    </TouchableOpacity>
  );
};

// User Profile Layout (Circle Avatar)
const UserProfileLayout = ({ user, posts, localPosts, activeTab, setActiveTab, handleUpvote, handleComment, handleContentShare, insets, router, isFollowing, isSharing, handleFollow, handleShare }) => {
  return (
    <>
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
          <StoryRing
            user={user}
            size={60}
            onPress={() => {
              // Navigate to story viewer if user has stories
              console.log('Story pressed for user:', user.id);
            }}
          />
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
    </>
  );
};

// Designer Profile Layout (Square Avatar) - Enhanced with Video Header
const DesignerProfileLayout = ({ user, posts, localPosts, activeTab, setActiveTab, handleUpvote, handleComment, handleContentShare, insets, router, isFollowing, isSharing, handleFollow, handleShare }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const categories = ['All', 'Pants', 'T-Shirt', 'Shorts', 'Jackets', 'Accessories'];
  
  const mockProducts = [
    { id: 1, name: 'Future Denim', price: 299, imageUrl: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg' },
    { id: 2, name: 'Neon Tee', price: 89, imageUrl: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg' },
    { id: 3, name: 'Cyber Shorts', price: 149, imageUrl: 'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg' },
    { id: 4, name: 'Hologram Jacket', price: 449, imageUrl: 'https://images.pexels.com/photos/2783873/pexels-photo-2783873.jpeg' },
    { id: 5, name: 'Digital Hoodie', price: 199, imageUrl: 'https://images.pexels.com/photos/2866119/pexels-photo-2866119.jpeg' },
    { id: 6, name: 'Pixel Pants', price: 259, imageUrl: 'https://images.pexels.com/photos/2887766/pexels-photo-2887766.jpeg' },
  ];

  return (
    <>
      {/* New Designer Section */}
      <View style={styles.newDesignerSection}>
        <Image
          source={{ uri: user.avatar }}
          style={styles.newDesignerAvatar}
        />
        <Text style={styles.newDesignerName}>{user.name || user.username}</Text>
        <View style={styles.newDesignerBadge}>
          <Palette size={14} color="white" />
          <Text style={styles.newDesignerBadgeText}>Designer</Text>
        </View>
      </View>

      {/* Category Tabs */}
      <View style={styles.categoryTabsContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabsScroll}
        >
          {categories.map((category) => (
            <CategoryTab
              key={category}
              category={category}
              isActive={selectedCategory === category}
              onPress={() => setSelectedCategory(category)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Products Section */}
      <View style={styles.productsSection}>
        <Text style={styles.productsSectionTitle}>Latest Drops</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.productsScroll}
        >
          {mockProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onPress={() => console.log('Product pressed:', product.name)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Designer Tabs */}
      <View style={styles.designerTabsContainer}>
        <TouchableOpacity 
          style={[styles.designerTabItem, activeTab === 'posts' && styles.designerActiveTab]} 
          onPress={() => setActiveTab('posts')}
        >
          <LayoutGrid size={24} color={activeTab === 'posts' ? darkTheme.primary : darkTheme.subtext} />
          <Text style={[styles.designerTabLabel, { color: activeTab === 'posts' ? darkTheme.primary : darkTheme.subtext }]}>
            Portfolio
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.designerTabItem, activeTab === 'collections' && styles.designerActiveTab]} 
          onPress={() => setActiveTab('collections')}
        >
          <Star size={24} color={activeTab === 'collections' ? darkTheme.primary : darkTheme.subtext} />
          <Text style={[styles.designerTabLabel, { color: activeTab === 'collections' ? darkTheme.primary : darkTheme.subtext }]}>
            Collections
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.designerTabItem, activeTab === 'awards' && styles.designerActiveTab]} 
          onPress={() => setActiveTab('awards')}
        >
          <Award size={24} color={activeTab === 'awards' ? darkTheme.primary : darkTheme.subtext} />
          <Text style={[styles.designerTabLabel, { color: activeTab === 'awards' ? darkTheme.primary : darkTheme.subtext }]}>
            Awards
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.designerTabItem, activeTab === 'aftermarket' && styles.designerActiveTab]} 
          onPress={() => setActiveTab('aftermarket')}
        >
          <ShoppingBag size={24} color={activeTab === 'aftermarket' ? darkTheme.primary : darkTheme.subtext} />
          <Text style={[styles.designerTabLabel, { color: activeTab === 'aftermarket' ? darkTheme.primary : darkTheme.subtext }]}>
            Shop
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

export default function CreatorProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = getUserById(id as string);
  const posts = getPostsByUserId(id as string);
  const videoRef = useRef<Video>(null);
  
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [videoLoaded, setVideoLoaded] = useState(false);
  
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

  // Video status handler for iOS optimization
  const onPlaybackStatusUpdate = (status: AVPlaybackStatus) => {
    if (status.isLoaded) {
      setVideoLoaded(true);
      if (Platform.OS === 'ios' && videoRef.current) {
        // iOS-specific optimizations
        videoRef.current.setStatusAsync({
          shouldPlay: true,
          isLooping: true,
          isMuted: true,
          rate: 1.0,
          volume: 0,
        });
      }
    }
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={[styles.headerContent, { paddingTop: insets.top + 15 }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={darkTheme.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>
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
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Main Header Container with Embedded Video - Now inside ScrollView */}
        {user.isDesigner && (
          <View style={styles.mainHeaderContainer}>
            {/* Video Background for Designers */}
            <Video
              ref={videoRef}
              source={{ uri: 'https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_30fps.mp4' }}
              style={styles.videoBackground}
              shouldPlay={true}
              isLooping={true}
              isMuted={true}
              resizeMode={ResizeMode.COVER}
              onPlaybackStatusUpdate={onPlaybackStatusUpdate}
              useNativeControls={false}
              progressUpdateIntervalMillis={1000}
              positionMillis={0}
              // iOS-specific props for better performance
              {...(Platform.OS === 'ios' && {
                preferredForwardBufferDuration: 4,
                allowsExternalPlayback: false,
                usePoster: false,
              })}
            />

            {/* Centered Tagline */}
            <View style={styles.taglineContainer}>
              <Text style={styles.mainTagline}>Future is colorful</Text>
            </View>

            {/* Stats Overlay */}
            <View style={styles.statsOverlay}>
              <View style={styles.overlayStatItem}>
                <Text style={styles.overlayStatValue}>{formatSocialNumber(user.followerCount)}</Text>
                <Text style={styles.overlayStatLabel}>Followers</Text>
              </View>
              <View style={styles.overlayStatDivider} />
              <View style={styles.overlayStatItem}>
                <Text style={styles.overlayStatValue}>{user.postsCount}</Text>
                <Text style={styles.overlayStatLabel}>Designs</Text>
              </View>
              <View style={styles.overlayStatDivider} />
              <View style={styles.overlayStatItem}>
                <Text style={styles.overlayStatValue}>{formatSocialNumber(user.impressions)}</Text>
                <Text style={styles.overlayStatLabel}>Impressions</Text>
              </View>
            </View>

            {/* Header Content (Navigation) - Now flows naturally */}
            <View style={[styles.headerContent, { paddingTop: insets.top + 10 }]}>
              <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                <ArrowLeft color="white" size={24} />
              </TouchableOpacity>
              <View style={styles.headerTitleContainer}>
                <Text style={[styles.headerTitle, { color: "white" }]}>
                  {user.username}
                </Text>
                <CircleCheck 
                  size={18} 
                  color="#FFD700"
                  fill="#FFD700"
                />
              </View>
              <View style={styles.headerActions}>
                <TouchableOpacity onPress={handleShare} style={styles.headerActionButton}>
                  <Share2 size={20} color={isSharing ? darkTheme.primary : "white"} />
                  <Text style={[styles.headerActionText, { color: "white" }, isSharing && { color: darkTheme.primary }]}>
                    Share
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleFollow} style={styles.headerActionButton}>
                  <Heart 
                    size={20} 
                    color={isFollowing ? "#EF4444" : "white"}
                    fill={isFollowing ? "#EF4444" : "transparent"}
                  />
                  <Text style={[styles.headerActionText, { color: "white" }, isFollowing && { color: "#EF4444" }]}>
                    {isFollowing ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Header for non-designers */}
        {!user.isDesigner && (
          <View style={[styles.headerContent, { paddingTop: insets.top + 15 }]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft color={darkTheme.text} size={24} />
            </TouchableOpacity>
            <View style={styles.headerTitleContainer}>
              <Text style={[styles.headerTitle, { color: darkTheme.text }]}>
                {user.username}
              </Text>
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
          </View>
        )}

        {/* Render different layouts based on user type */}
        {user.isDesigner ? (
          <DesignerProfileLayout 
            user={user}
            posts={posts}
            localPosts={localPosts}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            handleUpvote={handleUpvote}
            handleComment={handleComment}
            handleContentShare={handleContentShare}
            insets={insets}
            router={router}
            isFollowing={isFollowing}
            isSharing={isSharing}
            handleFollow={handleFollow}
            handleShare={handleShare}
          />
        ) : (
          <UserProfileLayout 
            user={user}
            posts={posts}
            localPosts={localPosts}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            handleUpvote={handleUpvote}
            handleComment={handleComment}
            handleContentShare={handleContentShare}
            insets={insets}
            router={router}
            isFollowing={isFollowing}
            isSharing={isSharing}
            handleFollow={handleFollow}
            handleShare={handleShare}
          />
        )}

        {/* Content Grid - Common for both layouts */}
        {activeTab === 'posts' && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>{user.isDesigner ? 'Latest Designs' : 'For You'}</Text>
            <View style={styles.gridContainer}>
              {localPosts.map((post) => (
                <View key={post.id} style={styles.gridItem}>
                  <Image source={{ uri: post.imageUrl }} style={styles.gridImage} />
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

        {activeTab === 'collections' && user.isDesigner && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>Collections</Text>
            <View style={styles.emptyState}>
              <Star size={48} color={darkTheme.subtext} />
              <Text style={styles.emptyStateText}>No collections yet</Text>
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
            <Text style={styles.sectionTitle}>{user.isDesigner ? 'Shop' : 'Aftermarket Items'}</Text>
            <View style={styles.emptyState}>
              <ShoppingBag size={48} color={darkTheme.subtext} />
              <Text style={styles.emptyStateText}>No items for sale</Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: darkTheme.background,
  },
  
  // Main Header Container - 1:1 aspect ratio with iOS notch consideration
  mainHeaderContainer: {
    width: '100%',
    height: width + 44, // 1:1 aspect ratio + 44px for iOS notch
    position: 'relative',
    overflow: 'hidden', // Ensure video doesn't overflow on iOS
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingBottom: 10,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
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
  
  // Video Background Styles - Optimized for iOS
  videoBackground: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000', // Fallback background for iOS
  },
  taglineContainer: {
    position: 'absolute',
    top: '35%',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  mainTagline: {
    fontSize: 36,
    fontWeight: '900',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  statsOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 20,
    right: 20,
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'transparent',
  },
  overlayStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  overlayStatValue: {
    fontSize: 20,
    fontWeight: '700',
    color: 'white',
  },
  overlayStatLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  overlayStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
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

  // New Designer Section
  newDesignerSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: darkTheme.border,
  },
  newDesignerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 12,
  },
  newDesignerName: {
    fontSize: 24,
    fontWeight: '700',
    color: darkTheme.text,
    marginBottom: 8,
  },
  newDesignerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: darkTheme.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  newDesignerBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
    textTransform: 'uppercase',
  },

  // Category Tabs
  categoryTabsContainer: {
    marginBottom: 20,
  },
  categoryTabsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: darkTheme.card,
    borderWidth: 1,
    borderColor: darkTheme.border,
  },
  activeCategoryTab: {
    backgroundColor: darkTheme.primary,
    borderColor: darkTheme.primary,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: darkTheme.subtext,
  },
  activeCategoryTabText: {
    color: 'white',
  },

  // Products Section
  productsSection: {
    marginBottom: 24,
  },
  productsSectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: darkTheme.text,
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  productsScroll: {
    paddingHorizontal: 20,
    gap: GRID_SPACING,
  },
  productCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: darkTheme.card,
  },
  productImageContainer: {
    flex: 1,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  productInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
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
    resizeMode: 'cover',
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

  // Designer Profile Styles (Square Avatar)
  designerTabsContainer: {
    flexDirection: 'row',
    marginTop: 32,
    borderBottomWidth: 1,
    borderBottomColor: darkTheme.border,
    paddingBottom: 12,
    marginHorizontal: 20,
    height: 60,
  },
  designerTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  designerActiveTab: {
    borderBottomWidth: 2,
    borderBottomColor: darkTheme.primary,
  },
  designerTabLabel: {
    textAlign: 'center',
    marginTop: 4,
    fontSize: 12,
    fontWeight: '600',
  },

  // Common Content Styles
  contentGridSection: {
    marginTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 100,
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
});