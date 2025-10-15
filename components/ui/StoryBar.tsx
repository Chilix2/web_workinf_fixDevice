import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Reanimated, { useAnimatedStyle, interpolate, Extrapolation, SharedValue, runOnJS } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell } from 'lucide-react-native';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import { users, notifications } from '../../constants/mockData';
import { dedupeBy } from '../../utils/dedupeUtils';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import StoryCreator from './StoryCreator';
import { activeTheme } from '../../constants/themes';
import { TIKTOK_LAYOUT, STORY_AVATAR_CONFIG } from '../../constants/tiktokLayout';
import { useTikTokLayout } from '../../hooks/useTikTokLayout';
import { useUser } from '../../hooks/useUser';

type StoryBarProps = {
  onPressStory: (usernameOrId: string) => void;
  onUserPress: (userId: string) => void;
  onStoryListChange: (storyList: any[]) => void; // Callback to pass story list to parent
  scrollY?: SharedValue<number>; // Optional scroll position for collapse animation
};

const { width } = Dimensions.get('window');

// StoryBar height constant for collapse animation
const STORY_BAR_HEIGHT = 120; // Base height for animation calculations

// Calculate total height including safe area
const getStoryBarTotalHeight = (safeAreaTop: number) => STORY_BAR_HEIGHT + safeAreaTop;

// Calculate story dimensions to fit exactly 3.25 stories in viewport with perfect centering
const VISIBLE_STORIES = 3.25; // Show exactly 3.25 stories including "Your story" to indicate more content
const STORY_GAP = 20; // Gap between stories
const MAX_AVATAR_SIZE = 100; // Maximum avatar size for reasonable display

// Calculate optimal avatar size first
const TOTAL_GAP_SPACE = STORY_GAP * (Math.floor(VISIBLE_STORIES) - 1); // gaps between visible stories
const AVAILABLE_SPACE_FOR_AVATARS = width - TOTAL_GAP_SPACE;
const CALCULATED_AVATAR_SIZE = Math.floor(AVAILABLE_SPACE_FOR_AVATARS / VISIBLE_STORIES);
const STORY_AVATAR_SIZE = Math.min(CALCULATED_AVATAR_SIZE, MAX_AVATAR_SIZE);

// Calculate the actual space used by visible stories
const STORY_ITEM_WIDTH = STORY_AVATAR_SIZE + 16; // Avatar + padding for username
const TOTAL_CONTENT_WIDTH = (STORY_ITEM_WIDTH * Math.floor(VISIBLE_STORIES)) + (STORY_GAP * (Math.floor(VISIBLE_STORIES) - 1));

// Calculate dynamic horizontal padding to center the content perfectly
const HORIZONTAL_PADDING = Math.max(0, (width - TOTAL_CONTENT_WIDTH) / 2);

// Perfect centering calculations complete

