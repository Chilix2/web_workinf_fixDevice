import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated } from 'react-native';
import { MessageCircle, Share2, X } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { ActionButton, UpvoteIcon, DownvoteIcon, CommentIcon, ShareIcon, SaveIcon, FollowIcon } from './ActionIcons';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import Follow from './Follow';
import MiniStoryBar from './MiniStoryBar';
import { Post, User, hasActiveStory, getPostClothingInfo, getUserById } from '../../constants/mockData';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import { 
  getClothingTypeById, 
  getSustainableProductionOptionById,
  getFitById,
  getColorById,
  getFabricById,
  getSpecialityById
} from '../../constants/clothingDetails';
import { activeTheme } from '../../constants/themes';
import { responsiveSizes, isSmallScreen, screenHeight, screenWidth } from '../../utils/screenUtils';
import { TIKTOK_LAYOUT } from '../../constants/tiktokLayout';

type PostCardProps = {
  post: Post;
  user: User;
  onUserPress: () => void;
  onUpvote?: (postId: string) => void;
  onDownvote?: (postId: string) => void;
  onComment?: (postId: string) => void;
  onShare?: (postId: string) => void;
  onFollow?: (userId: string) => void;
  isFollowing?: boolean;
  viewState?: 'initial' | 'fullscreen' | 'content-only';
  contentOpacity?: any; // Animated.Value
  onExitFullscreen?: () => void; // New prop for close button
};

const { width } = Dimensions.get('window');

