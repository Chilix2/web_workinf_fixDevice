import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, MessageCircle, Heart, Users, Share2, ShoppingBag, ArrowBigUp, ArrowBigDown, CircleCheck, LayoutGrid, Award, Star, TrendingUp, Palette } from 'lucide-react-native';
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
import { getDesignerPosts } from '../../../constants/mockUserSearchData';
import { 
  getClothingTypeById, 
  getSustainableProductionOptionById,
  getFitById,
  getColorById,
  getFabricById,
  getSpecialityById
} from '../../../constants/clothingDetails';
import { formatSocialNumber } from '../../../utils/formatters';
import { ReanimatedPopcornButton, ProductCard, CategoryTab } from '../../../components/ui/CreatorProfileShared';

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

export default function DesignerProfile() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = getUserById(id as string);
  const posts = getPostsByUserId(id as string);
  
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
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

  // Function to get items for scrollable container (set items first, then other designer items)
  const getScrollableItems = () => {
    const currentUser = user;
    if (!currentUser) return [];

    // Mock set data - in production this would come from the database
    const designerSets: Record<string, string[]> = {
      'd_couture_elena': ['elena_post_1', 'elena_post_2'],
      'designer_2': ['marco_post_1', 'marco_post_2'],
      'designer_3': ['zara_post_1'],
      'designer_4': ['yuki_post_1'],
      'designer_5': ['alessandro_post_1'],
    };

    let setItems: any[] = [];
    let otherItems: any[] = [];

    // Get items from the designer's set
    const setPostIds = designerSets[currentUser.id] || [];
    if (setPostIds.length > 0) {
      const designerPosts = getDesignerPosts(currentUser.id);
      setItems = designerPosts.filter((post: any) => 
        setPostIds.includes(post.id)
      );
    }

    // Get other items from the designer (not in the set)
    const allDesignerPosts = getDesignerPosts(currentUser.id);
    otherItems = allDesignerPosts.filter((post: any) => 
      !setItems.some(setItem => setItem.id === post.id)
    );

    // If no designer posts available, use the existing posts data
    if (allDesignerPosts.length === 0) {
      const existingPosts = posts.map(post => ({
        id: post.id,
        title: `Design ${post.id.slice(-2)}`,
        imageUrl: post.imageUrl,
        likes: post.upvotes,
        category: 'fashion'
      }));
      setItems = existingPosts.slice(0, 3);
      otherItems = existingPosts.slice(3);
    }

    // If no set items, get first few posts as "set items"
    if (setItems.length === 0 && allDesignerPosts.length > 0) {
      setItems = allDesignerPosts.slice(0, 3); // Take first 3 as "set items"
      otherItems = allDesignerPosts.slice(3);
    }

    // Combine set items first, then other items, max 10 total
    const combinedItems = [...setItems, ...otherItems].slice(0, 10);
    
    return combinedItems;
  };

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

  if (!user || !user.isDesigner) {
    return (
      <View style={styles.container}>
        <Animated.View style={[styles.fixedHeader, { paddingTop: insets.top + 15 }, animatedHeaderStyle]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft color={darkTheme.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Designer Profile</Text>
          <View style={styles.headerSpacer} />
        </Animated.View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Designer not found</Text>
        </View>
      </View>
    );
  }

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
    <View style={styles.container}>
      {/* Header embedded as layer over video content */}
      <Animated.View style={[styles.fixedHeader, { paddingTop: insets.top + 10 }, animatedHeaderStyle]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft color="white" size={24} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{user.username}</Text>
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
      </Animated.View>

      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: insets.top + 60 }}
      >
        {/* Main Header Container with 1x1 Highlight Video Component */}
        <View style={styles.mainHeaderContainer}>
          {/* 1x1 Highlight Video Component */}
          <TouchableOpacity onPress={() => {}} style={styles.highlightVideoContainer}>
            <Image 
              source={{ uri: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop' }} 
              style={styles.highlightVideoImage} 
            />
            
            {/* Dark overlay */}
            <View style={styles.darkOverlay} />
            
            {/* Play overlay */}
            <View style={styles.playOverlay}>
              <View style={styles.playIcon}>
                <Text style={styles.playIconText}>▶</Text>
              </View>
            </View>

            {/* Designer Name Overlay */}
            <View style={styles.designerNameOverlay}>
              <Text style={styles.designerNameText}>{user.name || user.username}</Text>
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
          </TouchableOpacity>
        </View>

        {/* New Designer Section with Left Carousel */}
        <View style={styles.designerWithCarouselSection}>
          {/* Left side - Other Items Carousel */}
          <View style={styles.leftCarouselContainer}>
            <Text style={styles.carouselTitle}>Other Items</Text>
            <ScrollView 
              vertical
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.verticalCarouselScroll}
            >
              {getScrollableItems().slice(0, 5).map((item, index) => (
                <TouchableOpacity 
                  key={item.id} 
                  style={styles.carouselItemCard}
                  onPress={() => console.log('Item pressed:', item.title)}
                >
                  <Image source={{ uri: item.imageUrl }} style={styles.carouselItemImage} />
                  <View style={styles.carouselItemOverlay}>
                    {index < 3 && (
                      <View style={styles.carouselSetIndicator}>
                        <Text style={styles.carouselSetText}>SET</Text>
                      </View>
                    )}
                    <View style={styles.carouselItemStats}>
                      <Heart size={10} color="white" fill="white" />
                      <Text style={styles.carouselItemLikes}>{item.likes}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Right side - Designer Info */}
          <View style={styles.rightDesignerInfo}>
            <Image
              source={{ uri: user.avatar }}
              style={styles.carouselDesignerAvatar}
            />
            <Text style={styles.carouselDesignerName}>{user.name || user.username}</Text>
            <View style={styles.carouselDesignerBadge}>
              <Palette size={12} color="white" />
              <Text style={styles.carouselDesignerBadgeText}>Designer</Text>
            </View>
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

        {/* Content Grid */}
        {activeTab === 'posts' && (
          <View style={styles.contentGridSection}>
            <Text style={styles.sectionTitle}>Latest Designs</Text>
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

        {activeTab === 'collections' && (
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
            <Text style={styles.sectionTitle}>Shop</Text>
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
    color: 'white',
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
  
  // Main Header Container - 1:1 aspect ratio
  mainHeaderContainer: {
    width: '100%',
    height: width, // 1:1 aspect ratio (square)
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  
  // 1x1 Highlight Video Component Styles
  highlightVideoContainer: {
    width: width - 40, // Full width minus padding
    height: width - 40, // Square aspect ratio
    borderRadius: 20, // Rounded corners like highlight component
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#000', // Fallback background
  },
  
  highlightVideoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)', // Subtle dark overlay
    zIndex: 1,
  },
  
  playOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
  },
  
  playIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  playIconText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 2, // Slight offset for visual centering
  },
  
  designerNameOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    zIndex: 2,
  },
  
  designerNameText: {
    fontSize: 24,
    fontWeight: '900',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  statsOverlay: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(0, 0, 0, 0.4)', // Semi-transparent background
    zIndex: 2,
  },
  overlayStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  overlayStatValue: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
  },
  overlayStatLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 2,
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

  // Designer Section with Left Carousel
  designerWithCarouselSection: {
    flexDirection: 'row',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: darkTheme.border,
    gap: 20,
  },

  // Left Carousel Container
  leftCarouselContainer: {
    flex: 1,
    maxWidth: 120,
  },
  carouselTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: darkTheme.text,
    marginBottom: 12,
  },
  verticalCarouselScroll: {
    gap: 8,
  },
  carouselItemCard: {
    width: 100,
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: darkTheme.card,
    position: 'relative',
  },
  carouselItemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  carouselItemOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'space-between',
    padding: 6,
  },
  carouselSetIndicator: {
    alignSelf: 'flex-start',
    backgroundColor: darkTheme.primary,
    borderRadius: 6,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  carouselSetText: {
    fontSize: 8,
    fontWeight: '700',
    color: 'white',
    textTransform: 'uppercase',
  },
  carouselItemStats: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    gap: 3,
  },
  carouselItemLikes: {
    fontSize: 10,
    color: 'white',
    fontWeight: '500',
  },

  // Right Designer Info
  rightDesignerInfo: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  carouselDesignerAvatar: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginBottom: 12,
  },
  carouselDesignerName: {
    fontSize: 22,
    fontWeight: '700',
    color: darkTheme.text,
    marginBottom: 8,
    textAlign: 'center',
  },
  carouselDesignerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: darkTheme.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  carouselDesignerBadgeText: {
    fontSize: 11,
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
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: darkTheme.text,
    marginBottom: 16,
    paddingHorizontal: 4,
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
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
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