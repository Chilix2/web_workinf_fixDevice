import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// TikTok Friends Tab - 390×844 Reference Device
export const REFERENCE_DEVICE = {
  width: 390,
  height: 844,
};

// Reference-based scaling with clamps (production social app approach)
const getClampedValue = (min: number, referenceValue: number, max: number): number => {
  const scaledValue = (referenceValue / REFERENCE_DEVICE.height) * screenHeight;
  return Math.round(Math.max(min, Math.min(max, scaledValue)));
};

// TikTok Initial View (S0) Layout Constants
export const TIKTOK_LAYOUT = {
  // Story Bar - 20% of reference height with clamps (169px on 844px)
  storyBar: {
    height: getClampedValue(140, 169, 200), // 169px on 390×844 (20% of 844)
    minHeight: 140,
    maxHeight: 200,
    referenceHeight: 169,
  },
  
  // PostCard visible area in S0 - 75-78% with clamps (TikTok accurate proportions)
  postCard: {
    visibleHeight: getClampedValue(
      screenHeight * 0.75, 
      screenHeight * 0.77, 
      screenHeight * 0.80
    ),
    minRatio: 0.75,
    maxRatio: 0.80,
    targetRatio: 0.77, // ~650px on 844px screen
  },
  
  // Tab Bar - ~11% of reference height with clamps
  tabBar: {
    height: getClampedValue(84, 93, 101), // ~93px on 390×844
    minHeight: 84,
    maxHeight: 101,
    referenceHeight: 93,
  },
  
  // Screen dimensions
  screen: {
    width: screenWidth,
    height: screenHeight,
    referenceWidth: REFERENCE_DEVICE.width,
    referenceHeight: REFERENCE_DEVICE.height,
  },
};

// Avatar sizing for exactly 3 visible avatars
export const STORY_AVATAR_CONFIG = {
  // Calculate avatar size to fit exactly 3 with padding
  getAvatarSize: () => {
    const horizontalPadding = 32; // 16px each side
    const gapBetweenAvatars = 24; // 12px each gap
    const totalGaps = 2; // Between 3 avatars
    const availableWidth = screenWidth - horizontalPadding - (totalGaps * gapBetweenAvatars);
    const avatarSize = Math.floor(availableWidth / 3);
    
    // Clamp to reasonable sizes
    return Math.max(60, Math.min(80, avatarSize));
  },
  
  // Spacing calculations
  horizontalPadding: 16,
  avatarGap: 12,
  targetCount: 3,
};

export default TIKTOK_LAYOUT;