const PostCard: React.FC<PostCardProps> = ({ 
  post, 
  user, 
  onUserPress,
  onUpvote,
  onDownvote,
  onComment,
  onShare,
  onFollow,
  isFollowing: propIsFollowing = false,
  viewState = 'initial',
  contentOpacity,
  onExitFullscreen
}) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isFollowing, setIsFollowing] = useState(propIsFollowing);
  const [followed, setFollowed] = useState(propIsFollowing);
  
  // Update internal state when prop changes
  useEffect(() => {
    setIsFollowing(propIsFollowing);
    setFollowed(propIsFollowing);
  }, [propIsFollowing]);
  
  const handleFollowPress = () => {
    setIsFollowing(!isFollowing);
    setFollowed(!followed);
    onFollow?.(user.id);
  };
  const hasStory = hasActiveStory(user.id);
  
  // Get story creators with ACTIVE stories only for mini avatars
  const allCreators = getAllStoryCreators();
  
  // Filter to only show creators with active stories (stories array not empty)
  const activeCreators = allCreators.filter(creator => 
    creator.stories && creator.stories.length > 0
  );
  
  // Take first 4 active story creators in stable order
  const storyCreators = activeCreators.slice(0, 4).map(creator => ({
    // Convert StoryCreator to User format for UserAvatar compatibility
    id: creator.id || creator.username,
    username: creator.username,
    avatar: creator.avatar,
    name: creator.displayName || creator.username,
    bio: creator.isVerified ? 'Professional Designer' : 'Fashion Enthusiast',
    quote: creator.isVerified ? 'Creating tomorrow\'s fashion today ✨' : 'Style is my passion 💫',
    followerCount: creator.isVerified ? 25000 : 8500, // Fixed values
    followingCount: 550, // Fixed value
    postCount: 25, // Fixed value
    isCurrentUser: false,
    isDesigner: Boolean(creator.isVerified), // Use isVerified from StoryCreator (designers are verified)
    dcPoints: creator.isVerified ? 12500 : 4500, // Fixed values
    isAd: false,
    displayName: creator.displayName,
  }));

  return (
    <View style={[
      styles.container,
      viewState === 'initial' ? styles.containerInitial : styles.containerFullscreen
    ]}>
      <TouchableOpacity 
        onPress={() => {
          // Media tap: Route to story if active, otherwise remain in media flow
          if (hasActiveStory(user.id)) {
            router.push(`/(stories)/${user.id}`);
          }
          // If no active story, do nothing (remain in media flow)
        }}
        activeOpacity={1}
        style={StyleSheet.absoluteFill}
      >
        <Image 
          source={{ uri: post.imageUrl }} 
          style={[
            styles.postImage,
            viewState === 'initial' ? styles.postImageInitial : styles.postImageFullscreen
          ]}
          contentFit="cover"
          contentPosition="center"
          transition={300}
        />
      </TouchableOpacity>
      


      {/* Bottom Content - TikTok Style - Show only in fullscreen mode */}
      {viewState === 'fullscreen' && (
        <Animated.View
          style={[
            styles.bottomContent,
            {
              opacity: contentOpacity || 1,
              bottom: insets.bottom + responsiveSizes.xl + 20, // Position above tab bar with proper spacing
              left: responsiveSizes.md,
              right: responsiveSizes.xl * 2, // Leave space for action buttons
              zIndex: 10, // Above gradient overlay
            }
          ]}
        >
          {/* Creator Row */}
          <View style={styles.creatorRow}>
            <UserAvatar
              user={user}
              size={AvatarSize.SMALL}
              showStoryRing={hasStory}
              storyStatus={hasStory ? 'unseen' : 'none'}
              onPress={onUserPress}
            />
            
            <View style={styles.creatorNameRow}>
              <View style={styles.creatorInfo}>
                <Text style={styles.creatorName}>
                  {user.name || user.username}
                </Text>
              </View>
              
              {/* Inline Follow Button */}
              <TouchableOpacity 
                style={styles.followButtonInline}
                onPress={handleFollowPress}
              >
                <Animated.View style={[
                  styles.followIconContainer,
                  isFollowing && styles.followIconContainerActive
                ]}>
                  <FollowIcon 
                    size={27} 
                    color={isFollowing ? '#FE2C55' : 'white'} 
                    active={isFollowing}
                  />
                </Animated.View>
                {!isFollowing && (
                  <Text style={styles.followText}>
                    Follow
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>
      )}

      {/* Side Action Buttons - Show only in fullscreen mode */}
      {viewState === 'fullscreen' && (
        <Animated.View
          style={[
            styles.sideButtons,
            {
              opacity: contentOpacity || 1,
              right: 12, // TikTok positioning
              top: '50%', // Center vertically like TikTok
              transform: [{ translateY: -120 }], // Adjust to center the button group
              zIndex: 100, // Ensure buttons are above everything
              elevation: 100, // For Android
            }
          ]}
          pointerEvents="box-none" // Allow touches to pass through to child buttons only
        >
          {/* Action Buttons */}
          <ActionButton 
            icon={<UpvoteIcon active={post.isLiked} />}
            count={post.upvotes}
            onPress={(e) => {
              e?.stopPropagation?.(); // Prevent event bubbling
              onUpvote?.(post.id);
            }}
            active={post.isLiked}
          />

          <ActionButton 
            icon={<DownvoteIcon active={post.isDisliked} />}
            count={post.downvotes}
            onPress={(e) => {
              e?.stopPropagation?.(); // Prevent event bubbling
              onDownvote?.(post.id);
            }}
            active={post.isDisliked}
          />

          <ActionButton 
            icon={<CommentIcon />}
            count={post.comments}
            onPress={(e) => {
              e?.stopPropagation?.(); // Prevent event bubbling
              onComment?.(post.id);
            }}
          />

          <ActionButton 
            icon={<ShareIcon />}
            count={post.shares}
            onPress={(e) => {
              e?.stopPropagation?.(); // Prevent event bubbling
              onShare?.(post.id);
            }}
          />
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
    position: 'relative',
  },
  containerInitial: {
    // TikTok Initial View (S0) - PostCard peek with proper sizing
    height: TIKTOK_LAYOUT.postCard.visibleHeight, // ~70% of screen (591px on 844px)
    borderTopLeftRadius: 20, // Increased for more TikTok-like rounded corners
    borderTopRightRadius: 20,
    marginHorizontal: 0, // Edge-to-edge
    marginBottom: 0, // No gap to next card
    overflow: 'hidden',
    backgroundColor: 'black', // Ensure black background
  },
  containerFullscreen: {
    borderRadius: 0, // No rounded corners in fullscreen
    margin: 0,
    height: screenHeight - responsiveSizes.tabBarHeight, // Correct height - above tab bar
    width: screenWidth, // Full screen width
  },
  postImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  postImageInitial: {
    borderTopLeftRadius: 20, // Match container radius
    borderTopRightRadius: 20,
  },
  postImageFullscreen: {
    borderRadius: 0,
    // Same positioning as initial - consistent scaling
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  gradientInitial: {
    borderTopLeftRadius: 20, // Match container radius
    borderTopRightRadius: 20,
  },
  gradientFullscreen: {
    borderRadius: 0,
    // Same positioning as initial - consistent scaling
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bottomContent: {
    position: 'absolute',
    // left, right and bottom are handled dynamically in component
    paddingHorizontal: 0, // Remove padding for full width
  },
  creatorRow: {
    flexDirection: 'row',
    alignItems: 'center', // Center align like Instagram Reels
    gap: 12,
    marginBottom: 8, // Reduced margin for Instagram Reels style
    paddingVertical: 8,
    paddingHorizontal: 0, // No horizontal padding for full width
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, // More space for Instagram style
    flex: 1,
  },
  followButtonInline: {
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  followIconContainer: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  followText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  followButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600'
  },
  creatorInfo: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  creatorName: {
    color: 'white',
    fontWeight: '700',
    fontSize: responsiveSizes.body + 1, // Slightly larger for Instagram Reels
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  creatorSubtext: {
    color: 'rgba(255, 255, 255, 0.95)',
    fontSize: responsiveSizes.caption + 1, // Slightly larger
    fontWeight: '400',
    lineHeight: (responsiveSizes.caption + 1) * 1.4,
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    marginTop: 2, // Small gap between name and bio
  },
  followingText: {
    color: '#4ED8CF',
    textShadowColor: 'rgba(78, 216, 207, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  followIconContainerActive: {
    transform: [{ scale: 1.01 }], // Minimal scale - approximately 4px increase
  },
  miniStoryContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 50,
    pointerEvents: 'box-none',
  },
  sideButtons: {
    position: 'absolute',
    alignItems: 'center',
    gap: 20, // TikTok spacing between buttons
    backgroundColor: 'transparent', // Ensure transparent background
    flexDirection: 'column', // Vertical alignment
  },
  profileActionButton: {
    marginBottom: 8, // Space below profile button like Instagram Reels
  },
  profileActionRing: {
    width: 56, // Slightly larger like Instagram Reels
    height: 56,
    borderRadius: 28,
    borderWidth: 3, // Thicker border
    borderColor: 'white',
    padding: 2,
    backgroundColor: 'rgba(0, 0, 0, 0.2)', // Subtle background
    shadowColor: 'rgba(0, 0, 0, 0.8)',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    elevation: 6,
  },
  profileActionImage: {
    width: '100%',
    height: '100%',
    borderRadius: 24,
  },
  closeButton: {
    position: 'absolute',
    right: 16,
    zIndex: 9999, // Ensure it's above everything
    elevation: 999, // For Android
  },
  closeButtonContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

export default PostCard;
