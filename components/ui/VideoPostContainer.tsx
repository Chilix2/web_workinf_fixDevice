import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Volume2, VolumeX, Maximize2 } from 'lucide-react-native';
import { PlaybackSpeedBold } from './ActionIcons';
import { useRouter } from 'expo-router';
import PexelsVideoPost from './PexelsVideoPost';
import { responsiveSize } from '../../utils/screenUtils';

interface VideoPostContainerProps {
  videoId: number;
  isActive: boolean;
  containerStyle?: any;
  aspectRatio?: number; // 1 for square, 16/9 for landscape, 9/16 for portrait
  showControls?: boolean;
  onExpand?: () => void;
}

/**
 * Reusable Video Container Component
 * 
 * This component implements the video display method for all postcards:
 * - For 9:16 videos in square containers: Shows center 9x9 portion
 * - Includes play, mute/unmute, and expand controls
 * - Handles all aspect ratio conversions automatically
 */
export default function VideoPostContainer({
  videoId,
  isActive,
  containerStyle,
  aspectRatio = 1, // Default to square
  showControls = true,
  onExpand,
}: VideoPostContainerProps) {
  const router = useRouter();
  const [isMuted, setIsMuted] = useState(true);

  const handleMuteToggle = useCallback(() => {
    setIsMuted(prev => !prev);
    console.log('🔊 Mute toggled');
  }, []);

  const handleExpand = useCallback(() => {
    if (onExpand) {
      onExpand();
    } else {
      // Default expand behavior - navigate to fullscreen
      router.push(`/video-fullscreen/${videoId}`);
    }
    console.log('📺 Expanding video');
  }, [videoId, onExpand, router]);

  return (
    <View style={[styles.container, containerStyle]}>
      <PexelsVideoPost
        videoId={videoId}
        isActive={isActive}
        viewState="fullscreen"
        style={[
          styles.video,
          { aspectRatio },
        ]}
      />
      
      {showControls && (
        <>
          {/* Play Icon - Top Right */}
          <TouchableOpacity 
            style={styles.playIcon}
            onPress={() => console.log('Play video')}
            activeOpacity={0.8}
          >
            <PlaybackSpeedBold size={responsiveSize(16)} />
          </TouchableOpacity>
          
          {/* Mute/Unmute Icon - Top Left */}
          <TouchableOpacity 
            style={styles.muteIcon}
            onPress={handleMuteToggle}
            activeOpacity={0.8}
          >
            {isMuted ? (
              <VolumeX size={responsiveSize(16)} color="#fff" />
            ) : (
              <Volume2 size={responsiveSize(16)} color="#fff" />
            )}
          </TouchableOpacity>
          
          {/* Expand Icon - Below Play Icon */}
          <TouchableOpacity 
            style={styles.expandIcon}
            onPress={handleExpand}
            activeOpacity={0.8}
          >
            <Maximize2 size={responsiveSize(16)} color="#fff" />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  playIcon: {
    position: 'absolute',
    top: responsiveSize(16), // Top-right corner
    right: responsiveSize(16), // Top-right corner
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  muteIcon: {
    position: 'absolute',
    top: responsiveSize(16), // Top-left corner
    left: responsiveSize(16), // Top-left corner
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  expandIcon: {
    position: 'absolute',
    top: responsiveSize(48), // Below play icon (16 + 24 + 8 spacing)
    right: responsiveSize(16), // Same right alignment as play icon
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
});
