// Avatar size constants
export enum AvatarSize {
  MINI = 32,
  SMALL = 40,
  MEDIUM = 60,
  LARGE = 80,
  EXTRA_LARGE = 100,
}

// Avatar dimension calculations with proper mathematical sizing
export interface AvatarDimensions {
  D: number;           // Avatar diameter (image size)
  R: number;           // Ring thickness (6% of D)
  G: number;           // Gap thickness (2% of D)
  O: number;           // Outer container size
  outerRadius: number; // Outer radius (O/2)
  ringInnerRadius: number; // Ring inner radius
  gapInnerRadius: number;  // Gap inner radius
  imageRadius: number;     // Image radius (D/2)
  imageBorderRadius: number; // Border radius for image (round or square)
}

export function getAvatarDimensions(
  size: number,
  isDesigner: boolean = false,
  isCurrentUser: boolean = false,
  hasStoryRing: boolean = false
): AvatarDimensions {
  // Mathematical sizing based on D (avatar diameter)
  const D = size;
  const R = D * 0.06; // Ring thickness (6% of diameter)
  const G = D * 0.02; // Gap thickness (2% of diameter)
  const O = hasStoryRing ? D + 2 * (R + G) : D; // Outer size depends on ring
  
  // Calculate radii
  const outerRadius = O / 2;
  const ringInnerRadius = outerRadius - R;
  const gapInnerRadius = ringInnerRadius - G;
  const imageRadius = D / 2;
  
  // Determine border radius (round for users/current user, square for designers)
  const isRound = !isDesigner || isCurrentUser;
  const imageBorderRadius = isRound ? imageRadius : 8;
  
  return {
    D,
    R,
    G,
    O,
    outerRadius,
    ringInnerRadius,
    gapInnerRadius,
    imageRadius,
    imageBorderRadius,
  };
}

// Get story ring colors based on status
export function getStoryRingColors(
  storyStatus: 'none' | 'unseen' | 'partial' | 'seen',
  isCloseFriend: boolean = false
): string[] {
  if (isCloseFriend && storyStatus !== 'none') {
    return ['#00D4AA', '#00B894']; // Green gradient for close friends
  }
  
  switch (storyStatus) {
    case 'unseen':
    case 'partial':
      return ['#947CC4', '#AF7EE7', '#E6E6FA', '#C0C0C0']; // Lavender gradient: purple → lavender → white → silver
    case 'seen':
      return ['#C0C0C0', '#808080']; // Gray gradient
    case 'none':
    default:
      return ['transparent', 'transparent'];
  }
}