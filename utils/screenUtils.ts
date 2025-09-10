import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// iPhone screen size categories
export const isSmallScreen = screenHeight < 700; // iPhone SE, Mini (667px)
export const isMediumScreen = screenHeight >= 700 && screenHeight < 850; // iPhone 12, 13, 14 (844px)
export const isLargeScreen = screenHeight >= 850; // iPhone Pro Max, Plus (926px)

// Responsive values
export const getResponsiveValue = (small: number, medium: number, large: number) => {
  if (isSmallScreen) return small;
  if (isMediumScreen) return medium;
  return large;
};

// Main responsive size function
export const responsiveSize = (baseSize: number): number => {
  const scale = getResponsiveValue(0.9, 1.0, 1.1);
  return Math.round(baseSize * scale);
};

// Common responsive measurements
export const responsiveSizes = {
  // Spacing
  xs: getResponsiveValue(4, 6, 8),
  sm: getResponsiveValue(8, 10, 12),
  md: getResponsiveValue(12, 16, 20),
  lg: getResponsiveValue(16, 20, 24),
  xl: getResponsiveValue(20, 24, 32),
  
  // Font sizes
  caption: getResponsiveValue(11, 12, 13),
  body: getResponsiveValue(14, 15, 16),
  title: getResponsiveValue(16, 18, 20),
  heading: getResponsiveValue(20, 24, 28),
  
  // Component sizes
  buttonHeight: getResponsiveValue(44, 48, 52),
  inputHeight: getResponsiveValue(44, 48, 52),
  tabBarHeight: getResponsiveValue(60, 65, 70),
  statusBar: getResponsiveValue(40, 44, 48),
  
  // Post card dimensions - TikTok style (half visible initially)
  postHeight: getResponsiveValue(screenHeight * 0.5, screenHeight * 0.55, screenHeight * 0.6),
  fullPostHeight: getResponsiveValue(screenHeight * 0.85, screenHeight * 0.9, screenHeight * 0.95),
  avatarSize: getResponsiveValue(40, 44, 48),
  actionButtonSize: getResponsiveValue(44, 48, 52),
};

export { screenWidth, screenHeight };

