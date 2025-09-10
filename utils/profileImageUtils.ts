import { User } from '../constants/mockData';

export interface ProfileImageStyle {
  borderRadius: number;
  width: number;
  height: number;
}

export const getProfileImageStyle = (user: User | null, size: number = 40): ProfileImageStyle => {
  if (!user) {
    // Default to round for unknown users
    return {
      borderRadius: size / 2,
      width: size,
      height: size,
    };
  }

  if (user.isDesigner) {
    // Designers have square profile images
    return {
      borderRadius: 8, // 8px rounded corners for designers
      width: size,
      height: size,
    };
  } else {
    // Non-designers (users) have round profile images
    return {
      borderRadius: size / 2,
      width: size,
      height: size,
    };
  }
};

export const getProfileImageContainerStyle = (user: User | null, size: number = 40) => {
  const imageStyle = getProfileImageStyle(user, size);
  
  return {
    width: imageStyle.width,
    height: imageStyle.height,
    borderRadius: imageStyle.borderRadius,
    overflow: 'hidden' as const,
  };
};

export const getStoryRingStyle = (user: User | null, size: number = 40, hasUnseenStories: boolean = false) => {
  const baseStyle = getProfileImageStyle(user, size);
  
  // Instagram-like proportions: 2px gradient ring + 2px white padding
  return {
    width: baseStyle.width + 8, // Add 4px on each side (2px gradient + 2px padding)
    height: baseStyle.height + 8,
    borderRadius: baseStyle.borderRadius + 4,
    borderWidth: 0, // We use LinearGradient instead of border
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  };
};



