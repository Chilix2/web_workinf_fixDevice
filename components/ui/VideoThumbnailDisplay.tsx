import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { Play } from 'lucide-react-native';
import { getPexelsVideo, getVideoThumbnail } from '../../utils/pexelsApi';
import { responsiveSize } from '../../utils/screenUtils';

interface VideoThumbnailDisplayProps {
  videoId: number;
  containerStyle?: any;
  showPlayIcon?: boolean;
  onPress?: () => void;
}

/**
 * VideoThumbnailDisplay Component
 * 
 * Displays a static thumbnail for video content instead of auto-playing videos.
 * Perfect for thumbnail grids, related items, and preview displays.
 * 
 * Features:
 * - Fetches video thumbnail from Pexels API
 * - Optional play icon overlay
 * - Optimized for performance (no video loading)
 * - Consistent styling with image thumbnails
 */
export default function VideoThumbnailDisplay({
  videoId,
  containerStyle,
  showPlayIcon = true,
  onPress,
}: VideoThumbnailDisplayProps) {
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    const fetchVideoThumbnail = async () => {
      try {
        setLoading(true);
        const video = await getPexelsVideo(videoId);
        const thumbnail = getVideoThumbnail(video);
        setThumbnailUrl(thumbnail);
        console.log(`✅ Fetched thumbnail for video ${videoId}:`, thumbnail);
      } catch (err) {
        console.error(`❌ Error fetching thumbnail for video ${videoId}:`, err);
        setError('Failed to load thumbnail');
      } finally {
        setLoading(false);
      }
    };

    fetchVideoThumbnail();
  }, [videoId]);

  if (loading) {
    return (
      <View style={[styles.container, containerStyle, styles.loadingContainer]}>
        {/* Loading placeholder */}
      </View>
    );
  }

  if (error || !thumbnailUrl) {
    return (
      <View style={[styles.container, containerStyle, styles.errorContainer]}>
        {/* Error placeholder */}
      </View>
    );
  }

  return (
    <TouchableOpacity 
      style={[styles.container, containerStyle]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Image 
        source={{ uri: thumbnailUrl }} 
        style={styles.thumbnail}
        resizeMode="cover"
      />
      
      {/* Play Icon Overlay */}
      {showPlayIcon && (
        <View style={styles.playIconContainer}>
          <View style={styles.playIconBackground}>
            <Play size={responsiveSize(16)} color="#fff" fill="#fff" />
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  playIconContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [
      { translateX: -responsiveSize(16) },
      { translateY: -responsiveSize(16) }
    ],
    zIndex: 10,
  },
  playIconBackground: {
    width: responsiveSize(32),
    height: responsiveSize(32),
    borderRadius: responsiveSize(16),
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

