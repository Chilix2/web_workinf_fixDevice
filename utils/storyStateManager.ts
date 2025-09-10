// Simple story state manager to track viewed stories
class StoryStateManager {
  private viewedStories: Set<string> = new Set();

  markStoryAsViewed(userId: string): void {
    this.viewedStories.add(userId);
  }

  isStoryViewed(userId: string): boolean {
    return this.viewedStories.has(userId);
  }

  hasActiveStory(userId: string): boolean {
    return !this.isStoryViewed(userId);
  }

  clearViewedStories(): void {
    this.viewedStories.clear();
  }

  getViewedStories(): string[] {
    return Array.from(this.viewedStories);
  }
}

// Export singleton instance
export const storyStateManager = new StoryStateManager();

// Export utility functions
export const markStoryAsViewed = (userId: string) => storyStateManager.markStoryAsViewed(userId);
export const isStoryViewed = (userId: string) => storyStateManager.isStoryViewed(userId);
export const hasActiveStory = (userId: string) => storyStateManager.hasActiveStory(userId);
