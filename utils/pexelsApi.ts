/**
 * Enhanced Pexels API Integration for Videos & Images
 * Get your free API key from: https://www.pexels.com/api/
 */

import { APP_CONFIG } from '../lib/config';

// Pexels API Key - configured via environment variables
const PEXELS_API_KEY = APP_CONFIG.api.pexelsApiKey || 'lqaGAHcvTs4cD6JFGezXOWr2ct97l8CjqgZjeL2bhrE72o72ckKwPfnT';
const PEXELS_VIDEOS_URL = 'https://api.pexels.com/videos';
const PEXELS_PHOTOS_URL = 'https://api.pexels.com/v1';

// Headers for API requests
const getHeaders = () => ({
  'Authorization': PEXELS_API_KEY,
  'Content-Type': 'application/json',
});

export interface PexelsVideo {
  id: number;
  width: number;
  height: number;
  duration: number;
  user: {
    id: number;
    name: string;
    url: string;
  };
  video_files: Array<{
    id: number;
    quality: string;
    file_type: string;
    width: number;
    height: number;
    link: string;
  }>;
  video_pictures: Array<{
    id: number;
    picture: string;
    nr: number;
  }>;
}

export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

export interface PexelsVideoResponse {
  page: number;
  per_page: number;
  total_results: number;
  url: string;
  videos: PexelsVideo[];
}

export interface PexelsPhotoResponse {
  page: number;
  per_page: number;
  total_results: number;
  photos: PexelsPhoto[];
}

/**
 * Enhanced content detection - determines if content should be video or image
 */
export interface ContentInfo {
  id: string;
  type: 'video' | 'image';
  pexelsId?: number;
  url: string;
  thumbnailUrl?: string;
  aspectRatio: number;
  quality: 'high' | 'medium' | 'low';
  source: 'pexels_video' | 'pexels_photo' | 'direct_url';
}

// Cache to prevent duplicate API calls
const contentCache = new Map<string, ContentInfo>();
const apiCallCache = new Map<number, Promise<any>>();

/**
 * Smart content detection - analyzes URL/ID to determine the best content type
 */
