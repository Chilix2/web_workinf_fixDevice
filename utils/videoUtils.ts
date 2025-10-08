import * as ImageManipulator from 'expo-image-manipulator';

export interface VideoInfo {
  uri: string;
  type: 'image' | 'video';
  duration?: number;
  size?: number;
  width?: number;
  height?: number;
}

export interface VideoValidationResult {
  isValid: boolean;
  error?: string;
  warnings?: string[];
}

/**
 * Supported video formats for the platform
 */
export const SUPPORTED_VIDEO_FORMATS = [
  'mp4', 'mov', 'm4v', 'webm'
];

export const SUPPORTED_IMAGE_FORMATS = [
  'jpg', 'jpeg', 'png', 'heic', 'webp'
];

/**
 * Video constraints for social media platform
 */
export const VIDEO_CONSTRAINTS = {
  maxDuration: 60, // 60 seconds
  maxFileSize: 50 * 1024 * 1024, // 50MB
  minWidth: 480,
  minHeight: 640,
  maxWidth: 1920,
  maxHeight: 1080,
  preferredAspectRatio: 9 / 16, // Vertical for mobile
};

/**
 * Validates if a video meets platform requirements
 */
export const validateVideo = (videoInfo: VideoInfo): VideoValidationResult => {
  const warnings: string[] = [];
  
  // Check file extension
  const extension = videoInfo.uri.split('.').pop()?.toLowerCase();
  if (extension && !SUPPORTED_VIDEO_FORMATS.includes(extension)) {
    return {
      isValid: false,
      error: `Unsupported video format: ${extension}. Supported formats: ${SUPPORTED_VIDEO_FORMATS.join(', ')}`
    };
  }

  // Check duration
  if (videoInfo.duration && videoInfo.duration > VIDEO_CONSTRAINTS.maxDuration) {
    return {
      isValid: false,
      error: `Video is too long (${Math.round(videoInfo.duration)}s). Maximum duration is ${VIDEO_CONSTRAINTS.maxDuration}s`
    };
  }

  // Check file size
  if (videoInfo.size && videoInfo.size > VIDEO_CONSTRAINTS.maxFileSize) {
    return {
      isValid: false,
      error: `Video file is too large (${Math.round(videoInfo.size / 1024 / 1024)}MB). Maximum size is ${VIDEO_CONSTRAINTS.maxFileSize / 1024 / 1024}MB`
    };
  }

  // Check dimensions
  if (videoInfo.width && videoInfo.height) {
    if (videoInfo.width < VIDEO_CONSTRAINTS.minWidth || videoInfo.height < VIDEO_CONSTRAINTS.minHeight) {
      return {
        isValid: false,
        error: `Video resolution is too low (${videoInfo.width}x${videoInfo.height}). Minimum resolution is ${VIDEO_CONSTRAINTS.minWidth}x${VIDEO_CONSTRAINTS.minHeight}`
      };
    }

    if (videoInfo.width > VIDEO_CONSTRAINTS.maxWidth || videoInfo.height > VIDEO_CONSTRAINTS.maxHeight) {
      warnings.push(`High resolution video (${videoInfo.width}x${videoInfo.height}) may take longer to upload`);
    }

    // Check aspect ratio
    const aspectRatio = videoInfo.width / videoInfo.height;
    const preferredRatio = VIDEO_CONSTRAINTS.preferredAspectRatio;
    if (Math.abs(aspectRatio - preferredRatio) > 0.2) {
      warnings.push('Video aspect ratio is not optimized for mobile viewing. Consider using 9:16 ratio');
    }
  }

  return {
    isValid: true,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Validates if an image meets platform requirements
 */
export const validateImage = (imageInfo: VideoInfo): VideoValidationResult => {
  const warnings: string[] = [];
  
  // Check file extension
  const extension = imageInfo.uri.split('.').pop()?.toLowerCase();
  if (extension && !SUPPORTED_IMAGE_FORMATS.includes(extension)) {
    return {
      isValid: false,
      error: `Unsupported image format: ${extension}. Supported formats: ${SUPPORTED_IMAGE_FORMATS.join(', ')}`
    };
  }

  // Check file size (images can be larger than videos)
  const maxImageSize = 20 * 1024 * 1024; // 20MB for images
  if (imageInfo.size && imageInfo.size > maxImageSize) {
    return {
      isValid: false,
      error: `Image file is too large (${Math.round(imageInfo.size / 1024 / 1024)}MB). Maximum size is ${maxImageSize / 1024 / 1024}MB`
    };
  }

  return {
    isValid: true,
    warnings: warnings.length > 0 ? warnings : undefined
  };
};

/**
 * Compresses an image for optimal upload
 */
export const compressImage = async (uri: string, quality: number = 0.8): Promise<string> => {
  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [
        { resize: { width: 1080 } } // Resize to max width of 1080px
      ],
      {
        compress: quality,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );
    return result.uri;
  } catch (error) {
    console.error('Image compression failed:', error);
    return uri; // Return original if compression fails
  }
};

/**
 * Gets file extension from URI
 */
export const getFileExtension = (uri: string): string => {
  return uri.split('.').pop()?.toLowerCase() || '';
};

/**
 * Determines if a URI points to a video file
 */
export const isVideoFile = (uri: string): boolean => {
  const extension = getFileExtension(uri);
  return SUPPORTED_VIDEO_FORMATS.includes(extension);
};

/**
 * Determines if a URI points to an image file
 */
export const isImageFile = (uri: string): boolean => {
  const extension = getFileExtension(uri);
  return SUPPORTED_IMAGE_FORMATS.includes(extension);
};

/**
 * Formats file size for display
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Formats duration for display
 */
export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

/**
 * Creates a thumbnail from video (placeholder - would need native implementation)
 */
export const createVideoThumbnail = async (videoUri: string): Promise<string> => {
  // This would typically require a native module or server-side processing
  // For now, return the video URI as placeholder
  console.log('Creating thumbnail for:', videoUri);
  return videoUri;
};

/**
 * Video Rendering Strategy - How Top Social Apps Handle Different Aspect Ratios
 * 
 * TikTok/Instagram Reels/YouTube Shorts approach:
 * 1. Pre-analyze each video: dimensions, aspect ratio, orientation
 * 2. Compare against container aspect ratio for current view state
 * 3. Choose optimal rendering strategy:
 *    - Perfect match (±3%): COVER (fill) - no blur, no letterboxing
 *    - Moderate mismatch (±12%): COVER with safe-area cropping
 *    - Extreme mismatch: CONTAIN + blurred backdrop (no black bars)
 */

export type ViewState = 'initial' | 'fullscreen' | 'content-only';

export interface RenderingStrategy {
  resizeMode: 'cover' | 'contain';
  useBlurBackdrop: boolean;
  reason: string;
  aspectRatioDiff: number;
  videoAspectRatio: number;
  containerAspectRatio: number;
}

/**
 * Decides the optimal rendering strategy based on video and container dimensions
 * Same logic used by TikTok, Instagram Reels, and YouTube Shorts
 */
export const decideRenderingStrategy = ({
  videoWidth,
  videoHeight,
  containerWidth,
  containerHeight,
}: {
  videoWidth: number;
  videoHeight: number;
  containerWidth: number;
  containerHeight: number;
}): RenderingStrategy => {
  const videoAspectRatio = videoWidth / videoHeight;           // e.g. 1080/1920 = 0.5625 (9:16)
  const containerAspectRatio = containerWidth / containerHeight;
  const aspectRatioDiff = Math.abs(videoAspectRatio - containerAspectRatio);

  console.log('📐 Video Analysis:');
  console.log(`  Video: ${videoWidth}x${videoHeight} (${videoAspectRatio.toFixed(3)})`);
  console.log(`  Container: ${containerWidth}x${containerHeight} (${containerAspectRatio.toFixed(3)})`);
  console.log(`  Aspect Ratio Difference: ${aspectRatioDiff.toFixed(3)}`);

  // Special case: Square containers (1:1) with vertical videos (9:16) - use COVER
  // This ensures the video fills the square container by showing the center square portion
  if (Math.abs(containerAspectRatio - 1) < 0.1 && videoAspectRatio < 0.6) {
    console.log('✅ STRATEGY: Square container with vertical video - COVER (center crop)');
    return { 
      resizeMode: 'cover', 
      useBlurBackdrop: false, 
      reason: 'Square container with vertical video - center crop to fill',
      aspectRatioDiff,
      videoAspectRatio,
      containerAspectRatio
    };
  }

  // Special case: Square containers (1:1) with horizontal videos (16:9) - use COVER
  if (Math.abs(containerAspectRatio - 1) < 0.1 && videoAspectRatio > 1.4) {
    console.log('✅ STRATEGY: Square container with horizontal video - COVER (center crop)');
    return { 
      resizeMode: 'cover', 
      useBlurBackdrop: false, 
      reason: 'Square container with horizontal video - center crop to fill',
      aspectRatioDiff,
      videoAspectRatio,
      containerAspectRatio
    };
  }

  // Perfect/near-perfect match → COVER for social media feeds (no letterboxing)
  // This ensures the video fills the container edge-to-edge
  if (aspectRatioDiff <= 0.03) {
    console.log('✅ STRATEGY: Perfect Match - COVER (fill container)');
    return { 
      resizeMode: 'cover', 
      useBlurBackdrop: false, 
      reason: 'Perfect aspect ratio match - fill container completely',
      aspectRatioDiff,
      videoAspectRatio,
      containerAspectRatio
    };
  }

  // Moderate mismatch → COVER with center crop (like TikTok/Instagram)
  // Fill the container and crop edges to avoid letterboxing
  if (aspectRatioDiff <= 0.12) {
    console.log('✅ STRATEGY: Moderate Mismatch - COVER with center crop');
    return { 
      resizeMode: 'cover', 
      useBlurBackdrop: false, 
      reason: 'Moderate mismatch - fill container with center crop',
      aspectRatioDiff,
      videoAspectRatio,
      containerAspectRatio
    };
  }

  // Extreme mismatch → CONTAIN + blurred backdrop
  // Scale to fit with blurred background for extreme aspect ratio differences
  console.log('✅ STRATEGY: Extreme Mismatch - CONTAIN with blurred backdrop');
  return { 
    resizeMode: 'contain', 
    useBlurBackdrop: true, 
    reason: 'Extreme aspect ratio mismatch - scale to fit with blurred background',
    aspectRatioDiff,
    videoAspectRatio,
    containerAspectRatio
  };
};

/**
 * Get container dimensions based on view state
 * Matches the actual PostCard container sizes
 */
export const getContainerDimensions = (
  viewState: ViewState,
  screenWidth: number,
  screenHeight: number,
  tabBarHeight: number,
  postCardVisibleHeight: number
): { width: number; height: number } => {
  if (viewState === 'initial') {
    // S1 - Initial view with PostCard visible height
    return { 
      width: screenWidth, 
      height: postCardVisibleHeight 
    };
  }
  
  // S2 - Fullscreen view (above tab bar)
  return { 
    width: screenWidth, 
    height: screenHeight - tabBarHeight 
  };
};

/**
 * Analyze video for optimal rendering
 * Returns comprehensive analysis for debugging and optimization
 */
export const analyzeVideoForRendering = (
  videoWidth: number,
  videoHeight: number,
  viewState: ViewState,
  screenWidth: number,
  screenHeight: number,
  tabBarHeight: number,
  postCardVisibleHeight: number
) => {
  const containerDimensions = getContainerDimensions(
    viewState, 
    screenWidth, 
    screenHeight, 
    tabBarHeight, 
    postCardVisibleHeight
  );
  
  const strategy = decideRenderingStrategy({
    videoWidth,
    videoHeight,
    containerWidth: containerDimensions.width,
    containerHeight: containerDimensions.height,
  });

  const analysis = {
    video: {
      width: videoWidth,
      height: videoHeight,
      aspectRatio: videoWidth / videoHeight,
      orientation: videoHeight > videoWidth ? 'portrait' : videoWidth > videoHeight ? 'landscape' : 'square',
      megapixels: ((videoWidth * videoHeight) / 1000000).toFixed(1),
    },
    container: {
      width: containerDimensions.width,
      height: containerDimensions.height,
      aspectRatio: containerDimensions.width / containerDimensions.height,
      viewState,
    },
    strategy,
    compatibility: {
      isOptimalFor9_16: Math.abs(strategy.videoAspectRatio - (9/16)) < 0.03,
      isOptimalFor16_9: Math.abs(strategy.videoAspectRatio - (16/9)) < 0.03,
      willCrop: strategy.resizeMode === 'cover' && strategy.aspectRatioDiff > 0.01,
      willLetterbox: strategy.resizeMode === 'contain',
    }
  };

  console.log('🎯 RENDERING ANALYSIS:', analysis);
  return analysis;
};
