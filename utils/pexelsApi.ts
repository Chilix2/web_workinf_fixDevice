/**
 * Pexels API Integration for Videos
 * Get your free API key from: https://www.pexels.com/api/
 */

// Pexels API Key - now configured!
const PEXELS_API_KEY = 'iDs1kZdMkbkaEwvtejEcDRLshP6c7YvgIS8bJ6K5t5t8ll050A4vTvZW';
const PEXELS_BASE_URL = 'https://api.pexels.com/videos';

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

export interface PexelsVideoResponse {
  page: number;
  per_page: number;
  total_results: number;
  url: string;
  videos: PexelsVideo[];
}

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
      `${PEXELS_BASE_URL}/search?query=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`,
      {
        headers: {
          'Authorization': PEXELS_API_KEY,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Pexels videos:', error);
    throw error;
  }
};

/**
 * Get a specific video by ID
 */
export const getPexelsVideo = async (videoId: number): Promise<PexelsVideo> => {
  try {
    const response = await fetch(`${PEXELS_BASE_URL}/videos/${videoId}`, {
      headers: {
        'Authorization': PEXELS_API_KEY,
      },
    });

    if (!response.ok) {
      throw new Error(`Pexels API error: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching Pexels video:', error);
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