export const analyzeContent = async (identifier: string | number): Promise<ContentInfo> => {
  const cacheKey = `${identifier}`;
  
  // Return cached result if available
  if (contentCache.has(cacheKey)) {
    console.log(`🚀 Using cached content for ${identifier}`);
    return contentCache.get(cacheKey)!;
  }

  // If it's a number, assume it's a Pexels ID - try photo first as most IDs in mock data are photos
  if (typeof identifier === 'number' || /^\d+$/.test(identifier.toString())) {
    const pexelsId = typeof identifier === 'number' ? identifier : parseInt(identifier.toString());
    
    try {
      // Try to fetch as photo first (most common in our mock data)
      const photo = await getPexelsPhoto(pexelsId);
      const result = {
        id: `pexels_photo_${pexelsId}`,
        type: 'image' as const,
        pexelsId,
        url: photo.src.large,
        thumbnailUrl: photo.src.medium,
        aspectRatio: photo.width / photo.height,
        quality: 'high' as const,
        source: 'pexels_photo' as const
      };
      contentCache.set(cacheKey, result);
      return result;
    } catch (photoError) {
      // If photo fetch fails, try as video (this is expected for video IDs)
      try {
        const video = await getPexelsVideo(pexelsId);
        const result = {
          id: `pexels_video_${pexelsId}`,
          type: 'video' as const,
          pexelsId,
          url: getBestVideoUrl(video),
          thumbnailUrl: getVideoThumbnail(video),
          aspectRatio: video.width / video.height,
          quality: 'high' as const,
          source: 'pexels_video' as const
        };
        contentCache.set(cacheKey, result);
        return result;
      } catch (videoError) {
        // If both fail, return a fallback using the original URL pattern
        console.warn(`⚠️ Failed to fetch Pexels content ${pexelsId}, using fallback image`);
        const result = {
          id: `pexels_fallback_${pexelsId}`,
          type: 'image' as const,
          pexelsId,
          url: `https://images.pexels.com/photos/${pexelsId}/pexels-photo-${pexelsId}.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop`,
          thumbnailUrl: `https://images.pexels.com/photos/${pexelsId}/pexels-photo-${pexelsId}.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop`,
          aspectRatio: 400 / 600,
          quality: 'medium' as const,
          source: 'pexels_fallback' as const
        };
        contentCache.set(cacheKey, result);
        return result;
      }
    }
  }
  
  // If it's a URL, analyze the URL pattern
  if (typeof identifier === 'string') {
    // Pexels video URL pattern
    if (identifier.includes('pexels.com/video') || identifier.includes('videos.pexels.com')) {
      const videoIdMatch = identifier.match(/(\d+)/);
      if (videoIdMatch) {
        return analyzeContent(parseInt(videoIdMatch[1]));
      }
    }
    
    // Pexels photo URL pattern
    if (identifier.includes('pexels.com/photo') || identifier.includes('images.pexels.com')) {
      const photoIdMatch = identifier.match(/(\d+)/);
      if (photoIdMatch) {
        return analyzeContent(parseInt(photoIdMatch[1]));
      }
    }
    
    // Video file extensions
    if (/\.(mp4|mov|webm|m4v|avi|mkv)(\?|$)/i.test(identifier)) {
      return {
        id: `direct_video_${Date.now()}`,
        type: 'video',
        url: identifier,
        aspectRatio: 16/9, // Default assumption
        quality: 'medium',
        source: 'direct_url'
      };
    }
    
    // Image file extensions or general URLs
    return {
      id: `direct_image_${Date.now()}`,
      type: 'image',
      url: identifier,
      aspectRatio: 4/3, // Default assumption
      quality: 'medium',
      source: 'direct_url'
    };
  }
  
  // Fallback
  throw new Error(`Unable to analyze content: ${identifier}`);
};

/**
 * Get a specific video by ID from Pexels
 */
