import AsyncStorage from '@react-native-async-storage/async-storage';

// Story status types matching Instagram behavior
export type StoryStatus = 'none' | 'unseen' | 'partial' | 'seen';

// Story view tracking interface
interface StoryViewData {
  userId: string;
  segmentId: string;
  viewedAt: number;
}

interface UserStoryStatus {
  userId: string;
  totalSegments: number;
  viewedSegments: string[];
  lastViewedAt: number;
  status: StoryStatus;
}

// Storage keys
const STORY_VIEWS_KEY = 'story_views';
const USER_STORY_STATUS_KEY = 'user_story_status';

// In-memory cache for performance
let storyViewsCache: StoryViewData[] = [];
let userStatusCache: Map<string, UserStoryStatus> = new Map();
let isInitialized = false;

// Status change listeners
type StatusChangeListener = (userId: string, newStatus: StoryStatus) => void;
const statusChangeListeners: StatusChangeListener[] = [];

/**
 * Initialize the story status manager
 */
export async function initializeStoryStatusManager(): Promise<void> {
  if (isInitialized) return;
  
  try {
    console.log('📊 StoryStatusManager: Initializing...');
    
    // Load story views from storage
    const storedViews = await AsyncStorage.getItem(STORY_VIEWS_KEY);
    if (storedViews) {
      storyViewsCache = JSON.parse(storedViews);
    }
    
    // Load user status from storage
    const storedStatus = await AsyncStorage.getItem(USER_STORY_STATUS_KEY);
    if (storedStatus) {
      const statusArray: UserStoryStatus[] = JSON.parse(storedStatus);
      userStatusCache = new Map(statusArray.map(status => [status.userId, status]));
    }
    
    isInitialized = true;
    console.log('📊 StoryStatusManager: Initialized with', storyViewsCache.length, 'views and', userStatusCache.size, 'user statuses');
  } catch (error) {
    console.error('📊 StoryStatusManager: Initialization failed:', error);
  }
}

/**
 * Mark a story segment as viewed
 */
export async function markStorySegmentViewed(userId: string, segmentId: string): Promise<void> {
  await initializeStoryStatusManager();
  
  try {
    const viewData: StoryViewData = {
      userId,
      segmentId,
      viewedAt: Date.now(),
    };
    
    // Add to cache (avoid duplicates)
    const existingIndex = storyViewsCache.findIndex(
      view => view.userId === userId && view.segmentId === segmentId
    );
    
    if (existingIndex >= 0) {
      storyViewsCache[existingIndex] = viewData;
    } else {
      storyViewsCache.push(viewData);
    }
    
    // Update user status
    await updateUserStoryStatus(userId);
    
    // Persist to storage
    await AsyncStorage.setItem(STORY_VIEWS_KEY, JSON.stringify(storyViewsCache));
    
    console.log('📊 StoryStatusManager: Marked segment viewed:', { userId, segmentId });
  } catch (error) {
    console.error('📊 StoryStatusManager: Failed to mark segment viewed:', error);
  }
}

/**
 * Mark entire user story as viewed (all segments)
 */
export async function markUserStoryViewed(userId: string, totalSegments: number = 1): Promise<void> {
  await initializeStoryStatusManager();
  
  try {
    // Create view records for all segments (assuming sequential IDs)
    for (let i = 0; i < totalSegments; i++) {
      const segmentId = `${userId}_segment_${i}`;
      await markStorySegmentViewed(userId, segmentId);
    }
    
    console.log('📊 StoryStatusManager: Marked all segments viewed for user:', userId);
  } catch (error) {
    console.error('📊 StoryStatusManager: Failed to mark user story viewed:', error);
  }
}

/**
 * Update user story status based on viewed segments
 */
