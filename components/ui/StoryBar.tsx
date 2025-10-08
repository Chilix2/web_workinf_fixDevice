import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import { users, notifications } from '../../constants/mockData';
import { dedupeBy } from '../../utils/dedupeUtils';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import StoryCreator from './StoryCreator';
import { activeTheme } from '../../constants/themes';
import { TIKTOK_LAYOUT, STORY_AVATAR_CONFIG } from '../../constants/tiktokLayout';
import { useUser } from '../../hooks/useUser';

type StoryBarProps = {
  onPressStory: (usernameOrId: string) => void;
  onUserPress: (userId: string) => void;
  onStoryListChange: (storyList: any[]) => void; // Callback to pass story list to parent
};

const { width } = Dimensions.get('window');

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

const StoryBar: React.FC<StoryBarProps> = ({ onPressStory, onUserPress, onStoryListChange }) => {
  const [showStoryCreator, setShowStoryCreator] = useState(false);
  const router = useRouter();
  const { profile } = useUser();
  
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
      bio: creator.isVerified ? 'Professional Designer' : 'Fashion Enthusiast',
      quote: creator.isVerified ? 'Creating tomorrow\'s fashion today ✨' : 'Style is my passion 💫',
      followerCount: creator.isVerified ? 25000 : 8500,
      followingCount: 550,
      postCount: 25,
      isCurrentUser: false,
      isDesigner: Boolean(creator.isVerified),
      dcPoints: creator.isVerified ? 12500 : 4500,
      isAd: false,
      displayName: creator.displayName,
      isCurrentUser: creator.username === 'current_user',
    };
  }, []);

  const handleCloseStoryCreator = useCallback(() => {
    setShowStoryCreator(false);
  }, []);

  return (
    <>
      <View style={styles.container}>
        {/* Header with "Yours" headline, notification bell, and profile icon */}
        <View style={styles.header}>
          <Text style={styles.headline}>Yours</Text>
          <View style={styles.rightSection}>
            {/* Notification Bell */}
            <TouchableOpacity 
              style={styles.notificationIconContainer}
              onPress={() => router.push('/notifications')}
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
              activeOpacity={0.7}
            >
              <UserAvatar
                user={{
                  id: 'user1',
                  username: 'current_user',
                  name: 'Current User',
                  avatar: currentUser?.avatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
                  bio: '',
                  quote: '',
                  followerCount: 0,
                  followingCount: 0,
                  postCount: 0,
                  isCurrentUser: true,
                  isDesigner: false,
                  dcPoints: 0,
                  impressions: 0,
                  isAd: false,
                }}
                size={28}
                showUsername={false}
                showStoryRing={false}
              />
            </TouchableOpacity>
          </View>
        </View>
        
        <ScrollView
          horizontal={true}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          style={styles.scrollViewStyle}
          scrollEnabled={true}
          bounces={true}
          decelerationRate="normal"
          nestedScrollEnabled={true}
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={() => console.log('📜 ScrollView: Scroll started')}
        >
          {allStoryUsers && allStoryUsers.length > 0 ? allStoryUsers.map((creator, index) => {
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

            return (
              <View
                key={creator.id || `story-${index}`}
                style={styles.storyItem}
              >
                <UserAvatar
                  user={user}
                  size={STORY_AVATAR_SIZE} // Use calculated size for consistency
                  showUsername={true}
                  showStoryRing={true}
                  storyStatus={storyStatus}
                  showAddButton={isCurrentUser && !hasStories}
                  onPress={() => {
                    console.log('🟢 UserAvatar onPress triggered!', { creator, index });
                    handleStoryPress(creator, index);
                  }}
                  onAddStory={isCurrentUser ? () => setShowStoryCreator(true) : undefined}
                />
              </View>
            );
          }) : (
            <View style={styles.noCreatorsContainer}>
              <Text style={styles.noCreatorsText}>No stories available</Text>
            </View>
          )}
        </ScrollView>
      </View>

      {/* Story Creator Modal */}
      {showStoryCreator && (
        <StoryCreator
          isVisible={showStoryCreator}
          onClose={handleCloseStoryCreator}
        />
      )}
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#000000', // Black background for TikTok style
    paddingVertical: 4,
    paddingTop: 8,
    justifyContent: 'flex-start', // Align content to top
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  headline: {
    fontSize: 24, // Increased TikTok font size
    fontWeight: '700', // Bold weight to match TikTok
    fontFamily: 'Gotham Rounded Medium', // TikTok font
    color: '#FFFFFF', // White text on black background
    textAlign: 'center', // Center aligned like TikTok (restored)
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notificationIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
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
    width: 32,
    height: 32,
    borderRadius: 16,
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