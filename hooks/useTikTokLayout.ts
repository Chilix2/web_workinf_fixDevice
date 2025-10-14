import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Industry-standard responsive layout hook following TikTok/Instagram patterns
 * 
 * This replaces all static Dimensions.get('window') usage across the app
 * with dynamic values that update automatically on screen size changes,
 * orientation changes, and different devices.
 * 
 * Used by major social apps for responsive design.
 */
export const useTikTokLayout = () => {
  const { width, height } = useWindowDimensions();
  
  return useMemo(() => {
    // Basic screen dimensions (always current)
    const screenWidth = width;
    const screenHeight = height;
    const aspectRatio = width / height;
    
    // Device type detection (industry standard breakpoints)
    const isTablet = width > 768;
    const isSmallPhone = width < 375;
    const isLargePhone = width > 414;
    
    // TikTok-style layout calculations (industry standard ratios)
    const tabBarHeight = isTablet ? 100 : 84; // Adaptive tab bar
    const statusBarHeight = 44; // Standard iOS/Android status bar
    const safeAreaTop = isTablet ? 24 : 44;
    
    // PostCard dimensions (TikTok standard: 77% visible in initial view)
    const postCardVisibleHeight = Math.floor(height * 0.77); // 77% visible area
    const fullScreenHeight = height - tabBarHeight;
    const contentHeight = height - tabBarHeight - safeAreaTop;
    
    // Story bar dimensions (responsive to screen size)
    const storyBarHeight = isTablet ? 200 : Math.max(140, Math.min(200, height * 0.2));
    
    // Responsive spacing and sizing
    const basePadding = isTablet ? 24 : 16;
    const baseMargin = isTablet ? 20 : 12;
    const borderRadius = isTablet ? 16 : 12;
    
    // Avatar sizing (responsive)
    const avatarSize = isTablet ? 80 : isSmallPhone ? 60 : 70;
    const storyAvatarSize = isTablet ? 100 : 80;
    
    // Typography scaling (responsive)
    const baseFontSize = isTablet ? 18 : 16;
    const headlineFontSize = isTablet ? 32 : 24;
    const captionFontSize = isTablet ? 16 : 14;
    
    // Video and media dimensions
    const videoAspectRatio = 9 / 16; // Standard social media aspect ratio
    const optimalVideoWidth = Math.min(screenWidth, screenHeight * videoAspectRatio);
    const optimalVideoHeight = optimalVideoWidth / videoAspectRatio;
    
    return {
      // Core dimensions
      screenWidth,
      screenHeight,
      aspectRatio,
      
      // Device info
      isTablet,
      isSmallPhone,
      isLargePhone,
      
      // Layout dimensions
      tabBarHeight,
      statusBarHeight,
      safeAreaTop,
      postCardVisibleHeight,
      fullScreenHeight,
      contentHeight,
      storyBarHeight,
      
      // Spacing
      basePadding,
      baseMargin,
      borderRadius,
      
      // Component sizing
      avatarSize,
      storyAvatarSize,
      
      // Typography
      baseFontSize,
      headlineFontSize,
      captionFontSize,
      
      // Video/Media
      videoAspectRatio,
      optimalVideoWidth,
      optimalVideoHeight,
      
      // Utility functions
      getResponsiveValue: (small: number, medium: number, large: number) => {
        if (isTablet) return large;
        if (isSmallPhone) return small;
        return medium;
      },
      
      // Percentage-based calculations
      percentage: (percent: number) => Math.floor(height * (percent / 100)),
      widthPercentage: (percent: number) => Math.floor(width * (percent / 100)),
    };
  }, [width, height]);
};

/**
 * Backward compatibility hook - use useTikTokLayout() for new code
 * @deprecated Use useTikTokLayout() instead
 */
export const useResponsiveLayout = useTikTokLayout;

/**
 * Get responsive dimensions without React hook (for utility functions)
 * Note: This won't auto-update - use the hook version in components
 */
export const getStaticResponsiveDimensions = () => {
  const { width, height } = require('react-native').Dimensions.get('window');
  
  return {
    screenWidth: width,
    screenHeight: height,
    postCardVisibleHeight: Math.floor(height * 0.77),
    fullScreenHeight: height - 84,
    aspectRatio: width / height,
  };
};

export default useTikTokLayout;
