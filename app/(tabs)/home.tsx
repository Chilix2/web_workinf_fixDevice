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
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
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
  
  const flatListRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  // Load posts from data provider
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setLoading(true);
        const postsData = await getPosts();
        const filteredPosts = postsData.filter(post => !post.isStory);
        setRegularPosts(filteredPosts);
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

  // Tap and long-press gesture handling
  const handleTap = useCallback((x: number, y: number) => {
    // Different tap behaviors based on view state
    if (viewState === 'initial') {
      // In initial view, tap transitions to fullscreen
      transitionToFullscreen();
    } else if (viewState === 'fullscreen') {
      // In fullscreen view, tap behavior depends on tap location
      const screenThird = screenWidth / 3;
      
      if (x < screenThird) {
        // Left third - go to previous post
        if (currentIndex > 0 && flatListRef.current) {
          flatListRef.current.scrollToIndex({
            index: currentIndex - 1,
            animated: true,
          });
        }
      } else if (x > screenThird * 2) {
        // Right third - go to next post
        if (currentIndex < regularPosts.length - 1 && flatListRef.current) {
          flatListRef.current.scrollToIndex({
            index: currentIndex + 1,
            animated: true,
          });
        }
      } else {
        // Middle third - toggle content visibility
        if (viewState === 'fullscreen') {
          transitionToContentOnly();
        } else if (viewState === 'content-only') {
          transitionBackToFullscreen();
        }
      }
    }
  }, [viewState, transitionToFullscreen, transitionToContentOnly, transitionBackToFullscreen, currentIndex, regularPosts.length]);
  
  // Long-press gesture handling
  const handleLongPressStart = useCallback(() => {
    if (viewState === 'fullscreen') {
      longPressTimer.current = setTimeout(() => {
        transitionToContentOnly();
      }, 400); // 350-450ms long-press threshold
    }
  }, [viewState, transitionToContentOnly]);

  const handleLongPressEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    
    if (viewState === 'content-only') {
      // Brief hold before returning to fullscreen
      setTimeout(() => {
        transitionBackToFullscreen();
      }, 400); // 300-600ms hold
    }
  }, [viewState, transitionBackToFullscreen]);

  // Tap gesture for different behaviors based on view state
  const tapGesture = Gesture.Tap()
    .onStart((event) => {
      // Only handle tap if not in the action button area (right side in fullscreen)
      if (viewState === 'fullscreen' && event.x > screenWidth - 80) {
        // Ignore taps in the action button area (right 80px)
        return;
      }
      handleTap(event.x, event.y);
    });
    
  // Swipe gestures for TikTok-style navigation
  const swipeGesture = Gesture.Pan()
    .onStart((event) => {
      // Disable swipe gestures in content-only view
      if (viewState === 'content-only') {
        return;
      }
      // Track starting position for both S0->S1 and S1->S0 transitions
      startY.current = event.y;
    })
    .onUpdate((event) => {
      // Disable swipe gestures in content-only view
      if (viewState === 'content-only') {
        return;
      }
      // Track swipe progress
      if (viewState === 'initial' && event.translationY < 0) {
        // Swiping up in initial view - prepare to transition to fullscreen
        const progress = Math.min(1, Math.abs(event.translationY) / (screenHeight * 0.15));
        // Could add visual feedback here based on progress
      } else if (viewState === 'fullscreen' && event.translationY > 0) {
        // Swiping down in fullscreen - prepare to transition back to initial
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
      // Disable swipe gestures in content-only view
      if (viewState === 'content-only') {
        return;
      }
      // Handle swipe up from initial view to fullscreen
      if (viewState === 'initial' && 
          event.translationY < -screenHeight * 0.1) { // Swiped up at least 10% of screen height
        transitionToFullscreen();
      }
      // Handle swipe down from fullscreen to initial view
      else if (viewState === 'fullscreen' && 
               event.translationY > screenHeight * 0.1) { // Swiped down at least 10% of screen height
        transitionToInitial();
      }
      // Handle iOS-style back gesture (left edge swipe right)
      else if (viewState === 'fullscreen' && 
          event.x < 50 && // Started from left edge
          event.translationX > screenWidth * 0.3 && // Swiped right at least 30% of screen
          Platform.OS !== 'web') {
        transitionToInitial();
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

      <GestureDetector gesture={Gesture.Simultaneous(transitionGesture, tapGesture, swipeGesture)}>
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
