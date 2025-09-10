// Use Zustand 4.3.9 which is web-compatible
import { create } from 'zustand';
import { StoryState, StoryCreator, StoryItem, StoryReaction, StoryReply } from '../types/story';

// Web-compatible story data - static data to avoid import.meta issues
const webCompatibleStoryData = [
  {
    id: 'u_fashionista_emma',
    username: 'fashionista_emma',
    displayName: 'Fashionista Emma',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
    muted: false,
    isVerified: false,
    isFollowing: true,
    stories: [
      {
        id: 'story_u_fashionista_emma_1',
        type: 'image',
        uri: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
      {
        id: 'story_u_fashionista_emma_2',
        type: 'image',
        uri: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'u_style_maven',
    username: 'style_maven',
    displayName: 'Style Maven',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
    muted: false,
    isVerified: false,
    isFollowing: true,
    stories: [
      {
        id: 'story_u_style_maven_1',
        type: 'image',
        uri: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
      {
        id: 'story_u_style_maven_2',
        type: 'image',
        uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'd_atelier_marco',
    username: 'atelier_marco',
    displayName: 'Atelier Marco',
    avatar: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg',
    muted: false,
    isVerified: false,
    isFollowing: false,
    stories: [
      {
        id: 'story_d_atelier_marco_1',
        type: 'image',
        uri: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
      {
        id: 'story_d_atelier_marco_2',
        type: 'image',
        uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'u_boho_luna',
    username: 'boho_luna',
    displayName: 'Boho Luna',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
    muted: false,
    isVerified: false,
    isFollowing: true,
    stories: [
      {
        id: 'story_u_boho_luna_1',
        type: 'image',
        uri: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
      {
        id: 'story_u_boho_luna_2',
        type: 'image',
        uri: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
    ],
  },
  {
    id: 'u_chic_sophia',
    username: 'chic_sophia',
    displayName: 'Chic Sophia',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
    muted: false,
    isVerified: false,
    isFollowing: false,
    stories: [
      {
        id: 'story_u_chic_sophia_1',
        type: 'image',
        uri: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
      {
        id: 'story_u_chic_sophia_2',
        type: 'image',
        uri: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
        durationMs: 5000,
        seen: false,
        createdAt: '2024-01-20T10:00:00.000Z',
      },
    ],
  },
];

// Create store with traditional approach
export const useStories = create<StoryState>((set, get) => ({
    queue: {
      creators: [], // Initialize empty, will be populated by fetchStoryQueue
      currentCreatorIndex: 0,
      currentStoryIndex: 0,
      lastFetchedAt: new Date().toISOString(),
    },
    isLoading: false,
    error: null,

    // Basic setters
    setCreators: (creators: StoryCreator[]) =>
      set((state) => ({
        queue: {
          ...state.queue,
          creators,
        },
      })),

    markSeen: (creatorUsername: string, storyId: string) =>
      set((state) => {
        const updatedCreators = state.queue.creators.map((creator) =>
          creator.username === creatorUsername
            ? {
                ...creator,
                stories: creator.stories.map((story) =>
                  story.id === storyId ? { ...story, seen: true } : story
                ),
              }
            : creator
        );

        // Reorder creators: unseen stories first (Instagram behavior)
        const reorderedCreators = updatedCreators.sort((a, b) => {
          const aUnseenCount = a.stories.filter(story => !story.seen).length;
          const bUnseenCount = b.stories.filter(story => !story.seen).length;
          
          // Unseen stories first
          if (aUnseenCount > 0 && bUnseenCount === 0) return -1;
          if (bUnseenCount > 0 && aUnseenCount === 0) return 1;
          
          // Among unseen or seen, sort by most recent story
          const aLatestStory = new Date(a.stories[0]?.createdAt || 0).getTime();
          const bLatestStory = new Date(b.stories[0]?.createdAt || 0).getTime();
          
          return bLatestStory - aLatestStory;
        });

        return {
          queue: {
            ...state.queue,
            creators: reorderedCreators,
          },
        };
      }),

    muteCreator: (username: string, muted: boolean) =>
      set((state) => ({
        queue: {
          ...state.queue,
          creators: state.queue.creators.map((creator) =>
            creator.username === username ? { ...creator, muted } : creator
          ),
        },
      })),

    upsertQueue: (creators: StoryCreator[]) =>
      set((state) => {
        const existingCreators = state.queue.creators;
        const updatedCreators = creators.map((newCreator) => {
          const existing = existingCreators.find((c) => c.username === newCreator.username);
          return existing ? { ...existing, ...newCreator } : newCreator;
        });
        
        return {
          queue: {
            ...state.queue,
            creators: updatedCreators,
            lastFetchedAt: new Date().toISOString(),
          },
        };
      }),

    setCurrentPosition: (creatorIndex: number, storyIndex: number) =>
      set((state) => ({
        queue: {
          ...state.queue,
          currentCreatorIndex: creatorIndex,
          currentStoryIndex: storyIndex,
        },
      })),

    // Async actions (placeholder implementations)
    fetchStoryQueue: async () => {
      set({ isLoading: true, error: null });
      try {
        // TODO: Replace with actual API call
        console.log('Fetching story queue from backend...');
        await new Promise((resolve) => setTimeout(resolve, 100)); // Reduced delay for better UX
        
        // Use web-compatible static data
        const creators = webCompatibleStoryData;
        
        // Log story data info
        console.log(`Loaded ${creators.length} story creators`);
        console.log('First creator stories:', creators[0]?.stories?.length || 0);
        console.log('Sample creator:', creators[0]);
        
        set((state) => ({
          queue: {
            ...state.queue,
            creators,
            lastFetchedAt: new Date().toISOString(),
          },
          isLoading: false,
        }));
      } catch (error) {
        console.error('Failed to fetch story queue:', error);
        set({ 
          isLoading: false, 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }
    },

    sendReaction: async (reaction: StoryReaction) => {
      try {
        console.log('Sending reaction:', reaction);
        // TODO: Replace with actual API call
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Failed to send reaction:', error);
        throw error;
      }
    },

    sendReply: async (reply: StoryReply) => {
      try {
        console.log('Sending reply:', reply);
        // TODO: Replace with actual API call
        await new Promise((resolve) => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Failed to send reply:', error);
        throw error;
      }
    },

    // Getters
    getCurrentCreator: () => {
      const state = get();
      const { creators, currentCreatorIndex } = state.queue;
      return creators[currentCreatorIndex] || null;
    },

    getCurrentStory: () => {
      const state = get();
      const { creators, currentCreatorIndex, currentStoryIndex } = state.queue;
      const currentCreator = creators[currentCreatorIndex];
      return currentCreator?.stories[currentStoryIndex] || null;
    },

    hasUnseenStories: (username: string) => {
      const state = get();
      const creator = state.queue.creators.find((c) => c.username === username);
      return creator ? creator.stories.some((story) => !story.seen) : false;
    },

    getUnseenCount: (username: string) => {
      const state = get();
      const creator = state.queue.creators.find((c) => c.username === username);
      return creator ? creator.stories.filter((story) => !story.seen).length : 0;
    },
  }));

// Selector hooks for common use cases
export const useCurrentCreator = () => useStories((state) => state.getCurrentCreator());
export const useCurrentStory = () => useStories((state) => state.getCurrentStory());
export const useStoryLoading = () => useStories((state) => state.isLoading);
export const useStoryError = () => useStories((state) => state.error);
