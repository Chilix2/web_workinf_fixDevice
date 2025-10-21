import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions, RefreshControl, Platform, TouchableOpacity } from 'react-native';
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
  Extrapolation,
  useAnimatedScrollHandler
} from 'react-native-reanimated';

// Create AnimatedFlatList for Reanimated compatibility
const AnimatedFlatList = Reanimated.FlatList;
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
import { Post } from '../../lib/data-provider';
import { User } from '../../constants/mockData';
import { hasActiveStory } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { responsiveSizes, screenWidth, screenHeight, isSmallScreen } from '../../utils/screenUtils';
import { useTikTokLayout } from '../../hooks/useTikTokLayout';
import { TIKTOK_LAYOUT } from '../../constants/tiktokLayout';

// Import StoryBar height constant
const STORY_BAR_HEIGHT = 120; // Match the height from StoryBar.tsx

// Calculate PostCard 5:6 aspect ratio height for preview
const POSTCARD_5_6_HEIGHT = screenWidth * (6/5); // 5:6 aspect ratio height for first post preview

// Three-state view system
type ViewState = 'initial' | 'fullscreen' | 'content-only';

export default function HomePage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [selectedCommentPost, setSelectedCommentPost] = useState<string | null>(null);
  const [followingUsers, setFollowingUsers] = useState<{ [key: string]: boolean }>({});
  
  // Use industry-standard responsive layout hook
  const layout = useTikTokLayout();
  
  // Simple clean styles - no blocking
  const dynamicStyles = useMemo(() => StyleSheet.create({
    postContainer: {
      // Empty container for fullscreen - let PostCard handle its own size
    },
    firstPostContainer: {
      // Empty container for initial view - let PostCard handle its own size
    },
  }), [layout]);
  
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
  
  // Reanimated shared values for animations
  const storyBarAnimation = useSharedValue(0);
  const scrollY = useSharedValue(0);
  const lastScrollY = useSharedValue(0); // Convert to shared value to avoid worklet errors
  // Shared value for content opacity
  const contentOpacity = useSharedValue(1.0); // Explicitly ensure it's a number
  // Convert to shared value to avoid worklet errors
  const startY = useSharedValue(0);
  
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
    
    // Ensure opacity is always a number to prevent "expected dynamic type" errors
    const opacity = typeof contentOpacity.value === 'number' ? contentOpacity.value : 1.0;
    
    return {
      transform: [{ scale }],
      opacity: opacity,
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
  
  // When index changes, log the current post for debugging
  useEffect(() => {
    const currentPost = regularPosts[currentIndex];
    if (currentPost) {
      const isVideoPost = currentPost.mediaType === 'video' || currentPost.pexelsVideoId;
      console.log(`📱 Current post ${currentIndex + 1}:`, {
        id: currentPost.id,
        isVideo: isVideoPost,
        mediaType: currentPost.mediaType,
        pexelsVideoId: currentPost.pexelsVideoId,
        viewState: viewState
      });
      
      // Remove automatic fullscreen transition for videos
      // Let users control view states via gestures for better UX
    }
  }, [currentIndex, regularPosts, viewState]);
  
  const flatListRef = useRef<any>(null);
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
        
        // Always start in initial view state for proper TikTok-style layout
        setViewState('initial');
        transitionProgress.value = 0;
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

  // Helper functions to avoid ref access in worklets
  const toggleMuteForPost = useCallback((postId: string) => {
    const postCardRef = postCardRefs.current[postId];
    if (postCardRef && postCardRef.toggleMute) {
      postCardRef.toggleMute();
    }
  }, []);

  const scrollToPost = useCallback((index: number, animated: boolean = true) => {
    if (flatListRef.current && index >= 0 && index < regularPosts.length) {
      flatListRef.current.scrollToIndex({
        index,
        animated,
      });
    }
  }, [regularPosts.length]);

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
      'worklet';
      gestureActive.value = true;
    })
    .onUpdate((event) => {
      'worklet';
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
      'worklet';
      gestureActive.value = false;
      
      if (viewState === 'initial') {
        const shouldTransition = event.velocityY < -500 || transitionProgress.value > 0.5;
        
        if (shouldTransition) {
          transitionProgress.value = withSpring(1, {
            damping: 20,
            stiffness: 90,
          }, () => {
            'worklet';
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
            'worklet';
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
      viewStateSV.value = 1; // Keep mirror hot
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
      viewStateSV.value = 2; // Keep mirror hot
      
      // Fade out all UI chrome using Reanimated
      contentOpacity.value = withTiming(0, { duration: 120 }, () => {
        'worklet';
        // Animation complete
      });
    }
  }, [viewState, contentOpacity]);

  const transitionBackToFullscreen = useCallback(() => {
    if (viewState === 'content-only') {
      setViewState('fullscreen');
      viewStateSV.value = 1; // Keep mirror hot
      
      // Fade in all UI chrome using Reanimated
      contentOpacity.value = withTiming(1, { duration: 120 }, () => {
        'worklet';
        // Animation complete
      });
    }
  }, [viewState, contentOpacity]);

  const transitionToInitial = useCallback(() => {
    // Direct state updates
    setViewState('initial');
    viewStateSV.value = 0; // Keep mirror hot
    setShowMiniStoryBar(false);
    
    // Use Reanimated for smooth transition
    transitionProgress.value = withSpring(0, {
      damping: 20,
      stiffness: 90,
    });
    
    // Ensure UI chrome is visible using Reanimated
    contentOpacity.value = withTiming(1, { duration: 120 }, () => {
      'worklet';
      // Animation complete
    });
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

  // Shared value mirror for viewState (for worklet compatibility)
  // 0 = initial, 1 = fullscreen, 2 = content-only
  const viewStateSV = useSharedValue<0|1|2>(0);
  
  // Keep mirror in sync with React state
  useEffect(() => {
    viewStateSV.value = viewState === 'initial' ? 0 : viewState === 'fullscreen' ? 1 : 2;
  }, [viewState]);

  // TikTok-style scroll handling with three-state transitions - converted back to worklet with mirror
  const handleScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      'worklet';
      const currentScrollY = event.contentOffset.y;
      scrollY.value = currentScrollY;
      
      const diff = currentScrollY - lastScrollY.value;
      const velocity = Math.abs(diff);
      
      // Calculate thresholds based on PostCard height
      const cardHeight = layout.fullScreenHeight; // Use dynamic height
      const distanceThreshold = cardHeight * 0.08; // Lower threshold for quicker transition
      const velocityThreshold = 300; // Lower velocity threshold for more responsive transition
      
      // S0 → S1 transition logic - use shared value mirror
      if (viewStateSV.value === 0 && currentScrollY > 5) {
        runOnJS(transitionToFullscreen)();
      }
      
      // Only return to initial state if user scrolls up past the first card
      if (viewStateSV.value === 1 && currentScrollY < -50) {
        runOnJS(transitionToInitial)();
      }
      
      lastScrollY.value = currentScrollY;
    },
  });

  // Single tap gesture handling
  const handleSingleTap = useCallback((x: number, y: number) => {
    const currentPost = regularPosts[currentIndex];
    const isVideoPost = currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId);
    
    // For video posts, don't change view states - videos always stay in one state
    if (isVideoPost) {
      // For videos, only handle mute/unmute on tap
      if (viewState === 'fullscreen' || viewState === 'initial') {
        const screenThird = layout.screenWidth / 3; // Use dynamic screen width
        if (x > screenThird && x < screenThird * 2) {
          // Center third - toggle mute
          console.log('🔊 Toggle video mute for post:', currentPost.id);
          runOnJS(toggleMuteForPost)(currentPost.id);
        }
      }
      return; // Don't change view states for videos
    }
    
    // Different tap behaviors based on view state (for images only)
    if (viewState === 'initial') {
      // In initial view, tap transitions to fullscreen
      transitionToFullscreen();
    } else if (viewState === 'fullscreen') {
      const screenThird = layout.screenWidth / 3; // Use dynamic screen width
      
      if (x > screenThird && x < screenThird * 2) {
        // Center third - different behavior for video vs image
        const currentPost = regularPosts[currentIndex];
        if (currentPost) {
          if (currentPost.mediaType === 'video' || currentPost.pexelsVideoId) {
            // Video: mute/unmute functionality - trigger via PostCard's toggleMute
            console.log('🔊 Toggle video mute for post:', currentPost.id);
            runOnJS(toggleMuteForPost)(currentPost.id);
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
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
      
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
      'worklet';
      // Only handle tap if not in the action button area (right side in fullscreen)
      if (viewState === 'fullscreen' && event.x > layout.screenWidth - 80) { // Use dynamic screen width
        // Ignore taps in the action button area (right 80px)
        return;
      }
      runOnJS(handleSingleTap)(event.x, event.y);
    });

  // Double tap gesture for liking posts
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .maxDuration(300)
    .onStart((event) => {
      'worklet';
      // Double tap anywhere on video/image to like
      runOnJS(handleDoubleTap)(event.x, event.y);
    });

  // Long press gesture for videos to enter S2
  const longPressGesture = Gesture.LongPress()
    .minDuration(500) // 500ms to distinguish from single tap
    .onStart((event) => {
      'worklet';
      // Only handle long press if not in the action button area
      if (viewState === 'fullscreen' && event.x > layout.screenWidth - 80) { // Use dynamic screen width
        return;
      }
      
      // Only for videos in fullscreen view
      if (viewState === 'fullscreen') {
        const currentPost = regularPosts[currentIndex];
        if (currentPost && (currentPost.mediaType === 'video' || currentPost.pexelsVideoId)) {
          console.log('⏳ Long press on video - entering S2');
          runOnJS(transitionToContentOnly)();
        }
      }
    });

  // Pinch gesture for zoom (activates S2)
  const pinchGesture = Gesture.Pinch()
    .onStart((event) => {
      'worklet';
      // Pinch to zoom activates S2 for both images and videos - use shared value mirror
      if (viewStateSV.value === 1) {
        console.log('🔍 Pinch gesture detected - entering S2');
        runOnJS(transitionToContentOnly)();
      }
    })
    .onUpdate((event) => {
      'worklet';
      // TODO: Implement actual zoom functionality
      // For now, just entering S2 is sufficient
    });
    
  // Swipe gestures for navigation and interactions
  const swipeGesture = Gesture.Pan()
    .onStart((event) => {
      'worklet';
      // Track starting position for all view states
      startY.value = event.y;
    })
    .onUpdate((event) => {
      'worklet';
      // Different behavior based on view state
      if (viewState === 'content-only') {
        // In S2: Only allow horizontal swipes (left/right), no vertical
        return;
      } else if (viewState === 'initial' && event.translationY < 0) {
        // S0: Swiping up - prepare to transition to fullscreen
        const progress = Math.min(1, Math.abs(event.translationY) / (layout.screenHeight * 0.15)); // Use dynamic height
        // Could add visual feedback here based on progress
      } else if (viewState === 'fullscreen' && event.translationY > 0) {
        // S1: Swiping down - prepare to transition back to initial
        const progress = Math.min(1, event.translationY / (layout.screenHeight * 0.15)); // Use dynamic height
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
          if (event.translationY < -layout.screenHeight * 0.1) { // Use dynamic height
            // Swipe up: Next post
            if (currentIndex < regularPosts.length - 1) {
              runOnJS(scrollToPost)(currentIndex + 1, true);
            }
          } else if (event.translationY > layout.screenHeight * 0.1) { // Use dynamic height
            // Swipe down: Previous post
            if (currentIndex > 0) {
              runOnJS(scrollToPost)(currentIndex - 1, true);
            }
          }
        }
        return; // Don't change view states for videos
      }
      
      // Handle gestures based on view state (for images only) - use shared value mirror
      if (viewStateSV.value === 2) {
        // S2: Handle horizontal swipes only
        if (Math.abs(event.translationX) > Math.abs(event.translationY)) {
          // Horizontal swipe detected
          if (event.translationX < -layout.screenWidth * 0.2) { // Use dynamic width
            // Left swipe: Go to creator profile
            runOnJS(handleLeftSwipeToProfile)();
          } else if (event.translationX > layout.screenWidth * 0.2) { // Use dynamic width
            // Right swipe: Go back to S1 (fullscreen)
            runOnJS(transitionBackToFullscreen)();
          }
        }
        return;
      }
      
      // S0: Handle vertical swipes for view transitions (images only)
      if (viewStateSV.value === 0 && 
          event.translationY < -layout.screenHeight * 0.1) { // Use dynamic height - Swiped up at least 10% of screen height
        runOnJS(transitionToFullscreen)();
      }
      // S1: Handle both vertical and horizontal swipes
      else if (viewStateSV.value === 1) {
        // Check if it's primarily a vertical or horizontal swipe
        const isVerticalSwipe = Math.abs(event.translationY) > Math.abs(event.translationX);
        
        if (isVerticalSwipe) {
          // Vertical swipes: Post navigation
          if (event.translationY < -layout.screenHeight * 0.1) { // Use dynamic height
            // Swipe up: Next post
            if (currentIndex < regularPosts.length - 1) {
              runOnJS(scrollToPost)(currentIndex + 1, true);
            }
          } else if (event.translationY > layout.screenHeight * 0.1) { // Use dynamic height
            // Swipe down: Previous post OR back to initial view if at first post
            if (currentIndex > 0) {
              // Go to previous post
              runOnJS(scrollToPost)(currentIndex - 1, true);
            } else {
              // At first post, go back to initial view
              runOnJS(transitionToInitial)();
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
          if (event.translationX < -layout.screenWidth * 0.2) { // Use dynamic width
            // Left swipe: Go to creator profile
            runOnJS(handleLeftSwipeToProfile)();
          } else if (event.x < 50 && event.translationX > layout.screenWidth * 0.3 && Platform.OS !== 'web') { // Use dynamic width
            // iOS-style back gesture (left edge swipe right)
            runOnJS(transitionToInitial)();
          }
        }
      }
    });

  const renderPost = ({ item: post, index }: { item: any, index: number }) => {
    // For now, use the user data from the post object (which includes username, avatar)
    // In a real app, you might want to pre-load user data or use a different approach
    const user: User = {
      id: post.userId,
      username: post.username,
      name: post.username,
      avatar: post.avatar,
      bio: '',
      quote: '',
      followerCount: 0,
      followingCount: 0,
      postCount: 0,
      dcPoints: 0,
      isDesigner: false,
      impressions: 0,
      isAd: false,
      isCurrentUser: false,
    };
    if (!user) return null;

    // Debug logging for first post
    if (index === 0) {
      console.log(`🎯 Rendering first post (index ${index}):`, {
        postId: post.id,
        viewState: viewState,
        isVideo: post.mediaType === 'video' || post.pexelsVideoId,
        containerStyle: viewState === 'initial' && index === 0 ? 'firstPostContainer' : 'regular'
      });
    }

    // Skip ALL posts in initial view - no PostCards shown
    if (viewState === 'initial') {
      return null;
    }

    return (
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
          isFirstPost={false} // No special first post handling
        />
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, themeStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'white', fontSize: 16 }}>Loading posts...</Text>
      </View>
    );
  }

  // Close button for content-only view - iOS only (Android uses hardware back button)
  const renderCloseButton = () => {
    if (viewState === 'content-only' && Platform.OS === 'ios') {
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

  // Initial view - render StoryBar as top layer with absolute positioning
  if (viewState === 'initial') {
    return (
      <View style={{ 
        flex: 1, 
        backgroundColor: '#000000',
      }}>
        <StoryBar
          onPressStory={(usernameOrId: string) => {
            try {
              // Navigate to story viewer with proper route structure
              router.push(`/(stories)/${usernameOrId}/1`);
            } catch (error) {
              console.error('🚫 HomePage: Navigation error:', error);
            }
          }}
          onUserPress={(userId: string) => {
            handleUserPress(userId);
          }}
          onStoryListChange={(storyList) => {
            // Story list updated
          }}
        />
      </View>
    );
  }

  // Fullscreen view - with container for complex layout
  return (
    <View style={[styles.container, themeStyles.container]}>
      <GestureDetector gesture={Gesture.Simultaneous(
        transitionGesture, 
        Gesture.Race(doubleTapGesture, longPressGesture, singleTapGesture), 
        swipeGesture,
        pinchGesture
      )}>
        <Reanimated.View style={[styles.container, themeStyles.container, contentAnimatedStyle]}>
          {/* Close Button for Content-Only View */}
          {renderCloseButton()}
          
          <AnimatedFlatList
        ref={flatListRef}
        data={regularPosts}
        renderItem={renderPost}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        
        decelerationRate={0.994}
        snapToInterval={screenHeight}
        snapToAlignment="start"
        pagingEnabled={true}
        disableIntervalMomentum={true}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        
        removeClippedSubviews={true}
        maxToRenderPerBatch={3}
        windowSize={5}
        initialNumToRender={2}
        updateCellsBatchingPeriod={100}
        getItemLayout={(data, index) => ({
          length: screenHeight,
          offset: screenHeight * index,
          index,
        })}
        style={{ 
          backgroundColor: '#000000',
          flex: 1,
        }}
        contentContainerStyle={{ 
          paddingTop: 0,
          paddingBottom: responsiveSizes.tabBarHeight,
          backgroundColor: '#000000',
          flexGrow: 1,
        }}
      />
        </Reanimated.View>
      </GestureDetector>

      {/* Global Overlays - Show in all views */}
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

      {/* Bottom Sheets - Uses UI Store */}
      <CommentBottomSheet />
      <ShareBottomSheet />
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
    overflow: 'hidden', // Ensure content respects rounded corners and doesn't overflow
    zIndex: 1, // Much lower than StoryBar to ensure StoryBar stays as first layer
    // CRITICAL: PostCard shows 3:4 aspect ratio in initial view
    height: screenWidth * (4/3), // 3:4 aspect ratio height (width * 4/3)
    width: '100%', // Full width
    maxHeight: screenWidth * (4/3), // Ensure it doesn't exceed 3:4 ratio
  },
});