async function updateUserStoryStatus(userId: string): Promise<void> {
  try {
    // Get all views for this user
    const userViews = storyViewsCache.filter(view => view.userId === userId);
    const viewedSegments = userViews.map(view => view.segmentId);
    
    // Get existing status or create new one
    let userStatus = userStatusCache.get(userId) || {
      userId,
      totalSegments: 1, // Default, should be updated with actual count
      viewedSegments: [],
      lastViewedAt: 0,
      status: 'none' as StoryStatus,
    };
    
    // Update viewed segments and timestamp
    userStatus.viewedSegments = [...new Set(viewedSegments)]; // Remove duplicates
    userStatus.lastViewedAt = Math.max(...userViews.map(view => view.viewedAt));
    
    // Calculate status based on viewed segments
    const viewedCount = userStatus.viewedSegments.length;
    const totalCount = userStatus.totalSegments;
    
    let newStatus: StoryStatus;
    if (viewedCount === 0) {
      newStatus = 'none';
    } else if (viewedCount >= totalCount) {
      newStatus = 'seen';
    } else {
      newStatus = viewedCount > 0 ? 'partial' : 'unseen';
    }
    
    const oldStatus = userStatus.status;
    userStatus.status = newStatus;
    
    // Update cache
    userStatusCache.set(userId, userStatus);
    
    // Persist user status
    const statusArray = Array.from(userStatusCache.values());
    await AsyncStorage.setItem(USER_STORY_STATUS_KEY, JSON.stringify(statusArray));
    
    // Notify listeners if status changed
    if (oldStatus !== newStatus) {
      console.log('📊 StoryStatusManager: Status changed for', userId, ':', oldStatus, '->', newStatus);
      notifyStatusChange(userId, newStatus);
    }
  } catch (error) {
    console.error('📊 StoryStatusManager: Failed to update user status:', error);
  }
}

/**
 * Get story status for a user
 */
export function getUserStoryStatus(userId: string): StoryStatus {
  const userStatus = userStatusCache.get(userId);
  return userStatus?.status || 'none';
}

/**
 * Check if user has any stories
 */
export function hasUserStories(userId: string): boolean {
  const userStatus = userStatusCache.get(userId);
  return userStatus ? userStatus.totalSegments > 0 : false;
}

/**
 * Update total segments count for a user (call when story data changes)
 */
export async function updateUserStoryCount(userId: string, totalSegments: number): Promise<void> {
  await initializeStoryStatusManager();
  
  try {
    let userStatus = userStatusCache.get(userId) || {
      userId,
      totalSegments: 0,
      viewedSegments: [],
      lastViewedAt: 0,
      status: 'none' as StoryStatus,
    };
    
    userStatus.totalSegments = totalSegments;
    
    // Recalculate status
    await updateUserStoryStatus(userId);
    
    console.log('📊 StoryStatusManager: Updated story count for', userId, ':', totalSegments);
  } catch (error) {
    console.error('📊 StoryStatusManager: Failed to update story count:', error);
  }
}

/**
 * Clear all story views (for testing/reset)
 */
export async function clearAllStoryViews(): Promise<void> {
  try {
    storyViewsCache = [];
    userStatusCache.clear();
    
    await AsyncStorage.removeItem(STORY_VIEWS_KEY);
    await AsyncStorage.removeItem(USER_STORY_STATUS_KEY);
    
    console.log('📊 StoryStatusManager: Cleared all story views');
  } catch (error) {
    console.error('📊 StoryStatusManager: Failed to clear story views:', error);
  }
}

/**
 * Add status change listener
 */
export function addStatusChangeListener(listener: StatusChangeListener): void {
  statusChangeListeners.push(listener);
}

/**
 * Remove status change listener
 */
export function removeStatusChangeListener(listener: StatusChangeListener): void {
  const index = statusChangeListeners.indexOf(listener);
  if (index >= 0) {
    statusChangeListeners.splice(index, 1);
  }
}

/**
 * Notify all listeners of status change
 */
function notifyStatusChange(userId: string, newStatus: StoryStatus): void {
  statusChangeListeners.forEach(listener => {
    try {
      listener(userId, newStatus);
    } catch (error) {
      console.error('📊 StoryStatusManager: Listener error:', error);
    }
  });
}

/**
 * Get all user story statuses (for debugging)
 */
export function getAllUserStatuses(): UserStoryStatus[] {
  return Array.from(userStatusCache.values());
}

/**
 * Export for backward compatibility with existing code
 */
export const markStoryAsViewed = markUserStoryViewed;
