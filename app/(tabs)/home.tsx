import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Dimensions, RefreshControl, Animated, PanGestureHandler, State, Platform, TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Reanimated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { X } from 'lucide-react-native';
import StoryBar from '../../components/ui/StoryBar';
import MiniStoryBar from '../../components/ui/MiniStoryBar';
import PostCard from '../../components/ui/PostCard';
import CommentSection from '../../components/ui/CommentSection';
import ShareActionSheet from '../../components/ui/ShareActionSheet';
import CommentBottomSheet from '../../components/ui/CommentBottomSheet';
import ShareBottomSheet from '../../components/ui/ShareBottomSheet';
import { useUIStore } from '../../store/ui';
import { getPosts, getUserById as getUser, likePost, dislikePost, followUser, unfollowUser } from '../../lib/data-provider';
import { Post, User } from '../../lib/data-provider';
import { hasActiveStory } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { responsiveSizes, screenWidth, screenHeight, isSmallScreen } from '../../utils/screenUtils';
import { TIKTOK_LAYOUT } from '../../constants/tiktokLayout';

// Three-state view system
type ViewState = 'initial' | 'fullscreen' | 'content-only';

export default function HomePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [selectedCommentPost, setSelectedCommentPost] = useState<string | null>(null);
  const [followingUsers, setFollowingUsers] = useState<{ [key: string]: boolean }>({});
  
  // UI Store for overlay management
  const { openOverlay } = useUIStore();
  
  // Three-state view system
  const [viewState, setViewState] = useState<ViewState>('initial');
  const [showMiniStoryBar, setShowMiniStoryBar] = useState(false);
  const [storyList, setStoryList] = useState<any[]>([]); // Story list from StoryBar
  
  // Memoize the story list change handler to prevent infinite re-renders
  const handleStoryListChange = useCallback((newStoryList: any[]) => {
    setStoryList(newStoryList);
  }, []);
  
  // Animation refs
  const storyBarAnimation = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
  const lastScrollY = useRef(0);
  const contentOpacity = useRef(new Animated.Value(1)).current;
  // Long press is now handled by the longPressGesture
  const startY = useRef<number>(0);
  
  // Reanimated shared values for TikTok-style transition
  const transitionProgress = useSharedValue(0); // 0 = S0, 1 = S1
  const gestureActive = useSharedValue(false);
  
  // Animated styles for TikTok-style transition
  const storyBarAnimatedStyle = useAnimatedStyle(() => {
    const totalStoryBarHeight = 160 + responsiveSizes.statusBar + responsiveSizes.xs;
    const translateY = interpolate(
      transitionProgress.value,
      [0, 1],
      [0, -totalStoryBarHeight],
      Extrapolation.CLAMP
    );
    
    const opacity = interpolate(
      transitionProgress.value,
      [0, 0.3, 1],
      [1, 0.7, 0],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ translateY }],
      opacity,
    };
  });
  
  const contentAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      transitionProgress.value,
      [0, 1],
      [1, 1.02],
      Extrapolation.CLAMP
    );
    
    return {
      transform: [{ scale }],
    };
  });

  // Animated style for the transition background (S0.5)
  const transitionBackgroundStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      transitionProgress.value,
      [0, 0.05, 0.95, 1],
      [0, 1, 1, 0],
      Extrapolation.CLAMP
    );
    
    return {
      opacity,
    };
  });
  
  const router = useRouter();
  
  const [regularPosts, setRegularPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  
  // When index changes, check if new post is video and adjust view state
  useEffect(() => {
    const currentPost = regularPosts[currentIndex];
    if (currentPost) {
      const isVideoPost = currentPost.mediaType === 'video' || currentPost.pexelsVideoId;
      if (isVideoPost && viewState === 'initial') {
        // Videos should always be in fullscreen mode
        setViewState('fullscreen');
        transitionProgress.value = withSpring(1, {
          damping: 20,
          stiffness: 90,
        });
      }
    }
  }, [currentIndex, regularPosts, viewState]);
  
  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();
  const postCardRefs = useRef<{ [key: string]: any }>({});

  // Load posts from data provider
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        const postsData = await getPosts();
        const filteredPosts = postsData.filter(post => !post.isStory);
        setRegularPosts(filteredPosts);
        
        // If the first post is a video, start in fullscreen mode
        if (filteredPosts.length > 0) {
          const firstPost = filteredPosts[0];
          if (firstPost.mediaType === 'video' || firstPost.pexelsVideoId) {
            // Videos should always be in fullscreen mode
            setViewState('fullscreen');
            transitionProgress.value = 1;
          }
        }
      } catch (error) {
        console.error('Failed to load posts:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  const themeStyles = useMemo(() => ({
    container: {
      backgroundColor: '#000000', // Always black for TikTok-style interface
    },
    refreshControl: {
      tintColor: activeTheme.colors.primary,
      colors: [activeTheme.colors.primary],
      progressBackgroundColor: activeTheme.colors.card,
    },
  }), []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setRefreshing(false);
  }, []);

  const handleUpdatePost = useCallback((updatedPost: Post) => {
    setRegularPosts(prevPosts =>
      prevPosts.map(post =>
        post.id === updatedPost.id ? updatedPost : post
      )
    );
  }, []);


  const handleComment = useCallback((postId: string) => {
    setSelectedCommentPost(postId);
    setShowComments(true);
  }, []);

  const handleCloseComments = useCallback(() => {
    setShowComments(false);
    setSelectedCommentPost(null);
  }, []);

  // New comment handler using UI store
  const handleCommentBottomSheet = useCallback((postId: string) => {
    openOverlay('comments', postId);
  }, [openOverlay]);

  const handleShare = useCallback((postId: string) => {
    openOverlay('share', postId);
  }, [openOverlay]);

  const handleFollow = useCallback(async (userId: string) => {
    try {
      const isCurrentlyFollowing = followingUsers[userId];
      if (isCurrentlyFollowing) {
        await unfollowUser(userId);
      } else {
        await followUser(userId);
      }
      setFollowingUsers(prev => ({ ...prev, [userId]: !prev[userId] }));
    } catch (error) {
      console.error('Failed to follow/unfollow user:', error);
    }
  }, [followingUsers]);

  const handleUpvote = useCallback(async (postId: string) => {
    try {
      await likePost(postId);
      // Update local state optimistically
      setRegularPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, isLiked: !post.isLiked, upvotes: post.isLiked ? post.upvotes - 1 : post.upvotes + 1, isDisliked: false }
          : post
      ));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  }, []);

  const handleDownvote = useCallback(async (postId: string) => {
    try {
      await dislikePost(postId);
      // Update local state optimistically
      setRegularPosts(prev => prev.map(post => 
        post.id === postId 
          ? { ...post, isDisliked: !post.isDisliked, downvotes: post.isDisliked ? post.downvotes - 1 : post.downvotes + 1, isLiked: false }
          : post
      ));
    } catch (error) {
      console.error('Failed to dislike post:', error);
    }
  }, []);

  const handleUserPress = useCallback(async (userId: string) => {
    const user = await getUser(userId);
    if (user) {
      if (user.isDesigner) {
        router.push(`/(creator)/designer/${userId}`);
      } else {
        router.push(`/(creator)/user/${userId}`);
      }
    }
  }, [router]);

  // TikTok-style gesture transition
  const transitionGesture = Gesture.Pan()
    .onStart(() => {
      gestureActive.value = true;
    })
    .onUpdate((event) => {
      if (viewState === 'initial') {
        // Swipe up to go to fullscreen
        const progress = Math.max(0, Math.min(1, -event.translationY / 200));
        transitionProgress.value = progress;
      } else if (viewState === 'fullscreen') {
        // Swipe down to go back to initial
        const progress = Math.max(0, Math.min(1, 1 - (event.translationY / 200)));
        transitionProgress.value = progress;
      }
    })
    .onEnd((event) => {
      gestureActive.value = false;
      
      if (viewState === 'initial') {
        const shouldTransition = event.velocityY < -500 || transitionProgress.value > 0.5;
        
        if (shouldTransition) {
          transitionProgress.value = withSpring(1, {
            damping: 20,
            stiffness: 90,
          }, () => {
            runOnJS(setViewState)('fullscreen');
            runOnJS(setShowMiniStoryBar)(true);
          });
        } else {
          transitionProgress.value = withSpring(0);
        }
      } else if (viewState === 'fullscreen') {
        const shouldTransition = event.velocityY > 500 || transitionProgress.value < 0.5;
        
        if (shouldTransition) {
          transitionProgress.value = withSpring(0, {
            damping: 20,
            stiffness: 90,
          }, () => {
            runOnJS(setViewState)('initial');
            runOnJS(setShowMiniStoryBar)(false);
          });
        } else {
          transitionProgress.value = withSpring(1);
        }
      }
    });

  // Three-state transition functions
  const transitionToFullscreen = useCallback(() => {
    if (viewState === 'initial') {
      setViewState('fullscreen');
      setShowMiniStoryBar(true); // Show MiniStoryBar in View 2
      
      // Use Reanimated for smooth transition
      transitionProgress.value = withSpring(1, {
        damping: 20,
        stiffness: 90,
      });
    }
  }, [viewState, transitionProgress]);

  const transitionToContentOnly = useCallback(() => {
    if (viewState === 'fullscreen') {
      setViewState('content-only');
      
      // Fade out all UI chrome (linear fade, 120ms)
      Animated.timing(contentOpacity, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }).start();
    }
  }, [viewState, contentOpacity]);

  const transitionBackToFullscreen = useCallback(() => {
    if (viewState === 'content-only') {
      setViewState('fullscreen');
      
      // Fade in all UI chrome (120ms)
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }).start();
    }
  }, [viewState, contentOpacity]);

  const transitionToInitial = useCallback(() => {
    console.log('transitionToInitial called, current viewState:', viewState);
    
    // Direct state updates
    setViewState('initial');
    setShowMiniStoryBar(false);
    
    // Use Reanimated for smooth transition
    transitionProgress.value = withSpring(0, {
      damping: 20,
      stiffness: 90,
    });
    
    // Ensure UI chrome is visible
    Animated.timing(contentOpacity, {
      toValue: 1,
      duration: 120,
      useNativeDriver: true,
    }).start();
  }, [transitionProgress, contentOpacity, viewState]);

  const handleViewableItemsChanged = useCallback(({ viewableItems }: { viewableItems: any[] }) => {
    const firstVisible = viewableItems[0];
    if (firstVisible) {
      setCurrentIndex(firstVisible.index);
    }
  }, []);

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  // TikTok-style scroll handling with three-state transitions
  const handleScroll = Animated.event(
    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
    {
      useNativeDriver: false, // Set to false for React Native Web compatibility
      listener: (event: any) => {
        const currentScrollY = event.nativeEvent.contentOffset.y;
        const diff = currentScrollY - lastScrollY.current;
        const velocity = Math.abs(diff);
        
        // Calculate thresholds based on PostCard height
        const cardHeight = screenHeight;
        const distanceThreshold = cardHeight * 0.08; // Lower threshold for quicker transition
        const velocityThreshold = 300; // Lower velocity threshold for more responsive transition
        
        // S0 → S1 transition logic - transition immediately when scrolling starts
        if (viewState === 'initial' && currentScrollY > 5) {
          transitionToFullscreen();
        }
        
        // Only return to initial state if user scrolls up past the first card
        if (currentScrollY < -50 && viewState === 'fullscreen') {
          transitionToInitial();
        }
        
        lastScrollY.current = currentScrollY;
      },
    }
  );

  // Single tap gesture handling
  const handleSingleTap = useCallback((x: number, y: number) => {
    const currentPost = regularPosts[currentIndex];
    const isVideoPost = currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId);
    
    // For video posts, don't change view states - videos always stay in one state
    if (isVideoPost) {
      // For videos, only handle mute/unmute on tap
      if (viewState === 'fullscreen' || viewState === 'initial') {
        const screenThird = screenWidth / 3;
        if (x > screenThird && x < screenThird * 2) {
          // Center third - toggle mute
          console.log('🔊 Toggle video mute for post:', currentPost.id);
          const postCardRef = postCardRefs.current[currentPost.id];
          if (postCardRef && postCardRef.toggleMute) {
            postCardRef.toggleMute();
          }
        }
      }
      return; // Don't change view states for videos
    }
    
    // Different tap behaviors based on view state (for images only)
    if (viewState === 'initial') {
      // In initial view, tap transitions to fullscreen
      transitionToFullscreen();
    } else if (viewState === 'fullscreen') {
      const screenThird = screenWidth / 3;
      
      if (x > screenThird && x < screenThird * 2) {
        // Center third - different behavior for video vs image
        const currentPost = regularPosts[currentIndex];
        if (currentPost) {
          if (currentPost.mediaType === 'video' || currentPost.pexelsVideoId) {
            // Video: mute/unmute functionality - trigger via PostCard's toggleMute
            console.log('🔊 Toggle video mute for post:', currentPost.id);
            const postCardRef = postCardRefs.current[currentPost.id];
            if (postCardRef && postCardRef.toggleMute) {
              postCardRef.toggleMute();
            }
            // IMPORTANT: Return here to prevent any view state changes for videos
            return;
          } else {
            // Image: single tap enters S2 (Instagram-style UI fade)
            console.log('🖼️ Single tap on image - entering S2 (UI fade)');
            transitionToContentOnly();
          }
        }
      }
      // Left and right thirds do nothing on single tap - navigation is via swipe up/down
    } else if (viewState === 'content-only') {
      // In S2, single tap exits back to S1 (fade UI back in)
      console.log('↩️ Single tap in S2 - returning to S1');
      transitionBackToFullscreen();
    }
  }, [viewState, transitionToFullscreen, transitionToContentOnly, transitionBackToFullscreen, currentIndex, regularPosts]);

  // Double tap gesture handling for liking posts
  const handleDoubleTap = useCallback((x: number, y: number) => {
    const currentPost = regularPosts[currentIndex];
    if (currentPost) {
      // Double tap anywhere on video/image to like
      console.log('❤️ Double tap to like post:', currentPost.id);
      
      // Trigger haptic feedback
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      
      // TODO: Implement heart animation at tap location
      // TODO: Call like API
      handleUpvote(currentPost.id);
      
      // Show heart animation at tap location
      // This would need to be implemented with an animated heart component
    }
  }, [currentIndex, regularPosts, handleUpvote]);

  // Left swipe to profile handler
  const handleLeftSwipeToProfile = useCallback(() => {
    const currentPost = regularPosts[currentIndex];
    if (currentPost) {
      console.log('👤 Left swipe to profile for user:', currentPost.userId);
      // Navigate to creator profile
      handleUserPress(currentPost.userId);
    }
  }, [currentIndex, regularPosts, handleUserPress]);
  
  // Long-press gesture handling is now done via the longPressGesture above

  // Single tap gesture for different behaviors based on view state
  const singleTapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .maxDuration(250)
    .onStart((event) => {
      // Only handle tap if not in the action button area (right side in fullscreen)
      if (viewState === 'fullscreen' && event.x > screenWidth - 80) {
        // Ignore taps in the action button area (right 80px)
        return;
      }
      handleSingleTap(event.x, event.y);
    });

  // Double tap gesture for liking posts
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(300)
    .onStart((event) => {
      // Double tap anywhere on video/image to like
      handleDoubleTap(event.x, event.y);
    });

  // Long press gesture for videos to enter S2
  const longPressGesture = Gesture.LongPress()
    .minDuration(500) // 500ms to distinguish from single tap
    .onStart((event) => {
      // Only handle long press if not in the action button area
      if (viewState === 'fullscreen' && event.x > screenWidth - 80) {
        return;
      }
      
      // Only for videos in fullscreen view
      if (viewState === 'fullscreen') {
        const currentPost = regularPosts[currentIndex];
        if (currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId)) {
          console.log('⏳ Long press on video - entering S2');
          transitionToContentOnly();
        }
      }
    });

  // Pinch gesture for zoom (activates S2)
  const pinchGesture = Gesture.Pinch()
    .onStart((event) => {
      // Pinch to zoom activates S2 for both images and videos
      if (viewState === 'fullscreen') {
        console.log('🔍 Pinch gesture detected - entering S2');
        transitionToContentOnly();
      }
    })
    .onUpdate((event) => {
      // TODO: Implement actual zoom functionality
      // For now, just entering S2 is sufficient
    });
    
  // Swipe gestures for navigation and interactions
  const swipeGesture = Gesture.Pan()
    .onStart((event) => {
      // Track starting position for all view states
      startY.current = event.y;
    })
    .onUpdate((event) => {
      // Different behavior based on view state
      if (viewState === 'content-only') {
        // In S2: Only allow horizontal swipes (left/right), no vertical
        return;
      } else if (viewState === 'initial' && event.translationY < 0) {
        // S0: Swiping up - prepare to transition to fullscreen
        const progress = Math.min(1, Math.abs(event.translationY) / (screenHeight * 0.15));
        // Could add visual feedback here based on progress
      } else if (viewState === 'fullscreen' && event.translationY > 0) {
        // S1: Swiping down - prepare to transition back to initial
        const progress = Math.min(1, event.translationY / (screenHeight * 0.15));
        // Could add visual feedback here based on progress
      } else if (viewState === 'fullscreen' && 
          event.x < 50 + event.translationX && // Still tracking from left edge area
          event.translationX > 0 && // Moving right (positive translation)
          Platform.OS !== 'web') {
        // iOS-style back gesture (left edge swipe right)
        // Could add visual feedback here if needed
      }
    })
    .onEnd((event) => {
      const currentPost = regularPosts[currentIndex];
      const isVideoPost = currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId);
      
      // For video posts, only handle navigation swipes, not view state changes
      if (isVideoPost) {
        // Only allow vertical swipes for post navigation
        if (Math.abs(event.translationY) > Math.abs(event.translationX)) {
          if (event.translationY < -screenHeight * 0.1) {
            // Swipe up: Next post
            if (currentIndex < regularPosts.length - 1 && flatListRef.current) {
              flatListRef.current.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
              });
            }
          } else if (event.translationY > screenHeight * 0.1) {
            // Swipe down: Previous post
            if (currentIndex > 0 && flatListRef.current) {
              flatListRef.current.scrollToIndex({
                index: currentIndex - 1,
                animated: true,
              });
            }
          }
        }
        return; // Don't change view states for videos
      }
      
      // Handle gestures based on view state (for images only)
      if (viewState === 'content-only') {
        // S2: Handle horizontal swipes only
        if (Math.abs(event.translationX) > Math.abs(event.translationY)) {
          // Horizontal swipe detected
          if (event.translationX < -screenWidth * 0.2) {
            // Left swipe: Go to creator profile
            handleLeftSwipeToProfile();
          } else if (event.translationX > screenWidth * 0.2) {
            // Right swipe: Go back to S1 (fullscreen)
            transitionBackToFullscreen();
          }
        }
        return;
      }
      
      // S0: Handle vertical swipes for view transitions (images only)
      if (viewState === 'initial' && 
          event.translationY < -screenHeight * 0.1) { // Swiped up at least 10% of screen height
        transitionToFullscreen();
      }
      // S1: Handle both vertical and horizontal swipes
      else if (viewState === 'fullscreen') {
        // Check if it's primarily a vertical or horizontal swipe
        const isVerticalSwipe = Math.abs(event.translationY) > Math.abs(event.translationX);
        
        if (isVerticalSwipe) {
          // Vertical swipes: Post navigation
          if (event.translationY < -screenHeight * 0.1) {
            // Swipe up: Next post
            if (currentIndex < regularPosts.length - 1 && flatListRef.current) {
              flatListRef.current.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
              });
            }
          } else if (event.translationY > screenHeight * 0.1) {
            // Swipe down: Previous post OR back to initial view if at first post
            if (currentIndex > 0 && flatListRef.current) {
              // Go to previous post
              flatListRef.current.scrollToIndex({
                index: currentIndex - 1,
                animated: true,
              });
            } else {
              // At first post, go back to initial view
              transitionToInitial();
            }
          }
        } else {
          // Horizontal swipes: Profile navigation and back gestures
          const currentPost = regularPosts[currentIndex];
          const isVideoPost = currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId);
          
          if (isVideoPost) {
            // For videos, horizontal swipes do nothing - no view state changes or profile navigation
            return;
          }
          
          // For images only: Horizontal swipes
          if (event.translationX < -screenWidth * 0.2) {
            // Left swipe: Go to creator profile
            handleLeftSwipeToProfile();
          } else if (event.x < 50 && event.translationX > screenWidth * 0.3 && Platform.OS !== 'web') {
            // iOS-style back gesture (left edge swipe right)
            transitionToInitial();
          }
        }
      }
    });

  const renderPost = ({ item: post, index }: { item: any, index: number }) => {
    // For now, use the user data from the post object (which includes username, avatar)
    // In a real app, you might want to pre-load user data or use a different approach
    const user = {
      id: post.userId,
      username: post.username,
      avatar: post.avatar,
      name: post.username,
    };
    if (!user) return null;

    return (
      <View 
        style={[
          styles.postContainer,
          // Add special styling for first post in initial view
          viewState === 'initial' && index === 0 && styles.firstPostContainer
        ]}
      >
        <PostCard
          ref={(ref) => {
            if (ref) {
              postCardRefs.current[post.id] = ref;
            }
          }}
          post={post}
          user={user}
          onUserPress={() => handleUserPress(user.id)}
          onUpvote={handleUpvote}
          onDownvote={handleDownvote}
          onComment={handleCommentBottomSheet}
          onShare={handleShare}
          onFollow={handleFollow}
          isFollowing={followingUsers[user.id] || false}
          viewState={viewState}
          contentOpacity={contentOpacity}
          transitionProgress={transitionProgress}
          onExitFullscreen={transitionToInitial}
          isActive={index === currentIndex} // Video plays only for currently visible post
        />
        
        {/* Close Button - Separate from PostCard to ensure it works */}
        {viewState === 'fullscreen' && (
          <Animated.View
            style={{
              position: 'absolute',
              top: insets.top + 16,
              right: 16,
              zIndex: 10000,
              elevation: 1000,
              opacity: contentOpacity,
            }}
          >
            <TouchableOpacity
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                justifyContent: 'center',
                alignItems: 'center',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 5,
              }}
              onPress={() => {
                // Add haptic feedback if available
                if (Platform.OS !== 'web' && Haptics) {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                }
                transitionToInitial();
              }}
              hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
              activeOpacity={0.5}
            >
              <X size={28} color="white" strokeWidth={2.5} />
            </TouchableOpacity>
          </Animated.View>
        )}
        
        {/* Mini StoryBar overlay for fullscreen mode */}
        {showMiniStoryBar && viewState === 'fullscreen' && (
          <Animated.View style={{ 
            opacity: contentOpacity,
            position: 'absolute',
            top: insets.top + 10, // Position below status bar with some padding
            left: 0,
            right: 0,
            zIndex: 50, // Reduced z-index to not interfere with PostCard interaction
            pointerEvents: 'box-none', // Allow touches to pass through to PostCard
          }}>
            <MiniStoryBar
              onPressStory={(usernameOrId: string) => {
                // When clicking mini story, return to S0 with current post as first
                console.log('📱 MiniStoryBar: Story pressed, returning to S0');
                
                // Scroll to current post index first
                if (flatListRef.current && currentIndex > 0) {
                  flatListRef.current.scrollToIndex({
                    index: currentIndex,
                    animated: false,
                  });
                }
                
                // Transition back to S0
                transitionToInitial();
                
                // Then navigate to story viewer after transition
                setTimeout(() => {
                  router.push(`/(stories)/${usernameOrId}`);
                }, 300);
              }}
              onUserPress={async (userId) => {
                // Same behavior - return to S0 first
                console.log('📱 MiniStoryBar: User pressed, returning to S0');
                
                // Scroll to current post
                if (flatListRef.current && currentIndex > 0) {
                  flatListRef.current.scrollToIndex({
                    index: currentIndex,
                    animated: false,
                  });
                }
                
                // Transition back to S0
                transitionToInitial();
                
                // Then navigate after transition
                setTimeout(async () => {
                  const user = await getUser(userId);
                  if (user && hasActiveStory(userId)) {
                    router.push(`/(stories)/${userId}`);
                  } else {
                    router.push(`/(creator)/${userId}`);
                  }
                }, 300);
              }}
              maxVisible={5}
              storyList={storyList} // Use same story list as StoryBar
            />
          </Animated.View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, themeStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'white', fontSize: 16 }}>Loading posts...</Text>
      </View>
    );
  }

  // Close button for content-only view
  const renderCloseButton = () => {
    if (viewState === 'content-only') {
      return (
        <TouchableOpacity
          style={{
            position: 'absolute',
            top: insets.top + 20,
            right: 20,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 1000, // Ensure it's above all other content
          }}
          onPress={() => transitionBackToFullscreen()}
        >
          <X size={24} color="#FFFFFF" />
        </TouchableOpacity>
      );
    }
    return null;
  };

  return (
    <View style={[styles.container, themeStyles.container]}>
      {/* Story Bar - Outside GestureDetector to prevent blocking */}
      {viewState === 'initial' && (
        <Reanimated.View 
          style={[
            styles.storyBarContainer,
            {
              position: 'absolute',
              top: insets.top, // Start below safe area instead of using padding
              left: 0,
              right: 0,
              zIndex: 1000, // Much higher z-index to be above gesture detector
              elevation: 1000, // Android elevation
            },
            storyBarAnimatedStyle
          ]}
        >
            <StoryBar
              onPressStory={(usernameOrId: string) => {
                console.log('🚀 HomePage: onPressStory called with:', usernameOrId);
                console.log('🚀 HomePage: Navigating to:', `/(stories)/${usernameOrId}`);
                
                try {
                  // Navigate to story viewer using simple route (no group)
                  console.log('🚀 HomePage: Navigating to story viewer');
                  console.log('🚀 HomePage: Using simple route:', `/story/${usernameOrId}`);
                  router.push(`/story/${usernameOrId}`);
                  console.log('🚀 HomePage: Story navigation called successfully');
                } catch (error) {
                  console.error('🚀 HomePage: Navigation error:', error);
                  // Fallback to test route if story route fails
                  router.push('/(stories)/test');
                }
              }}
            onUserPress={async (userId) => {
              const user = await getUser(userId);
              if (user && hasActiveStory(userId)) {
                router.push(`/(stories)/${userId}`);
              } else {
                router.push(`/(creator)/${userId}`);
              }
            }}
            onStoryListChange={handleStoryListChange} // Pass story list to MiniStoryBar
          />
        </Reanimated.View>
      )}

      <GestureDetector gesture={Gesture.Simultaneous(
        transitionGesture, 
        Gesture.Race(doubleTapGesture, longPressGesture, singleTapGesture), 
        swipeGesture,
        pinchGesture
      )}>
        <Reanimated.View style={[styles.container, themeStyles.container, contentAnimatedStyle]}>
          {/* Close Button for Content-Only View */}
          {renderCloseButton()}
      

      {/* Posts List - TikTok Friends Tab Style */}
      {/* Background layer with rounded corners */}
      {viewState === 'initial' && (
        <View style={{
          position: 'absolute',
          top: TIKTOK_LAYOUT.storyBar.height + 20,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#000000',
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          zIndex: 50, // Above the FlatList background but below the content
        }} />
      )}

      {/* Transition background for S0.5 - only covers story bar area */}
      <Reanimated.View style={[
        {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: TIKTOK_LAYOUT.storyBar.height + 20,
          backgroundColor: '#000000',
          zIndex: 45, // Above story bar but below content
        },
        transitionBackgroundStyle
      ]} />
      
      <FlatList
        ref={flatListRef}
        data={regularPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        decelerationRate={viewState === 'fullscreen' ? 0.994 : "normal"} // TikTok-like fast snap
        snapToInterval={viewState === 'fullscreen' ? screenHeight - responsiveSizes.tabBarHeight : undefined} // Snap only in fullscreen
        snapToAlignment="start"
        pagingEnabled={viewState === 'fullscreen'} // Enable paging only in fullscreen mode
        disableIntervalMomentum={true} // Ensure snapping works properly
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        style={{ 
          backgroundColor: '#000000', // Black background to prevent white showing through
          flex: 1,
          margin: 0,
          padding: 0,
          zIndex: 60, // Above the background layer
        }}
        contentContainerStyle={{ 
          paddingTop: viewState === 'initial' ? TIKTOK_LAYOUT.storyBar.height + 40 : 0, // 🔒 LOCKED S0 LAYOUT: Perfect spacing for PostCard visibility - DO NOT CHANGE
          paddingBottom: viewState === 'initial' ? 100 : insets.bottom, // In fullscreen, extend to bottom inset
          backgroundColor: '#000000', // Black background to prevent white showing through
          flexGrow: 1,
          margin: 0,
        }}
        refreshControl={
          viewState === 'initial' ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={themeStyles.refreshControl.tintColor}
              colors={themeStyles.refreshControl.colors}
              progressBackgroundColor={themeStyles.refreshControl.progressBackgroundColor}
            />
          ) : undefined
        }
        />
      
      {/* Comment Section */}
      {showComments && selectedCommentPost && (
        <CommentSection
          postId={selectedCommentPost}
          isVisible={showComments}
          onClose={handleCloseComments}
          onUserPress={handleUserPress}
          postCreator={(() => {
            const post = regularPosts.find(p => p.id === selectedCommentPost);
            if (!post) return undefined;
            
            const creator = {
              id: post.userId,
              username: post.username,
              avatar: post.avatar,
              isDesigner: false
            };
            
            return creator;
          })()}
        />
      )}

        {/* New Comment Bottom Sheet - Uses UI Store */}
        <CommentBottomSheet />

        {/* New Share Bottom Sheet - Uses UI Store */}
        <ShareBottomSheet />

        </Reanimated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Black background to prevent white showing in PostCard rounded corners
  },
  storyBarContainer: {
    backgroundColor: '#000000', // Black background to match StoryBar content
    height: 'auto', // Let content determine height
    overflow: 'visible', // Ensure content isn't clipped
    zIndex: 40, // Below firstPostContainer on mobile
  },
  postContainer: {
    height: screenHeight - responsiveSizes.tabBarHeight, // Full screen height minus tab bar
    width: screenWidth,
    backgroundColor: '#000000', // Black background to match StoryBar and prevent white corners
    position: 'relative', // For MiniStoryBar overlay
  },
  firstPostContainer: {
    // TikTok-style rounded edges for first post in initial view
    backgroundColor: '#000000', // Black background for the container
    borderTopLeftRadius: 20, // Increased radius for more TikTok-like appearance
    borderTopRightRadius: 20,
    overflow: 'hidden', // Ensure content respects rounded corners
    marginTop: 0, // No negative margin
    zIndex: 100, // Higher than StoryBar to ensure it's visible on mobile
    position: 'relative', // Enable z-index
  },
});
