export interface VideoSource {
  id: string;
  url: string;
  type: 'pexels' | 'direct' | 'youtube' | 'vimeo';
  aspectRatio?: number;
  duration?: number;
  pexelsVideoId?: number;
}

/**
 * Parse video URL and determine video source type and properties
 */
export const parseVideoUrl = (url: string, pexelsVideoId?: number): VideoSource => {
  // Pexels video (format: "pexels:12345" or direct pexelsVideoId)
  if (url.startsWith('pexels:') || pexelsVideoId) {
    const videoId = pexelsVideoId || parseInt(url.replace('pexels:', ''));
    return {
      id: videoId.toString(),
      url: url,
      type: 'pexels',
      aspectRatio: 9/16, // Default Pexels aspect ratio (vertical)
      pexelsVideoId: videoId,
    };
  }
  
  // Direct video URL (mp4, mov, webm, m4v)
  if (url.match(/\.(mp4|mov|webm|m4v)(\?|$)/i)) {
    return {
      id: url,
      url: url,
      type: 'direct',
      aspectRatio: 16/9, // Default aspect ratio for direct videos
    };
  }
  
  // YouTube URL
  if (url.includes('youtube.com') || url.includes('youtu.be')) {
    const videoId = extractYouTubeId(url);
    return {
      id: videoId,
      url: url,
      type: 'youtube',
      aspectRatio: 16/9, // YouTube standard aspect ratio
    };
  }
  
  // Vimeo URL
  if (url.includes('vimeo.com')) {
    const videoId = extractVimeoId(url);
    return {
      id: videoId,
      url: url,
      type: 'vimeo',
      aspectRatio: 16/9, // Vimeo standard aspect ratio
    };
  }
  
  // Default fallback - treat as direct URL
  return {
    id: url,
    url: url,
    type: 'direct',
    aspectRatio: 16/9,
  };
};

/**
 * Extract YouTube video ID from various YouTube URL formats
 */
const extractYouTubeId = (url: string): string => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  
  return '';
};

/**
 * Extract Vimeo video ID from Vimeo URL
 */
const extractVimeoId = (url: string): string => {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : '';
};

/**
 * Determine if a URL or media type indicates a video
 */
export const isVideoUrl = (url: string, mediaType?: string, pexelsVideoId?: number): boolean => {
  // Check media type first
  if (mediaType === 'video') return true;
  
  // Check for pexelsVideoId
  if (pexelsVideoId) return true;
  
  // Check URL patterns
  return url.startsWith('pexels:') ||
         url.match(/\.(mp4|mov|webm|m4v)(\?|$)/i) !== null ||
         url.includes('youtube.com') ||
         url.includes('youtu.be') ||
         url.includes('vimeo.com') ||
         url.includes('video');
};

/**
 * Get optimal video rendering strategy based on video and container aspect ratios
 */
export const getVideoRenderingStrategy = (
  videoAspectRatio: number,
  containerAspectRatio: number = 1
) => {
  const isVerticalVideo = videoAspectRatio < 1; // 9:16, 3:4, etc.
  const isHorizontalVideo = videoAspectRatio > 1; // 16:9, 4:3, etc.
  const isSquareContainer = Math.abs(containerAspectRatio - 1) < 0.1; // Close to 1:1
  
  if (isSquareContainer) {
    if (isVerticalVideo) {
      // 9:16 video in square container - show center square portion
      return {
        resizeMode: 'cover',
        transform: {
          width: '100%',
          height: '185%', // Scale up to fill width and show center
          position: 'absolute' as const,
          top: '-42.5%', // Center vertically
          left: 0,
        },
        strategy: 'vertical-in-square',
      };
    } else if (isHorizontalVideo) {
      // 16:9 video in square container - show center square portion
      return {
        resizeMode: 'cover',
        transform: {
          width: '185%', // Scale up to fill height and show center
          height: '100%',
          position: 'absolute' as const,
          top: 0,
          left: '-42.5%', // Center horizontally
        },
        strategy: 'horizontal-in-square',
      };
    } else {
      // Square video in square container - perfect fit
      return {
        resizeMode: 'cover',
        transform: {
          width: '100%',
          height: '100%',
        },
        strategy: 'square-in-square',
      };
    }
  } else {
    // Non-square container (fullscreen, etc.)
    return {
      resizeMode: 'cover',
      transform: {
        width: '100%',
        height: '100%',
      },
      strategy: 'standard',
    };
  }
};

/**
 * Log video analysis for debugging
 */
export const logVideoAnalysis = (
  videoSource: VideoSource,
  containerAspectRatio: number,
  isActive: boolean
) => {
  const strategy = getVideoRenderingStrategy(
    videoSource.aspectRatio || 16/9,
    containerAspectRatio
  );
  
  console.log(`🎬 Video Analysis:`, {
    id: videoSource.id,
    type: videoSource.type,
    aspectRatio: videoSource.aspectRatio,
    containerAspectRatio,
    strategy: strategy.strategy,
    isActive,
  });
  
  return strategy;
};