const StoryBar: React.FC<StoryBarProps> = ({ onPressStory, onUserPress, onStoryListChange, scrollY }) => {
  const [showStoryCreator, setShowStoryCreator] = useState(false);
  const [currentScrollIndex, setCurrentScrollIndex] = useState(0); // Track current scroll position
  const router = useRouter();
  const { profile } = useUser();
  const insets = useSafeAreaInsets();
  
  // Use industry-standard responsive layout hook
  const layout = useTikTokLayout();
  
  // Calculate notification count for current user
  const notificationCount = useMemo(() => {
    return notifications.filter(n => n.userId === 'user1').length;
  }, []);
  
  // Get all story creators and apply deduplication
  const allStoryCreators = useMemo(() => {
    const creators = getAllStoryCreators();
    // Deduplicate by avatar to ensure each story avatar appears only once
    return dedupeBy(creators, (creator) => creator.avatar);
  }, []);
  
  // Create "Your Story" as first entry (always first)
  const currentUser = users.find(u => u.username === 'current_user');
  const yourStory = useMemo(() => ({
    id: 'user1',
    username: 'current_user',
    displayName: 'Your story',
    avatar: currentUser?.avatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
    muted: false,
    isVerified: false,
    isFollowing: false,
    stories: [], // Current user starts with no stories
    isDesigner: false,
    isCurrentUser: true,
  }), [currentUser]);

  // Get more story creators to show more stories while maintaining 3.25 visibility
  // Show all available creators (up to 8-10 total) to allow horizontal scrolling
  const otherCreators = useMemo(() => 
    allStoryCreators, // Show all deduplicated creators
    [allStoryCreators]
  );

  // Combine: Your story first, then all others
  const allStoryUsers = useMemo(() => 
    [yourStory, ...otherCreators], 
    [yourStory, otherCreators]
  );

  useEffect(() => {
    // Pass story list to parent for MiniStoryBar (include "Your story")
    onStoryListChange([yourStory, ...allStoryCreators]);
  }, [yourStory, allStoryCreators, onStoryListChange]);

  const handleStoryPress = useCallback((creator: any, index: number) => {
    console.log('🎯 StoryBar: handleStoryPress called', { creator, index });
    const isCurrentUser = creator.username === 'current_user';
    const hasStories = creator.stories && creator.stories.length > 0;
    
    console.log('🎯 StoryBar: Story press details', { 
      isCurrentUser, 
      hasStories, 
      username: creator.username, 
      id: creator.id 
    });
    
    if (isCurrentUser && !hasStories) {
      console.log('🎯 StoryBar: Opening story creator');
      // Show story creator for current user with no stories
      setShowStoryCreator(true);
    } else {
      console.log('🎯 StoryBar: Navigating to story viewer', creator.id);
      // Always navigate to story viewer for any story click
      // This ensures we go to story viewer, not post viewer
      onPressStory(creator.id);
    }
  }, [onPressStory]);

  // Convert StoryCreator to User format for UserAvatar compatibility
  const convertToUser = useCallback((creator: any) => {
    return {
      id: creator.id || creator.username,
      username: creator.username,
      avatar: creator.avatar,
      name: creator.displayName || creator.username,
      isDesigner: Boolean(creator.isVerified),
      isVerified: Boolean(creator.isVerified),
      isCurrentUser: false,
      isCloseFriend: false,
    };
  }, []);

  const handleCloseStoryCreator = useCallback(() => {
    setShowStoryCreator(false);
  }, []);

  // Instagram-style story item that prioritizes scrolling over tapping
  const renderStoryItem = useCallback(({ item: creator, index }: { item: any; index: number }) => {
    const isCurrentUser = creator.username === 'current_user' || creator.isCurrentUser;
    const hasStories = creator.stories && creator.stories.length > 0;
    
    // For current user, use direct path to avoid convertToUser conflicts
    const user = isCurrentUser ? {
      ...creator,
      isDesigner: false,      // Force round avatar
      isCurrentUser: true,    // Mark as current user
      name: creator.displayName || 'Your story',
    } : convertToUser(creator);
    
    // Determine story status for ring display - including current user
    const storyStatus = hasStories 
      ? 'unseen' // Show active story ring for any user with stories (including current user)
      : 'none'; // No ring for users without stories

    // Create tap gesture for avatar area (story viewer)
    const avatarTapGesture = Gesture.Tap()
      .maxDuration(200)
      .shouldCancelWhenOutside(true)
      .hitSlop({ top: 8, bottom: 8, left: 8, right: 8 }) // Expanded touch area
      .onStart(() => {
        'worklet';
        console.log('🎯 Avatar tap detected');
        // Add haptic feedback
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
        // Handle story press
        if (isCurrentUser && !hasStories) {
          runOnJS(setShowStoryCreator)(true);
        } else {
          runOnJS(handleStoryPress)(creator, index);
        }
      });

    // Create tap gesture for username area (user profile)
    const usernameTapGesture = Gesture.Tap()
      .maxDuration(200)
      .shouldCancelWhenOutside(true)
      .hitSlop({ top: 8, bottom: 8, left: 8, right: 8 }) // Expanded touch area
      .onStart(() => {
        'worklet';
        console.log('🎯 Username tap detected for:', creator.username);
        // Add haptic feedback
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
        // Navigate to user profile instead of story
        runOnJS(onUserPress)(creator.id || creator.username);
      });

    return (
      <Reanimated.View 
        style={styles.storyItemContainer}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={isCurrentUser ? 'Your story' : `${user.name || user.username}'s story`}
      >
        <View style={styles.storyItemContent}>
          {/* Avatar area - opens story viewer */}
          <GestureDetector gesture={avatarTapGesture}>
            <View 
              style={styles.avatarTouchArea}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={isCurrentUser ? 'Your story' : `View ${user.name || user.username}'s story`}
              accessibilityHint="Double tap to open story"
            >
              <UserAvatar
                user={user}
                size={STORY_AVATAR_SIZE}
                showUsername={false} // Don't show username in avatar component
                showStoryRing={true}
                storyStatus={storyStatus}
                showAddButton={isCurrentUser && !hasStories}
                onPress={undefined} // Completely disable UserAvatar touch handling
                onAddStory={undefined} // Handle via gesture
              />
            </View>
          </GestureDetector>
          
          {/* Username area - opens user profile */}
          <GestureDetector gesture={usernameTapGesture}>
            <View 
              style={styles.usernameTouchArea}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`View ${user.name || user.username}'s profile`}
              accessibilityHint="Double tap to open profile"
            >
              <Text
                style={styles.storyUsername}
                numberOfLines={1}
              >
                {user.isCurrentUser ? 'Your story' : (user.username || user.name || 'No username')}
              </Text>
            </View>
          </GestureDetector>
        </View>
      </Reanimated.View>
    );
  }, [handleStoryPress, convertToUser, setShowStoryCreator, onUserPress]);

  // FlatList performance optimizations
  const getItemLayout = useCallback((data: any, index: number) => ({
    length: STORY_ITEM_WIDTH,
    offset: STORY_ITEM_WIDTH * index,
    index,
  }), []);

  const keyExtractor = useCallback((item: any, index: number) => 
    item.id || `story-${index}`, []);

  // Collapsible animation style with safe area
  const animatedContainerStyle = useAnimatedStyle(() => {
    const totalHeight = STORY_BAR_HEIGHT + insets.top;
    
    if (!scrollY) {
      return { 
        height: totalHeight, 
        opacity: 1,
        overflow: 'visible', // Allow content to extend when not animating
      };
    }

    // Collapse animation: height goes from total height to 0 over scroll range
    const height = interpolate(
      scrollY.value,
      [0, totalHeight],
      [totalHeight, 0],
      Extrapolation.CLAMP
    );

    // Opacity fades out as height decreases
    const opacity = interpolate(
      scrollY.value,
      [0, totalHeight * 0.5, totalHeight],
      [1, 0.5, 0],
      Extrapolation.CLAMP
    );

    return {
      height,
      opacity,
      overflow: height < totalHeight * 0.9 ? 'hidden' : 'visible', // Only clip when actively collapsing
    };
  }, [scrollY, insets.top]);

  return (
    <>
      <Reanimated.View 
        collapsable={false}
        style={[styles.container, animatedContainerStyle]}
      >
        {/* Header with "Yours" headline, notification bell, and profile icon */}
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          {/* Left spacer for centering */}
          <View style={styles.leftSpacer} />
          
          <Text style={styles.headline}>Yours</Text>
          
          <View style={styles.rightSection}>
            {/* Notification Bell */}
            <TouchableOpacity 
              style={styles.notificationIconContainer}
              onPress={() => router.push('/notifications')}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              accessibilityHint={`${notificationCount} unread notification${notificationCount !== 1 ? 's' : ''}`}
              activeOpacity={0.7}
            >
              <View style={styles.bellIconContainer}>
                <Bell size={18} color="#FFFFFF" strokeWidth={2} />
                {/* Instagram-style counter for notifications - copied from inbox */}
                {notificationCount > 0 && (
                  <View style={styles.tabNotificationBadge}>
                    <Text style={styles.tabNotificationText}>
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
            
            {/* Profile Icon */}
            <TouchableOpacity 
              style={styles.profileIconContainer}
              onPress={() => router.push('/(tabs)/your-profile')}
              accessibilityRole="button"
              accessibilityLabel="Your profile"
              accessibilityHint="Double tap to view your profile"
              activeOpacity={0.7}
            >
              <UserAvatar
                user={{
                  id: 'user1',
                  username: 'current_user',
                  name: 'Current User',
                  avatar: currentUser?.avatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
                  isCurrentUser: true,
                  isDesigner: false,
                }}
                size={28}
                showUsername={false}
                showStoryRing={false}
              />
            </TouchableOpacity>
          </View>
        </View>
        
        <FlatList
          data={allStoryUsers}
          renderItem={renderStoryItem}
          keyExtractor={keyExtractor}
          getItemLayout={getItemLayout}
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          style={styles.scrollViewStyle}
          snapToInterval={STORY_ITEM_WIDTH} // Snap to each story item
          snapToAlignment="start" // Start alignment for consistent snapping
          decelerationRate="normal" // Normal deceleration for natural feel
          bounces={false} // Disable bounces to prevent lag
          scrollEventThrottle={1} // Maximum responsiveness for immediate scroll detection
          removeClippedSubviews={false} // Keep false to prevent touch issues
          initialNumToRender={8} // Pre-render more items
          maxToRenderPerBatch={4} // Larger batches
          windowSize={10} // Larger window
          updateCellsBatchingPeriod={16} // Faster updates for immediate response
          disableIntervalMomentum={true} // Enable precise snapping
          nestedScrollEnabled={false} // Prevent conflicts
          directionalLockEnabled={true} // Lock to horizontal only
          alwaysBounceHorizontal={false} // No horizontal bounce
          pagingEnabled={false} // Custom snap behavior
          scrollsToTop={false} // Prevent accidental scroll to top
          keyboardShouldPersistTaps="handled" // Allow taps while maintaining scroll priority
          onScrollBeginDrag={() => {
            console.log('📜 StoryBar: Immediate scroll started');
          }}
          onMomentumScrollEnd={(event) => {
            // Enhanced scroll end handling with proper snapping
            const offsetX = event.nativeEvent.contentOffset.x;
            const snapIndex = Math.round(offsetX / STORY_ITEM_WIDTH);
            setCurrentScrollIndex(snapIndex);
            console.log('📜 StoryBar: Snapped to index:', snapIndex);
            
            // Non-blocking haptic feedback
            requestAnimationFrame(() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            });
          }}
          onScrollEndDrag={(event) => {
            // Immediate response to drag end
            const velocity = event.nativeEvent.velocity?.x || 0;
            console.log('📜 StoryBar: Drag ended - velocity:', velocity);
            
            // Haptic feedback for any scroll gesture
            if (Math.abs(velocity) > 50) {
              requestAnimationFrame(() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              });
            }
          }}
          ListEmptyComponent={() => (
            <View style={styles.noCreatorsContainer}>
              <Text style={styles.noCreatorsText}>No stories available</Text>
            </View>
          )}
        />
      </Reanimated.View>

      {/* Story Creator Modal */}
      {showStoryCreator && (
        <StoryCreator
          visible={showStoryCreator}
          onClose={handleCloseStoryCreator}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000000', // Black background for TikTok style
    paddingTop: 8, // Base padding
    paddingBottom: 12, // Prevent bottom crop of avatars and usernames
    justifyContent: 'flex-start', // Align content to top
    minHeight: STORY_BAR_HEIGHT, // Minimum height for animation
    overflow: 'visible', // Allow rings/shadows to extend properly on Android
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  leftSpacer: {
    width: 100, // Match the width of rightSection (44 + 12 + 44 = 100px)
  },
  headline: {
    fontSize: 24, // Increased TikTok font size
    fontWeight: '700', // Bold weight to match TikTok
    fontFamily: 'Gotham Rounded Medium', // TikTok font
    color: '#FFFFFF', // White text on black background
    textAlign: 'center', // Center aligned like TikTok
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellIconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Copied exactly from InboxScreen tabNotificationBadge
  tabNotificationBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  // Copied exactly from InboxScreen tabNotificationText
  tabNotificationText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  scrollViewStyle: {
    backgroundColor: '#000000',
    flexGrow: 0, // Prevent ScrollView from taking full height
    overflow: 'visible', // Allow content to extend beyond bounds
  },
  scrollContent: {
    paddingLeft: HORIZONTAL_PADDING, // Left padding for perfect centering
    paddingRight: HORIZONTAL_PADDING, // Right padding for scroll end
    alignItems: 'flex-start', // Align to top to show usernames
    paddingBottom: 5, // Minimal bottom padding to bring PostCard closer
    backgroundColor: '#000000', // Ensure black background
    flexDirection: 'row', // Ensure horizontal layout
  },
  storyItem: {
    alignItems: 'center',
    width: STORY_ITEM_WIDTH, // Use calculated width for proper spacing
    marginRight: STORY_GAP, // Use calculated gap for proper spacing
    backgroundColor: '#000000', // Ensure black background
    paddingVertical: 8, // Add vertical padding for larger touch area
    minHeight: 100, // Ensure minimum height covers avatar + username area
    justifyContent: 'flex-start', // Align content to top
    // Debug: Uncomment to visualize touch areas
    // borderWidth: 1,
    // borderColor: 'rgba(255, 0, 0, 0.3)',
  },
  storyItemContainer: {
    // Container that allows FlatList scrolling to take complete priority
    alignItems: 'center',
    width: STORY_ITEM_WIDTH, // Full calculated width for proper spacing
    marginRight: STORY_GAP, // Use calculated gap for proper spacing
    backgroundColor: 'transparent', // Transparent to not interfere with scrolling
    paddingVertical: 8, // Increased padding for better touch area
    minHeight: 120, // Increased height for better touch coverage
    justifyContent: 'center', // Center content vertically
    // Debug: Uncomment to visualize full touch areas
    // borderWidth: 2,
    // borderColor: 'rgba(0, 255, 0, 0.5)',
  },
  storyItemContent: {
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#000000', // Black background for content
    borderRadius: 8, // Slight rounding for better visual
    paddingVertical: 2, // Minimal padding around content
  },
  avatarTouchArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4, // Touch area padding around avatar
  },
  usernameTouchArea: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4, // Touch area padding around username
    paddingHorizontal: 8, // Horizontal padding for easier tapping
    marginTop: 5, // Space between avatar and username
    minHeight: 20, // Minimum height for touch area
  },
  storyUsername: {
    fontSize: 12,
    color: '#FFFFFF', // White text on black background
    textAlign: 'center',
    fontWeight: '500',
    width: 80, // Match UserAvatar username width
  },
  partialStory: {
    width: STORY_ITEM_WIDTH * 0.25, // Use calculated story item width
    opacity: 0.5,
  },
  // No creators fallback
  noCreatorsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  noCreatorsText: {
    color: '#FFFFFF', // White text on black background
    fontSize: 14,
    opacity: 0.6,
  },
});

export default StoryBar;