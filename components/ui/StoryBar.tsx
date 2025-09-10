import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import { users } from '../../constants/mockData';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import StoryCreator from './StoryCreator';
import { activeTheme } from '../../constants/themes';
import { TIKTOK_LAYOUT } from '../../constants/tiktokLayout';

type StoryBarProps = {
  onPressStory: (usernameOrId: string) => void;
  onUserPress: (userId: string) => void;
  onStoryListChange: (storyList: any[]) => void; // Callback to pass story list to parent
};

const { width } = Dimensions.get('window');

// Calculate story dimensions to fit exactly 3 stories in viewport with perfect centering
const VISIBLE_STORIES = 3; // Show exactly 3 stories including "Your story"
const STORY_GAP = 20; // Gap between stories
const MAX_AVATAR_SIZE = 100; // Maximum avatar size for reasonable display

// Calculate optimal avatar size first
const TOTAL_GAP_SPACE = STORY_GAP * (VISIBLE_STORIES - 1); // 2 gaps between 3 stories
const AVAILABLE_SPACE_FOR_AVATARS = width - TOTAL_GAP_SPACE;
const CALCULATED_AVATAR_SIZE = Math.floor(AVAILABLE_SPACE_FOR_AVATARS / VISIBLE_STORIES);
const STORY_AVATAR_SIZE = Math.min(CALCULATED_AVATAR_SIZE, MAX_AVATAR_SIZE);

// Calculate the actual space used by 3 stories
const STORY_ITEM_WIDTH = STORY_AVATAR_SIZE + 16; // Avatar + padding for username
const TOTAL_CONTENT_WIDTH = (STORY_ITEM_WIDTH * VISIBLE_STORIES) + (STORY_GAP * (VISIBLE_STORIES - 1));

// Calculate dynamic horizontal padding to center the content perfectly
const HORIZONTAL_PADDING = Math.max(0, (width - TOTAL_CONTENT_WIDTH) / 2);

// Perfect centering calculations complete

const StoryBar: React.FC<StoryBarProps> = ({ onPressStory, onUserPress, onStoryListChange }) => {
  const [showStoryCreator, setShowStoryCreator] = useState(false);
  
  // Get all story creators and pass to parent
  const allStoryCreators = useMemo(() => getAllStoryCreators(), []);
  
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

  // Get other story creators (limit to 2 to make exactly 3 total with "Your story")
  const otherCreators = useMemo(() => 
    allStoryCreators.slice(0, 2), 
    [allStoryCreators]
  );

  // Combine: Your story first, then 2 others = exactly 3 total
  const allStoryUsers = useMemo(() => 
    [yourStory, ...otherCreators], 
    [yourStory, otherCreators]
  );

  useEffect(() => {
    // Pass story list to parent for MiniStoryBar (include "Your story")
    onStoryListChange([yourStory, ...allStoryCreators]);
  }, [yourStory, allStoryCreators, onStoryListChange]);

  const handleStoryPress = useCallback((creator: any, index: number) => {
    const isCurrentUser = creator.username === 'current_user';
    const hasStories = creator.stories && creator.stories.length > 0;
    
    if (isCurrentUser && !hasStories) {
      // Show story creator for current user with no stories
      setShowStoryCreator(true);
    } else if (hasStories) {
      // Navigate to story viewer
      onPressStory(creator.username || creator.id);
    } else {
      // Navigate to user profile
      onUserPress(creator.id || creator.username);
    }
  }, [onPressStory, onUserPress]);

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
        {/* "Yours" headline */}
        <Text style={styles.headline}>Yours</Text>
        
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          style={{ backgroundColor: '#000000' }}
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
                  size={STORY_AVATAR_SIZE}
                  showUsername={true}
                  showStoryRing={true}
                  storyStatus={storyStatus}
                  showAddButton={isCurrentUser && !hasStories}
                  onPress={() => handleStoryPress(creator, index)}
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
  headline: {
    fontSize: 24, // Increased TikTok font size
    fontWeight: '700', // Bold weight to match TikTok
    fontFamily: 'Gotham Rounded Medium', // TikTok font
    color: '#FFFFFF', // White text on black background
    textAlign: 'center', // Center aligned like TikTok
    marginBottom: 8,
  },
  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    alignItems: 'flex-start', // Align to top to show usernames
    paddingBottom: 5, // Minimal bottom padding to bring PostCard closer
    overflow: 'visible', // Ensure usernames aren't clipped
    backgroundColor: '#000000', // Ensure black background
  },
  storyItem: {
    alignItems: 'center',
    width: STORY_ITEM_WIDTH, // Use the calculated story item width
    marginRight: STORY_GAP, // Use calculated gap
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