export const getPexelsVideo = async (videoId: number): Promise<PexelsVideo> => {
  // Deduplicate API calls for the same video ID
  if (apiCallCache.has(videoId)) {
    console.log(`🚀 Using cached API call for video ${videoId}`);
    return apiCallCache.get(videoId);
  }

  const apiCall = (async () => {
    try {
      const response = await fetch(`${PEXELS_VIDEOS_URL}/videos/${videoId}`, {
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Pexels Video API error: ${response.status} - ${response.statusText}`);
      }

      const data = await response.json();
      console.log(`✅ Fetched Pexels video ${videoId}:`, data.width + 'x' + data.height, `${data.duration}s`);
      return data;
    } catch (error) {
      console.error(`❌ Error fetching Pexels video ${videoId}:`, error);
      throw error;
    } finally {
      // Remove from cache after completion to allow fresh calls later
      setTimeout(() => apiCallCache.delete(videoId), 5000);
    }
  })();

  apiCallCache.set(videoId, apiCall);
  return apiCall;
};

/**
 * Get a specific photo by ID from Pexels
 */
export const getPexelsPhoto = async (photoId: number): Promise<PexelsPhoto> => {
  try {
    const response = await fetch(`${PEXELS_PHOTOS_URL}/photos/${photoId}`, {
      headers: getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Pexels Photo API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Fetched Pexels photo ${photoId}:`, data.width + 'x' + data.height);
    return data;
  } catch (error) {
    // Don't log error for expected photo-to-video fallback attempts
    if (error instanceof Error && !error.message.includes('404')) {
      console.error(`❌ Error fetching Pexels photo ${photoId}:`, error);
    }
    throw error;
  }
};

/**
 * Search for fashion videos on Pexels
 */
export const searchFashionVideos = async (
  query: string = 'fashion',
  perPage: number = 10,
  page: number = 1
): Promise<PexelsVideoResponse> => {
  try {
    const response = await fetch(
      `${PEXELS_VIDEOS_URL}/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`,
      {
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error(`Pexels Video Search API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Searched Pexels videos for "${query}": ${data.total_results} results`);
    return data;
  } catch (error) {
    console.error('❌ Error searching Pexels videos:', error);
    throw error;
  }
};

/**
 * Search for fashion photos on Pexels
 */
export const searchFashionPhotos = async (
  query: string = 'fashion',
  perPage: number = 10,
  page: number = 1
): Promise<PexelsPhotoResponse> => {
  try {
    const response = await fetch(
      `${PEXELS_PHOTOS_URL}/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`,
      {
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error(`Pexels Photo Search API error: ${response.status} - ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ Searched Pexels photos for "${query}": ${data.total_results} results`);
    return data;
  } catch (error) {
    console.error('❌ Error searching Pexels photos:', error);
    throw error;
  }
};

/**
 * Get the best quality video URL for mobile (vertical preferred)
 */
export const getBestVideoUrl = (video: PexelsVideo): string => {
  // Quality preference: Always highest resolution available, max Full HD for videos
  const qualityPreference = ['hd', 'sd', 'original'];
  
  console.log('📹 Available video files:', video.video_files.map(f => ({
    quality: f.quality,
    dimensions: `${f.width}x${f.height}`,
    aspectRatio: (f.width / f.height).toFixed(3),
    resolution: `${((f.width * f.height) / 1000000).toFixed(1)}MP`
  })));
  
  // Filter by resolution limits (max Full HD for videos)
  const MAX_VIDEO_WIDTH = 1920;
  const MAX_VIDEO_HEIGHT = 1080;
  
  const suitableVideos = video.video_files.filter(file => {
    if (file.height > file.width) {
      // Vertical videos: allow up to 2160p height
      return file.width <= MAX_VIDEO_HEIGHT && file.height <= MAX_VIDEO_WIDTH * 2;
    }
    // Horizontal videos: standard Full HD limits
    return file.width <= MAX_VIDEO_WIDTH && file.height <= MAX_VIDEO_HEIGHT;
  });
  
  if (suitableVideos.length > 0) {
    // Sort by resolution (highest first)
    const sortedByResolution = suitableVideos.sort((a, b) => {
      return (b.width * b.height) - (a.width * a.height);
    });
    
    // Find highest quality available
    for (const quality of qualityPreference) {
      const found = sortedByResolution.find(file => file.quality === quality);
      if (found) {
        console.log('✅ Selected video:', quality, `${found.width}x${found.height}`, `${((found.width * found.height) / 1000000).toFixed(1)}MP`);
        return found.link;
      }
    }
    
    // Fallback to highest resolution
    const highestRes = sortedByResolution[0];
    console.log('✅ Using highest resolution:', `${highestRes.width}x${highestRes.height}`);
    return highestRes.link;
  }
  
  // Final fallback
  console.log('⚠️ Using fallback video');
  return video.video_files[0]?.link || '';
};

/**
 * Get thumbnail/poster image for video
 */
export const getVideoThumbnail = (video: PexelsVideo): string => {
  return video.video_pictures[0]?.picture || '';
};

/**
 * Sample fashion video queries
 */
export const FASHION_QUERIES = [
  'fashion model',
  'runway fashion',
  'street style',
  'fashion week',
  'designer clothes',
  'fashion photography',
  'style blogger',
  'outfit of the day',
  'fashion shoot',
  'trendy clothes'
];

/**
 * Get random fashion videos for feed
 */
export const getRandomFashionVideos = async (count: number = 5): Promise<PexelsVideo[]> => {
  try {
    const randomQuery = FASHION_QUERIES[Math.floor(Math.random() * FASHION_QUERIES.length)];
    const response = await searchFashionVideos(randomQuery, count);
    return response.videos;
  } catch (error) {
    console.error('Error getting random fashion videos:', error);
    return [];
  }
};
