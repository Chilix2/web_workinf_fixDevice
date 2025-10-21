import React from 'react';
import { ScrollView, View, StyleSheet, Dimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import UserAvatar from './UserAvatar';
import MiniYourStory from './MiniYourStory';
import { AvatarSize } from '../../utils/avatarUtils';
import { users } from '../../constants/mockData';

type MiniStoryBarProps = {
  onPressStory: (storyId: string) => void;
  onUserPress?: (userId: string) => void;
  maxVisible?: number; // Maximum number of stories to show
  storyList?: any[]; // Story list passed from StoryBar to maintain same order
};

const { width } = Dimensions.get('window');

// TikTok-style overlapping dimensions - exact match
const MINI_HORIZONTAL_PADDING = 16;
const MINI_OVERLAP_OFFSET = -20; // More aggressive overlap like TikTok
const MINI_AVATAR_SIZE = 32; // Smaller size like TikTok
const MINI_STORY_WIDTH = 40; // Fixed width for each story container (visual)
const MINI_TOUCH_AREA = 48; // Minimum accessibility touch size

const MiniStoryBar: React.FC<MiniStoryBarProps> = ({ 
  onPressStory, 
  onUserPress,
  maxVisible = 6,
  storyList 
}) => {
  const insets = useSafeAreaInsets();
  
  // Add "Your Story" as first item, then other active stories
  const limitedCreators = storyList 
    ? (() => {
        // Create "Your Story" entry (always first)
        const currentUserFromList = storyList.find(creator => 
          creator.username === 'current_user' || creator.isCurrentUser
        );
        
        const currentUserAvatar = users.find(u => u.username === 'current_user')?.avatar;
        const yourStory = {
          id: 'user1',
          username: 'current_user',
          displayName: 'Your story',
          avatar: currentUserAvatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
          muted: false,
          isVerified: false,
          isFollowing: false,
          stories: currentUserFromList?.stories || [], // Use stories if they exist
          isDesigner: false,
          isCurrentUser: true,
        };
        
        // YourStory created successfully
        
        // Filter out ALL current user entries from the list, then get active stories
        const otherCreatorsOnly = storyList.filter(creator => 
          creator.username !== 'current_user' && !creator.isCurrentUser
        );
        
        const activeStoriesOnly = otherCreatorsOnly.filter(creator => {
          if (!creator.stories || creator.stories.length === 0) return false;
          
          const hasUnseenStories = creator.stories.some((story: any) => !story.seen);
          const hasPartialStories = creator.stories.some((story: any) => story.seen === false || story.seen === undefined);
          return hasUnseenStories || hasPartialStories;
        });
        
        // Always start with "Your Story", then add other active stories
        const finalStories = [yourStory, ...activeStoriesOnly];
        
        // Final stories list prepared
        
        return finalStories.slice(0, maxVisible);
      })()
    : (() => {
        // Fallback logic - include "Your Story" + active creators
        const storyCreators = getAllStoryCreators();
        
        // Create "Your Story" entry
        const yourStory = {
          id: 'user1',
          username: 'current_user',
          displayName: 'Your story',
          avatar: users.find(u => u.username === 'current_user')?.avatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
          muted: false,
          isVerified: false,
          isFollowing: false,
          stories: [],
          isDesigner: false,
          isCurrentUser: true,
        };
        
        const activeCreators = storyCreators.filter(creator => 
          creator.stories && creator.stories.length > 0 && creator.username !== 'current_user'
        );
        
        const finalStories = [yourStory, ...activeCreators];
        
        console.log('MiniStoryBar fallback stories (with ONE Your Story):', finalStories.map(s => ({ 
          username: s.username, 
          isCurrentUser: s.isCurrentUser || false,
          hasStories: s.stories?.length > 0 
        })));
        
        return finalStories.slice(0, maxVisible);
      })();

  const handleStoryPress = (creator: any, index: number) => {
    console.log('🔵 MiniStoryBar: handleStoryPress', { 
      username: creator.username, 
      id: creator.id,
      isCurrentUser: creator.isCurrentUser,
      hasStories: creator.stories?.length > 0
    });
    
    // Add haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    if (creator.username === 'current_user' || creator.isCurrentUser) {
      // Handle "Your Story" tap
      if (creator.stories && creator.stories.length > 0 && onPressStory) {
        // Current user has stories, open story viewer
        onPressStory(creator.username || creator.id);
      } else {
        // Current user has no stories, could open story creator
        // For now, do nothing or could trigger story creation modal
        console.log('Open story creator for current user');
      }
    } else if (creator.stories && creator.stories.length > 0 && onPressStory) {
      // Other users with stories
      onPressStory(creator.username || creator.id);
    }
  };

  const handleUserPress = (creator: any) => {
    if (onUserPress) {
      onUserPress(creator.id);
    }
  };

  // Convert story creator to user format for UserAvatar
  const convertToUser = (creator: any) => {
    // Handle current user specially
    if (creator.username === 'current_user' || creator.isCurrentUser) {
      const existingUser = users.find(u => u.username === 'current_user');
      const avatar = creator.avatar || existingUser?.avatar || 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg';
      
      // Current user converted successfully
      
      return {
        id: creator.id || existingUser?.id || 'user1',
        username: 'current_user',
        avatar: avatar, // Ensure avatar is always set
        name: creator.displayName || 'Your story',
        bio: existingUser?.bio || 'Fashion enthusiast exploring the latest trends and styles',
        quote: existingUser?.quote || 'Style is a way to say who you are without having to speak ✨',
        followerCount: existingUser?.followerCount || 1250,
        followingCount: existingUser?.followingCount || 150,
        postCount: existingUser?.postCount || 12,
        dcPoints: existingUser?.dcPoints || 2850,
        isDesigner: false,
        impressions: existingUser?.impressions || 15000,
        isAd: false,
        isCurrentUser: true,
      };
    }

    // Handle other users
    const existingUser = users.find(u => u.username === creator.username);
    if (existingUser) {
      return existingUser;
    }
    
    return {
      id: creator.id,
      username: creator.username,
      avatar: creator.avatar,
      name: creator.displayName,
      bio: creator.isVerified ? 'Professional Designer' : 'Fashion Enthusiast',
      quote: creator.isVerified ? 'Creating tomorrow\'s fashion today ✨' : 'Style is my passion 💫',
      followerCount: creator.isVerified ? 25000 : 8500,
      followingCount: 550,
      postCount: 25,
      dcPoints: creator.isVerified ? 12500 : 4500,
      isDesigner: creator.isVerified,
      impressions: creator.isVerified ? 125000 : 45000,
      isAd: false,
      isCurrentUser: false,
    };
  };

  if (!limitedCreators || limitedCreators.length === 0) {
    return null; // Don't render if no stories
  }

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={{ pointerEvents: 'auto' } as any}
      >
        {limitedCreators.map((creator, index) => {
          const user = convertToUser(creator);
          const hasStories = creator.stories && creator.stories.length > 0;
          const isCurrentUser = creator.username === 'current_user' || creator.isCurrentUser;
          
          // Rendering story item
          
          return (
            <View
              key={`${creator.id}-${creator.username}-${index}`} // More unique key
              style={[
                styles.storyItem,
                { 
                  marginLeft: index > 0 ? MINI_OVERLAP_OFFSET : 0, // TikTok-style overlap
                  zIndex: limitedCreators.length - index, // Reverse z-index for proper stacking
                }
              ]}
            >
              {isCurrentUser ? (
                // Use dedicated MiniYourStory component for current user
                <MiniYourStory
                  user={user}
                  size={MINI_AVATAR_SIZE}
                  hasStories={hasStories}
                  onPress={() => handleStoryPress(creator, index)}
                  onAddStory={() => console.log('Open story creator from mini bar')}
                />
              ) : (
                // Use regular UserAvatar for other users
                <UserAvatar
                  user={user}
                  size={MINI_AVATAR_SIZE}
                  showUsername={false}
                  showStoryRing={true}
                  storyStatus={hasStories ? 'unseen' : 'none'}
                  compact={true} // Enable compact mode for mini stories
                  onPress={() => handleStoryPress(creator, index)}
                  onUserPress={onUserPress ? () => handleUserPress(creator) : undefined}
                  containerStyle={{ 
                    margin: 0, 
                    padding: 0,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }} // Force compact container
                />
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10, // Lower z-index to not interfere with PostCard
    backgroundColor: 'transparent', // Transparent to show PostCard background
    pointerEvents: 'box-none', // Allow touches to pass through except for story items
  },
  scrollContent: {
    paddingHorizontal: MINI_HORIZONTAL_PADDING,
    alignItems: 'center',
    flexDirection: 'row', // Ensure horizontal layout
    height: MINI_STORY_WIDTH + 8, // Minimal height to contain stories
    paddingVertical: 4, // Small vertical padding
  },
  storyItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: MINI_TOUCH_AREA, // Larger touch area for accessibility
    height: MINI_TOUCH_AREA, // Larger touch area for accessibility
    // Debug: Uncomment to visualize touch areas
    // backgroundColor: 'rgba(255, 0, 0, 0.1)',
  },
});

export default MiniStoryBar;
