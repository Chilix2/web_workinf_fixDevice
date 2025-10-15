export interface StoryItem {
  id: string;
  type: 'image' | 'video';
  uri: string;
  durationMs: number;
  seen: boolean;
  linkUrl?: string;
  createdAt: string;
  // Additional metadata
  thumbnailUri?: string;
  width?: number;
  height?: number;
  isDesigner?: boolean; // Flag to distinguish designer stories
}

export interface StoryCreator {
  username: string;
  avatar: string;
  muted: boolean;
  stories: StoryItem[];
  // Additional metadata
  id?: string;
  displayName?: string;
  isVerified?: boolean;
  isFollowing?: boolean;
}

export interface StoryQueue {
  creators: StoryCreator[];
  currentCreatorIndex: number;
  currentStoryIndex: number;
  lastFetchedAt?: string;
}

export interface StoryReaction {
  emoji: string;
  storyId: string;
  creatorUsername: string;
  timestamp: string;
}

export interface EmojiReaction {
  id: string;
  emoji: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  createdAt: number;
}

export interface StoryReply {
  text: string;
  storyId: string;
  creatorUsername: string;
  timestamp: string;
}

// Store state interface
export interface StoryState {
  queue: StoryQueue;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setCreators: (creators: StoryCreator[]) => void;
  markSeen: (creatorUsername: string, storyId: string) => void;
  muteCreator: (username: string, muted: boolean) => void;
  upsertQueue: (creators: StoryCreator[]) => void;
  setCurrentPosition: (creatorIndex: number, storyIndex: number) => void;
  
  // Async actions
  fetchStoryQueue: () => Promise<void>;
  sendReaction: (reaction: StoryReaction) => Promise<void>;
  sendReply: (reply: StoryReply) => Promise<void>;
  
  // Getters
  getCurrentCreator: () => StoryCreator | null;
  getCurrentStory: () => StoryItem | null;
  hasUnseenStories: (username: string) => boolean;
  getUnseenCount: (username: string) => number;
}