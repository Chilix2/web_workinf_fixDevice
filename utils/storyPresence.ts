import { getAllStoryCreators } from '../constants/mockStoryData';

export interface StoryPresence {
  userId: string;
  username: string;
  hasActiveStory: boolean;
  storyStatus: 'none' | 'unseen' | 'partial' | 'seen';
  lastStoryTime?: string;
  storyCount: number;
}

/**
 * Get story presence for a specific user
 */
export function getUserStoryPresence(userId: string, username?: string): StoryPresence {
  const storyCreators = getAllStoryCreators();
  const creator = storyCreators.find(c => 
    c.id === userId || c.username === userId || 
    (username && c.username === username)
  );

  if (!creator || !creator.stories || creator.stories.length === 0) {
    return {
      userId,
      username: username || userId,
      hasActiveStory: false,
      storyStatus: 'none',
      storyCount: 0,
    };
  }

  // Determine story status based on seen/unseen stories
  const unseenStories = creator.stories.filter(story => !story.seen);
  const seenStories = creator.stories.filter(story => story.seen);
  
  let storyStatus: 'none' | 'unseen' | 'partial' | 'seen' = 'none';
  
  if (unseenStories.length === creator.stories.length) {
    storyStatus = 'unseen';
  } else if (unseenStories.length > 0) {
    storyStatus = 'partial';
  } else if (seenStories.length > 0) {
    storyStatus = 'seen';
  }

  // Get the most recent story time
  const sortedStories = [...creator.stories].sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    userId: creator.id,
    username: creator.username,
    hasActiveStory: true,
    storyStatus,
    lastStoryTime: sortedStories[0]?.createdAt,
    storyCount: creator.stories.length,
  };
}

/**
 * Get story presence for multiple users
 */
export function getMultipleStoryPresence(userIds: string[]): StoryPresence[] {
  return userIds.map(userId => getUserStoryPresence(userId));
}

/**
 * Get all users with active stories
 */
export function getAllActiveStoryPresence(): StoryPresence[] {
  const storyCreators = getAllStoryCreators();
  return storyCreators
    .filter(creator => creator.stories && creator.stories.length > 0)
    .map(creator => getUserStoryPresence(creator.id, creator.username));
}

/**
 * Check if a user has an active story ring
 */
export function hasActiveStoryRing(userId: string, username?: string): boolean {
  const presence = getUserStoryPresence(userId, username);
  return presence.hasActiveStory && presence.storyStatus !== 'none';
}

/**
 * Get ring color based on story status
 */
export function getStoryRingColors(storyStatus: 'none' | 'unseen' | 'partial' | 'seen', isCloseFriend: boolean = false): string[] {
  if (isCloseFriend && storyStatus !== 'none') {
    return ['#00D4AA', '#00B894']; // Green for close friends
  }
  
  switch (storyStatus) {
    case 'unseen':
    case 'partial':
      return ['#947CC4', '#AF7EE7', '#E6E6FA', '#C0C0C0']; // Lavender gradient: purple → lavender → white → silver
    case 'seen':
      return ['#C0C0C0', '#808080']; // Gray for seen stories
    case 'none':
    default:
      return ['transparent', 'transparent']; // No ring
  }
}

/**
 * Update story presence when a story is viewed
 */
export function markStoryAsViewed(userId: string, storyId: string): void {
  // In a real app, this would update the backend
  // For now, we'll just log it
  console.log(`Story ${storyId} viewed for user ${userId}`);
  
  // TODO: Update local state or send to backend
  // This could trigger a refresh of story presence data
}

/**
 * Toggle user's active story flag for testing
 */
export function toggleUserStoryFlag(userId: string): void {
  // In a real app, this would update the backend
  console.log(`Toggling story flag for user ${userId}`);
  
  // TODO: Update local state to add/remove stories for testing
}

