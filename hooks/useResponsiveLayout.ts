import { useState, useEffect, useMemo } from 'react';
import { Dimensions } from 'react-native';

const TABBAR_HEIGHT = 78;

/**
 * RESPONSIVE LAYOUT HOOK
 * 
 * Provides responsive layout calculations for consistent screen division across tabs:
 * - 1/3 (33.33%): Story bar container
 * - 2/3 (66.67%): Content area
 * - Home navigation bar: Fixed height
 * 
 * Usage:
 * const { storyBarHeight, contentHeight, postHeight, screenWidth } = useResponsiveLayout();
 */
export const useResponsiveLayout = () => {
  const [screenDimensions, setScreenDimensions] = useState(() => {
    const { width, height } = Dimensions.get('window');
    // Ensure we have valid dimensions, fallback to reasonable defaults
    return { 
      width: width || 375, 
      height: height || 812 
    };
  });

  useEffect(() => {
    const updateLayout = () => {
      const { width: newWidth, height: newHeight } = Dimensions.get('window');
      setScreenDimensions({ width: newWidth, height: newHeight });
    };

    const subscription = Dimensions.addEventListener('change', updateLayout);
    return () => subscription?.remove();
  }, []);

  const layout = useMemo(() => {
    const screenHeight = Math.max(screenDimensions.height - TABBAR_HEIGHT, 100); // Ensure minimum height
    const storyHeight = Math.floor(screenHeight / 3);
    const contentHeight = Math.floor(screenHeight * 2 / 3);
    
    return {
      storyBarHeight: Math.max(storyHeight, 100), // Ensure minimum height
      contentHeight: Math.max(contentHeight, 200), // Ensure minimum height
      postHeight: Math.max(contentHeight, 200),   // Ensure minimum height
      screenWidth: Math.max(screenDimensions.width, 320), // Ensure minimum width
      screenHeight: Math.max(screenDimensions.height, 568), // Ensure minimum height
      tabBarHeight: TABBAR_HEIGHT,
      // Responsive ratios for different screen sizes
      storyBarRatio: 1/3,
      contentRatio: 2/3,
    };
  }, [screenDimensions]);

  return layout;
};

export default useResponsiveLayout;
