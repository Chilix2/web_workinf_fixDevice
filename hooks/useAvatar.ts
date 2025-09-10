import { useMemo } from 'react';
import { users } from '../constants/mockData';
import { getAllStoryCreators } from '../constants/mockStoryData';

export interface AvatarUser {
  id: string;
  username: string;
  avatar: string;
  name?: string;
  displayName?: string;
  isDesigner?: boolean;
  isVerified?: boolean;
  isCurrentUser?: boolean;
  isCloseFriend?: boolean;
  hasActiveStory?: boolean;
  storyStatus?: 'none' | 'unseen' | 'partial' | 'seen';
}

/**
 * Unified avatar hook that provides consistent user data across the app
 * Combines data from mockData users and story creators
 */
export function useAvatar(userId?: string, username?: string): AvatarUser | null {
  return useMemo(() => {
    if (!userId && !username) return null;

    // First, try to find in regular users
    let user = users.find(u => 
      (userId && u.id === userId) || 
      (username && u.username === username)
    );

    // If not found in users, try story creators
    if (!user) {
      const storyCreators = getAllStoryCreators();
      const creator = storyCreators.find(c => 
        (userId && c.id === userId) || 
        (username && c.username === username)
      );

      if (creator) {
        // Convert story creator to user format
        user = {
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
          isCurrentUser: creator.username === 'current_user',
        };
      }
    }

    if (!user) return null;

    // Check if user has active stories
    const storyCreators = getAllStoryCreators();
    const storyCreator = storyCreators.find(c => c.id === user!.id || c.username === user!.username);
    const hasActiveStory = storyCreator?.stories && storyCreator.stories.length > 0;
    
    // Determine story status
    let storyStatus: 'none' | 'unseen' | 'partial' | 'seen' = 'none';
    if (hasActiveStory && storyCreator?.stories) {
      const unseenStories = storyCreator.stories.filter(story => !story.seen);
      const seenStories = storyCreator.stories.filter(story => story.seen);
      
      if (unseenStories.length === storyCreator.stories.length) {
        storyStatus = 'unseen';
      } else if (unseenStories.length > 0) {
        storyStatus = 'partial';
      } else if (seenStories.length > 0) {
        storyStatus = 'seen';
      }
    }

    return {
      id: user.id,
      username: user.username,
      avatar: user.avatar,
      name: user.name,
      displayName: user.name,
      isDesigner: user.isDesigner || false,
      isVerified: user.isDesigner || false, // Designers are verified
      isCurrentUser: user.username === 'current_user' || user.id === 'user1',
      isCloseFriend: false, // Could be extended based on relationship data
      hasActiveStory,
      storyStatus,
    };
  }, [userId, username]);
}

/**
 * Get multiple avatars at once
 */
export function useAvatars(identifiers: Array<{id?: string, username?: string}>): AvatarUser[] {
  return useMemo(() => {
    // We can't call hooks inside map, so we'll handle this differently
    const results: AvatarUser[] = [];
    
    identifiers.forEach(({ id, username }) => {
      if (!id && !username) return;

      // First, try to find in regular users
      let user = users.find(u => 
        (id && u.id === id) || 
        (username && u.username === username)
      );

      // If not found in users, try story creators
      if (!user) {
        const storyCreators = getAllStoryCreators();
        const creator = storyCreators.find(c => 
          (id && c.id === id) || 
          (username && c.username === username)
        );

        if (creator) {
          // Convert story creator to user format
          user = {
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
            isCurrentUser: creator.username === 'current_user',
          };
        }
      }

      if (user) {
        // Check if user has active stories
        const storyCreators = getAllStoryCreators();
        const storyCreator = storyCreators.find(c => c.id === user!.id || c.username === user!.username);
        const hasActiveStory = storyCreator?.stories && storyCreator.stories.length > 0;
        
        // Determine story status
        let storyStatus: 'none' | 'unseen' | 'partial' | 'seen' = 'none';
        if (hasActiveStory && storyCreator?.stories) {
          const unseenStories = storyCreator.stories.filter(story => !story.seen);
          const seenStories = storyCreator.stories.filter(story => story.seen);
          
          if (unseenStories.length === storyCreator.stories.length) {
            storyStatus = 'unseen';
          } else if (unseenStories.length > 0) {
            storyStatus = 'partial';
          } else if (seenStories.length > 0) {
            storyStatus = 'seen';
          }
        }

        results.push({
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          name: user.name,
          displayName: user.name,
          isDesigner: user.isDesigner || false,
          isVerified: user.isDesigner || false,
          isCurrentUser: user.username === 'current_user' || user.id === 'user1',
          isCloseFriend: false,
          hasActiveStory,
          storyStatus,
        });
      }
    });
    
    return results;
  }, [identifiers]);
}

/**
 * Get all story creators as avatar users
 */
export function useStoryAvatars(): AvatarUser[] {
  return useMemo(() => {
    const storyCreators = getAllStoryCreators();
    return storyCreators.map(creator => {
      // Determine story status
      let storyStatus: 'none' | 'unseen' | 'partial' | 'seen' = 'none';
      const hasActiveStory = creator.stories && creator.stories.length > 0;
      
      if (hasActiveStory) {
        const unseenStories = creator.stories.filter(story => !story.seen);
        const seenStories = creator.stories.filter(story => story.seen);
        
        if (unseenStories.length === creator.stories.length) {
          storyStatus = 'unseen';
        } else if (unseenStories.length > 0) {
          storyStatus = 'partial';
        } else if (seenStories.length > 0) {
          storyStatus = 'seen';
        }
      }

      return {
        id: creator.id,
        username: creator.username,
        avatar: creator.avatar,
        name: creator.displayName,
        displayName: creator.displayName,
        isDesigner: creator.isVerified,
        isVerified: creator.isVerified,
        isCurrentUser: creator.username === 'current_user',
        isCloseFriend: false,
        hasActiveStory,
        storyStatus,
      };
    });
  }, []);
}
