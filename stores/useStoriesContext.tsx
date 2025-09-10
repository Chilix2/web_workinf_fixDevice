// Web-compatible story store using React Context instead of Zustand
import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { StoryState, StoryCreator, StoryItem, StoryReaction, StoryReply } from '../types/story';
import { getAllStoryCreators } from '../constants/mockStoryData';

// Debug: Check if the function works
console.log('🔍 getAllStoryCreators function:', typeof getAllStoryCreators);

// Use the exact same story data across all platforms (iOS/Android/Web)
let webCompatibleStoryData: StoryCreator[] = [];
try {
  webCompatibleStoryData = getAllStoryCreators();
  console.log('✅ Successfully loaded story data:', webCompatibleStoryData.length, 'creators');
  console.log('📱 First creator:', webCompatibleStoryData[0]);
} catch (error) {
  console.error('❌ Error loading story data:', error);
  // Fallback to empty array
  webCompatibleStoryData = [];
}

// Create context
const StoryContext = createContext<StoryState | undefined>(undefined);

// Provider component
export const StoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [queue, setQueue] = useState({
    creators: webCompatibleStoryData,
    currentCreatorIndex: 0,
    currentStoryIndex: 0,
    lastFetchedAt: new Date().toISOString(),
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setCreators = useCallback((creators: StoryCreator[]) => {
    setQueue(prev => ({ ...prev, creators }));
  }, []);

  const markSeen = useCallback((creatorUsername: string, storyId: string) => {
    setQueue(prev => {
      const updatedCreators = prev.creators.map(creator =>
        creator.username === creatorUsername
          ? {
              ...creator,
              stories: creator.stories.map(story =>
                story.id === storyId ? { ...story, seen: true } : story
              ),
            }
          : creator
      );

      // Reorder creators: unseen stories first
      const reorderedCreators = updatedCreators.sort((a, b) => {
        const aUnseenCount = a.stories.filter(story => !story.seen).length;
        const bUnseenCount = b.stories.filter(story => !story.seen).length;
        
        if (aUnseenCount > 0 && bUnseenCount === 0) return -1;
        if (bUnseenCount > 0 && aUnseenCount === 0) return 1;
        
        const aLatestStory = new Date(a.stories[0]?.createdAt || 0).getTime();
        const bLatestStory = new Date(b.stories[0]?.createdAt || 0).getTime();
        
        return bLatestStory - aLatestStory;
      });

      return { ...prev, creators: reorderedCreators };
    });
  }, []);

  const muteCreator = useCallback((username: string, muted: boolean) => {
    setQueue(prev => ({
      ...prev,
      creators: prev.creators.map(creator =>
        creator.username === username ? { ...creator, muted } : creator
      ),
    }));
  }, []);

  const setCurrentPosition = useCallback((creatorIndex: number, storyIndex: number) => {
    setQueue(prev => ({
      ...prev,
      currentCreatorIndex: creatorIndex,
      currentStoryIndex: storyIndex,
    }));
  }, []);

  const fetchStoryQueue = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 100));
      console.log('Fetching story queue from backend...');
      console.log(`Loaded ${webCompatibleStoryData.length} story creators`);
      setQueue({
        creators: webCompatibleStoryData,
        currentCreatorIndex: 0,
        currentStoryIndex: 0,
        lastFetchedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch stories');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const sendReaction = useCallback(async (reaction: StoryReaction) => {
    console.log('Sending reaction:', reaction);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
  }, []);

  const sendReply = useCallback(async (reply: StoryReply) => {
    console.log('Sending reply:', reply);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 100));
  }, []);

  const getCurrentCreator = useCallback(() => {
    return queue.creators[queue.currentCreatorIndex];
  }, [queue]);

  const getCurrentStory = useCallback(() => {
    const creator = queue.creators[queue.currentCreatorIndex];
    return creator?.stories[queue.currentStoryIndex];
  }, [queue]);

  const hasUnseenStories = useCallback((username: string) => {
    const creator = queue.creators.find(c => c.username === username);
    return creator ? creator.stories.some(story => !story.seen) : false;
  }, [queue]);

  const getUnseenCount = useCallback((username: string) => {
    const creator = queue.creators.find(c => c.username === username);
    return creator ? creator.stories.filter(story => !story.seen).length : 0;
  }, [queue]);

  const value = useMemo(() => ({
    queue,
    isLoading,
    error,
    setCreators,
    markSeen,
    muteCreator,
    upsertQueue: () => {},
    setCurrentPosition,
    fetchStoryQueue,
    sendReaction,
    sendReply,
    getCurrentCreator,
    getCurrentStory,
    hasUnseenStories,
    getUnseenCount,
  }), [
    queue,
    isLoading,
    error,
    setCreators,
    markSeen,
    muteCreator,
    setCurrentPosition,
    fetchStoryQueue,
    sendReaction,
    sendReply,
    getCurrentCreator,
    getCurrentStory,
    hasUnseenStories,
    getUnseenCount,
  ]);

  return <StoryContext.Provider value={value}>{children}</StoryContext.Provider>;
};

// Hook to use the context
export const useStories = () => {
  const context = useContext(StoryContext);
  if (!context) {
    throw new Error('useStories must be used within a StoryProvider');
  }
  return context;
};

// Selector hooks for common use cases
export const useCurrentCreator = () => {
  const { getCurrentCreator } = useStories();
  return getCurrentCreator();
};

export const useCurrentStory = () => {
  const { getCurrentStory } = useStories();
  return getCurrentStory();
};

export const useStoryLoading = () => {
  const { isLoading } = useStories();
  return isLoading;
};

export const useStoryError = () => {
  const { error } = useStories();
  return error;
};
