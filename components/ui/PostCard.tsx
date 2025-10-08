import React, { useState, useEffect, useRef, useMemo, useImperativeHandle, forwardRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Animated } from 'react-native';
import Reanimated, { useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { MessageCircle, Share2, X, Volume2, VolumeX, Maximize2 } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
// TODO: Replace expo-av with expo-video when migrating to SDK 54+
import { Video, ResizeMode } from 'expo-av';
import { ActionButton, UpvoteIcon, DownvoteIcon, CommentIcon, ShareIcon, SaveIcon, FollowIcon } from './ActionIcons';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import Follow from './Follow';
import PexelsVideoPost from './PexelsVideoPost';
import { useContent } from '../../hooks/useContent'; // NEW: Enhanced content detection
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
import { useUIStore } from '../../store/ui';

export interface PostCardRef {
  toggleMute: () => void;
}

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
  transitionProgress?: any; // Reanimated.SharedValue for transition progress (0 = S0, 1 = S1)
  onExitFullscreen?: () => void; // New prop for close button
  isActive?: boolean; // Controls video playback - true when post is visible/focused in feed
  onToggleMute?: () => void; // Callback for mute toggle from parent
};

const { width } = Dimensions.get('window');

const PostCard = forwardRef<PostCardRef, PostCardProps>(({ 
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
  transitionProgress,
  onExitFullscreen,
  isActive = true, // Default to active for backward compatibility
  onToggleMute,
}, ref) => {
  const router = useRouter();
  const videoRef = useRef<Video>(null);
  const insets = useSafeAreaInsets();
  const [isFollowing, setIsFollowing] = useState(propIsFollowing);
  const [followed, setFollowed] = useState(propIsFollowing);
  const [showMuteIcon, setShowMuteIcon] = useState(false);
  const muteIconTimer = useRef<NodeJS.Timeout | null>(null);
  
  // Use global mute state from UI store
  const { isVideosMuted, toggleVideosMute } = useUIStore();
  
  // NEW: Enhanced content detection using Pexels API
  const contentIdentifier = post.pexelsVideoId || post.imageUrl;
  const { content, loading: contentLoading, isVideo, isImage, url: contentUrl } = useContent(contentIdentifier);
  
  // Update internal state when prop changes
  useEffect(() => {
    setIsFollowing(propIsFollowing);
    setFollowed(propIsFollowing);
  }, [propIsFollowing]);

  // Enhanced video detection - now uses the smart content detection
  const isVideoPost = useMemo(() => {
    // If content is still loading, fall back to original detection
    if (contentLoading || !content) {
      // Original fallback detection
      if (post.mediaType === 'video') return true;
      if (post.pexelsVideoId || post.imageUrl.startsWith('pexels:')) return true;
      
      const url = post.imageUrl.toLowerCase();
      return url.includes('.mp4') || 
             url.includes('.mov') || 
             url.includes('.webm') || 
             url.includes('.m4v') ||
             url.includes('video') ||
             url.includes('mp4') ||
             url.match(/\.(mp4|mov|webm|m4v|avi|mkv)(\?|$)/);
    }
    
    // Use enhanced detection result
    return isVideo;
  }, [post.imageUrl, post.mediaType, post.pexelsVideoId, contentLoading, content, isVideo]);

  // Get the optimal content URL - prefer enhanced detection
  const optimalContentUrl = useMemo(() => {
    if (contentUrl && content) {
      console.log(`✅ Using enhanced content URL for post ${post.id}:`, content.type, content.source);
      return contentUrl;
    }
    // Fallback to original URL
    return post.imageUrl;
  }, [contentUrl, content, post.imageUrl, post.id]);

  // Video playback control - aggressive auto-play for immediate video start
  useEffect(() => {
    if (videoRef.current && isVideoPost) {
      if (isActive) {
        // Immediately start playback when post becomes active
        console.log('🎬 Starting video playback for post:', post.id);
        videoRef.current.playAsync().catch((error) => {
          console.log('⚠️ Video play failed, retrying...', error);
          // Retry after a short delay
          setTimeout(() => {
            videoRef.current?.playAsync();
          }, 100);
        });
      } else {
        videoRef.current.pauseAsync();
      }
    }
  }, [isActive, isVideoPost, post.id]);

  // Aggressive video preloading when component mounts (view state independent)
  useEffect(() => {
    if (videoRef.current && isVideoPost && optimalContentUrl) {
      console.log('📹 AGGRESSIVE PRELOADING video for ALL VIEW STATES - post:', post.id, 'URL:', optimalContentUrl);
      // Load the video source immediately for instant playback across all view states
      videoRef.current.loadAsync({ uri: optimalContentUrl }, {
        shouldPlay: false, // Don't auto-play during preload
        positionMillis: 0, // Start from beginning
        volume: 0, // Muted during preload
        rate: 1.0, // Normal playback rate
        shouldCorrectPitch: true,
        progressUpdateIntervalMillis: 100, // Fast updates
      }, false).then(() => {
        console.log('✅ Video preloaded successfully for post:', post.id);
        // If this post is already active, start playing immediately
        if (isActive) {
          videoRef.current?.playAsync().catch((error) => {
            console.log('⚠️ Auto-play after preload failed:', error);
          });
        }
      }).catch((error) => {
        console.log('⚠️ Video preload failed:', error);
      });
    }
  }, [isVideoPost, optimalContentUrl, post.id]); // Updated to use optimalContentUrl

  // Sync video volume when global mute state changes
  useEffect(() => {
    if (videoRef.current && isVideoPost) {
      videoRef.current.setVolumeAsync(isVideosMuted ? 0 : 1);
      console.log(`🔊 Syncing video volume to global state: ${isVideosMuted ? 'muted' : 'unmuted'} for post:`, post.id);
    }
  }, [isVideosMuted, isVideoPost, post.id]);
  
  const handleFollowPress = () => {
    setIsFollowing(!isFollowing);
    setFollowed(!followed);
    onFollow?.(user.id);
  };

  // Toggle mute/unmute for video - uses global state
  const toggleMute = useCallback(() => {
    if (!isVideoPost) return;
    
    // Toggle global mute state (affects all videos)
    toggleVideosMute();
    
    // Update this video's mute state immediately
    const newMutedState = !isVideosMuted;
    if (videoRef.current) {
      videoRef.current.setVolumeAsync(newMutedState ? 0 : 1);
    }
    
    // Show mute icon for 3 seconds
    setShowMuteIcon(true);
    
    // Clear existing timer
    if (muteIconTimer.current) {
      clearTimeout(muteIconTimer.current);
    }
    
    // Hide icon after 3 seconds
    muteIconTimer.current = setTimeout(() => {
      setShowMuteIcon(false);
    }, 3000);
    
    // Call parent callback if provided
    onToggleMute?.();
    
    console.log(`🔊 Global video state ${newMutedState ? 'muted' : 'unmuted'} for post:`, post.id);
  }, [isVideosMuted, toggleVideosMute, isVideoPost, post.id, onToggleMute]);

  // Handle mute toggle for video controls
  const handleMuteToggle = useCallback(() => {
    toggleMute();
  }, [toggleMute]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (muteIconTimer.current) {
        clearTimeout(muteIconTimer.current);
      }
    };
  }, []);

  // Expose toggleMute function to parent via ref
  useImperativeHandle(ref, () => ({
    toggleMute,
  }), [toggleMute]);

  // Animated style for engagement bar - only show when transition is mostly complete
  const engagementBarAnimatedStyle = useAnimatedStyle(() => {
    if (!transitionProgress) {
      // If no transitionProgress provided, fall back to viewState logic
      return {
        opacity: viewState === 'fullscreen' ? 1 : 0,
      };
    }
    
    // Only show engagement buttons when transition is 80% complete to avoid S0.5 flash
    const opacity = interpolate(
      transitionProgress.value,
      [0, 0.8, 1],
      [0, 0, 1],
      Extrapolation.CLAMP
    );
    
    return {
      opacity,
    };
  }, [viewState, transitionProgress]);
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
        {/* Loading state while content is being analyzed */}
        {contentLoading && (
          <View style={[styles.postImage, styles.postImageFullscreen, styles.loadingContainer]}>
            <View style={styles.loadingIndicator}>
              <Text style={styles.loadingText}>🔍 Analyzing content...</Text>
            </View>
          </View>
        )}
        
        {/* Content - only show when not loading */}
        {!contentLoading && isVideoPost ? (
          // Check if it's a Pexels video
          post.pexelsVideoId || post.imageUrl.startsWith('pexels:') ? (
            <>
              <PexelsVideoPost
                videoId={post.pexelsVideoId || parseInt(post.imageUrl.replace('pexels:', ''))}
                isActive={isActive}
                viewState="fullscreen"
                style={[
                  styles.postImage,
                  // For videos, always use fullscreen style for consistent rendering
                  styles.postImageFullscreen,
                  // Let PexelsVideoPost handle its own aspect ratio for proper video rendering
                  { overflow: 'hidden' }
                ]}
              />
              
              {/* Video Controls Overlay - Mute/Unmute and Expand for Home Feed */}
              {/* Mute/Unmute Icon - Top Left */}
              <TouchableOpacity 
                style={styles.videoMuteIcon}
                onPress={handleMuteToggle}
                activeOpacity={0.8}
              >
                {isVideosMuted ? (
                  <VolumeX size={16} color="#fff" />
                ) : (
                  <Volume2 size={16} color="#fff" />
                )}
              </TouchableOpacity>
              
              {/* Expand Icon - Top Right for fullscreen */}
              <TouchableOpacity 
                style={styles.videoExpandIcon}
                onPress={() => {
                  // Navigate to fullscreen video view with the actual video ID
                  const videoId = post.pexelsVideoId || parseInt(post.imageUrl.replace('pexels:', '')) || 5585950;
                  router.push(`/video-fullscreen/${videoId}?postId=${post.id}`);
                }}
                activeOpacity={0.8}
              >
                <Maximize2 size={16} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            // Regular video file - uses same pre-analysis strategy as Pexels videos
            <>
              <Video
                ref={videoRef}
                source={{ uri: optimalContentUrl }}
                style={[
                  styles.postImage,
                  // For videos, always use fullscreen style for consistent rendering
                  styles.postImageFullscreen,
                  // Let the video fill the container properly
                  { overflow: 'hidden' }
                ]}
                shouldPlay={isActive} // Auto-play when post is active for better UX
                isLooping={true}
                isMuted={isVideosMuted} // Global mute state
                resizeMode={ResizeMode.COVER}
                useNativeControls={false}
                // Aggressive loading for immediate playback
                // Note: expo-av doesn't have preloadOptions, using other optimizations
                // Performance optimizations for immediate playback
                bufferConfig={{
                  minBufferMs: 500, // Reduced for faster start
                  maxBufferMs: 3000, // Reduced for faster start
                  bufferForPlaybackMs: 250, // Reduced for immediate playback
                  bufferForPlaybackAfterRebufferMs: 500, // Reduced for faster recovery
                }}
                progressUpdateIntervalMillis={100} // Faster progress updates for responsive loading
                // No poster image - allow immediate video loading and playback
                onError={(error) => {
                  console.log('Video error:', error);
                  // TODO: Implement fallback to show poster image when video fails
                  // For now, the poster image will be shown automatically
                }}
                onLoad={() => {
                  console.log('Video loaded successfully');
                }}
                onLoadStart={() => {
                  console.log('Video loading started');
                }}
                onBuffer={({ isBuffering }) => {
                  console.log('Video buffering:', isBuffering);
                }}
              />
              
              {/* Video Controls Overlay - Mute/Unmute and Expand for Home Feed */}
              {/* Mute/Unmute Icon - Top Left */}
              <TouchableOpacity 
                style={styles.videoMuteIcon}
                onPress={handleMuteToggle}
                activeOpacity={0.8}
              >
                {isVideosMuted ? (
                  <VolumeX size={16} color="#fff" />
                ) : (
                  <Volume2 size={16} color="#fff" />
                )}
              </TouchableOpacity>
              
              {/* Expand Icon - Top Right for fullscreen */}
              <TouchableOpacity 
                style={styles.videoExpandIcon}
                onPress={() => {
                  // Navigate to fullscreen video view with the actual video ID
                  const videoId = post.pexelsVideoId || parseInt(post.imageUrl.replace('pexels:', '')) || 5585950;
                  router.push(`/video-fullscreen/${videoId}?postId=${post.id}`);
                }}
                activeOpacity={0.8}
              >
                <Maximize2 size={16} color="#fff" />
              </TouchableOpacity>
            </>
          )
        ) : !contentLoading && (
          <Image 
            source={{ uri: optimalContentUrl }} 
            style={[
              styles.postImage,
              viewState === 'initial' ? styles.postImageInitial : styles.postImageFullscreen
            ]}
            contentFit="cover"
            contentPosition="center"
            transition={300}
          />
        )}
      </TouchableOpacity>
      
      {/* Mute Icon Overlay - Shows for 3 seconds when toggling mute */}
      {showMuteIcon && isVideoPost && (
        <View style={styles.muteIconOverlay}>
          <View style={styles.muteIconContainer}>
            <Ionicons 
              name={isVideosMuted ? "volume-mute" : "volume-high"} 
              size={32} 
              color="white" 
            />
          </View>
        </View>
      )}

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

      {/* Engagement Bar - Show only when transition is mostly complete */}
      {viewState === 'fullscreen' && (
        <Reanimated.View
          style={[
            styles.engagementBar,
            styles.engagementBarFullscreen,
            engagementBarAnimatedStyle
          ]}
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
              enableParticles={true}
              particleType="popcorn"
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
              count={post.commentCount}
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
        </Reanimated.View>
      )}
    </View>
  );
});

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
    borderTopLeftRadius: 20, // Same rounded corners as S0 for consistent look
    borderTopRightRadius: 20,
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
    borderTopLeftRadius: 20, // Match container radius for consistency
    borderTopRightRadius: 20,
    // Same positioning as initial - consistent scaling
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  postImageConsistent: {
    // Consistent video styling across all view states for optimal playback
    borderTopLeftRadius: 20, // Match container radius
    borderTopRightRadius: 20,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    // Ensure video is always properly positioned and sized
    position: 'absolute',
  },
  gradientInitial: {
    borderTopLeftRadius: 20, // Match container radius
    borderTopRightRadius: 20,
  },
  gradientFullscreen: {
    borderTopLeftRadius: 20, // Match container radius for consistency
    borderTopRightRadius: 20,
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
  engagementBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 12,
    zIndex: 50,
  },
  engagementBarFullscreen: {
    right: 12,
    top: '50%',
    left: 'auto',
    transform: [{ translateY: -120 }],
    flexDirection: 'column',
    alignItems: 'center',
    gap: 20,
    paddingHorizontal: 8,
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
  muteIconOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none', // Allow touches to pass through
    zIndex: 20, // Above all other content
  },
  muteIconContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 25,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  // Video control styles - Same as Set 3.1
  videoPlayIcon: {
    position: 'absolute',
    top: 16, // Top-right corner
    right: 16, // Top-right corner
    width: 24, // Smaller container for 16px icon
    height: 24, // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  videoMuteIcon: {
    position: 'absolute',
    top: 16, // Top-left corner
    left: 16, // Top-left corner
    width: 24, // Smaller container for 16px icon
    height: 24, // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  videoExpandIcon: {
    position: 'absolute',
    top: 48, // Below play icon (16 + 24 + 8 spacing)
    right: 16, // Same right alignment as play icon
    width: 24, // Smaller container for 16px icon
    height: 24, // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  // Loading state styles for enhanced content detection
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  loadingIndicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loadingText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default PostCard;