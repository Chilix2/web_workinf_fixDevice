import { router } from 'expo-router';

/**
 * Safe navigation utility to prevent navigation errors
 * Addresses infinite re-render issues and navigation GO_BACK warnings
 */
export class SafeNavigation {
  /**
   * Safely navigate back if possible, otherwise go to home
   */
  static safeGoBack(fallbackRoute: string = '/(tabs)/home') {
    try {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace(fallbackRoute);
      }
    } catch (error) {
      console.warn('Navigation error, falling back to home:', error);
      router.replace(fallbackRoute);
    }
  }

  /**
   * Safely push to a route with error handling
   */
  static safePush(route: string) {
    try {
      router.push(route);
    } catch (error) {
      console.warn('Navigation push error:', error);
      router.replace(route);
    }
  }

  /**
   * Safely replace current route
   */
  static safeReplace(route: string) {
    try {
      router.replace(route);
    } catch (error) {
      console.warn('Navigation replace error:', error);
      // Last resort - try to navigate to home
      router.replace('/(tabs)/home');
    }
  }

  /**
   * Check if we can navigate back
   */
  static canGoBack(): boolean {
    try {
      return router.canGoBack();
    } catch (error) {
      console.warn('Error checking navigation state:', error);
      return false;
    }
  }

  /**
   * Safe story navigation - prevents infinite loops
   */
  static safeStoryNavigation(userId: string, storyIndex: number = 0) {
    try {
      const route = `/story-viewer?userId=${userId}&storyIndex=${storyIndex}`;
      router.push(route);
    } catch (error) {
      console.warn('Story navigation error:', error);
      router.replace('/(tabs)/home');
    }
  }
}

export default SafeNavigation;
