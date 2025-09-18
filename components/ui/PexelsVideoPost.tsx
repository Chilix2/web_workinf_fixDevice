import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Platform } from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Image } from 'expo-image';
import { getPexelsVideo, getBestVideoUrl, getVideoThumbnail, PexelsVideo } from '../../utils/pexelsApi';
import { analyzeVideoForRendering, ViewState } from '../../utils/videoUtils';
import { screenWidth, screenHeight, responsiveSizes } from '../../utils/screenUtils';
import { TIKTOK_LAYOUT } from '../../constants/tiktokLayout';

interface PexelsVideoPostProps {
  videoId: number;
  isActive: boolean;
  viewState: 'initial' | 'fullscreen';
  style?: any;
}

const PexelsVideoPost: React.FC<PexelsVideoPostProps> = ({
  videoId,
  isActive,
  viewState,
  style
}) => {
  const [video, setVideo] = useState<PexelsVideo | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [renderingAnalysis, setRenderingAnalysis] = useState<any>(null);

  // Web-specific CSS override to completely remove React Native Web interference
  useEffect(() => {
    if (Platform.OS === 'web') {
      const style = document.createElement('style');
      style.textContent = `
        /* Completely override React Native Web video classes */
        video.r-bottom-1p0dtai,
        video.r-left-1d2f490,
        video.r-position-u8s1d,
        video.r-right-zchlnj,
        video.r-top-ipm5af,
        video[class*="r-"],
        .pexels-video-override video {
          position: static !important;
          top: unset !important;
          left: unset !important;
          right: unset !important;
          bottom: unset !important;
          margin: 0 !important;
          padding: 0 !important;
          border: none !important;
          outline: none !important;
          width: 100% !important;
          height: 100% !important;
          object-fit: contain !important;
          border-radius: inherit !important;
          transform: none !important;
        }
        
        /* More specific override for Pexels videos */
        .pexels-video-container {
          position: relative !important;
          width: 100% !important;
          height: 100% !important;
          overflow: hidden !important;
        }
        
        /* Ensure video container doesn't interfere */
        [data-testid="video-container"] video,
        .video-container video {
          position: static !important;
          width: 100% !important;
          height: 100% !important;
          object-fit: contain !important;
        }
      `;
      document.head.appendChild(style);
      
      return () => {
        if (document.head.contains(style)) {
          document.head.removeChild(style);
        }
      };
    }
  }, []);

  useEffect(() => {
    const loadVideo = async () => {
      try {
        setLoading(true);
        setError('');
        
        console.log('🔄 LOADING video with PRE-ANALYSIS STRATEGY - ID:', videoId);
        console.log('🔄 FORCE RELOAD - Cache cleared for video:', videoId);
        console.log('🔄 Current viewState:', viewState);
        console.log('🔄 Component isActive:', isActive);
        
        const pexelsVideo = await getPexelsVideo(videoId);
        const bestUrl = getBestVideoUrl(pexelsVideo);
        const thumbnail = getVideoThumbnail(pexelsVideo);
        
        console.log('📹 FETCHED VIDEO DATA:');
        console.log('  - Video ID:', videoId);
        console.log('  - Video dimensions:', pexelsVideo.width, 'x', pexelsVideo.height);
        console.log('  - Video URL:', bestUrl);
        console.log('  - Thumbnail URL:', thumbnail);
        console.log('  - Video files available:', pexelsVideo.video_files?.length || 0);
        
        setVideo(pexelsVideo);
        setVideoUrl(bestUrl);
        setThumbnailUrl(thumbnail);
      } catch (err) {
        console.error('❌ Error loading Pexels video:', err);
        console.error('❌ Error details:', JSON.stringify(err, null, 2));
        const errorMessage = err instanceof Error ? err.message : 'Unknown error';
        setError('Failed to load video: ' + errorMessage);
        Alert.alert('Video Error', 'Could not load video from Pexels. Error: ' + errorMessage);
      } finally {
        setLoading(false);
      }
    };

    loadVideo();
  }, [videoId, viewState]); // Force reload when viewState changes too

  // Recalculate rendering analysis when viewState changes
  useEffect(() => {
    if (video) {
      // PRE-ANALYSIS: Analyze video dimensions vs container for optimal rendering
      const analysis = analyzeVideoForRendering(
        video.width,
        video.height,
        viewState as ViewState,
        screenWidth,
        screenHeight,
        responsiveSizes.tabBarHeight,
        TIKTOK_LAYOUT.postCard.visibleHeight
      );
      
      console.log('🎯 PRE-ANALYSIS for viewState:', viewState);
      console.log(`  📐 Video: ${video.width}x${video.height}`);
      console.log(`  📱 Container: ${analysis.container.width}x${analysis.container.height}`);
      console.log(`  🎯 Strategy: ${analysis.strategy.resizeMode.toUpperCase()} ${analysis.strategy.useBlurBackdrop ? '+ blur backdrop' : ''}`);
      console.log(`  📊 Reason: ${analysis.strategy.reason}`);
      
      setRenderingAnalysis(analysis);
    }
  }, [video, viewState]);

  if (loading) {
    return (
      <View style={style}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      </View>
    );
  }

  if (error || !videoUrl) {
    return (
      <View style={style}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Video unavailable</Text>
          <Text style={styles.errorSubtext}>Please check Pexels API configuration</Text>
        </View>
      </View>
    );
  }

  // Get rendering strategy from analysis
  const strategy = renderingAnalysis?.strategy || { 
    resizeMode: 'contain', 
    useBlurBackdrop: false, 
    reason: 'fallback' 
  };

  console.log('🎬 RENDERING PexelsVideoPost:', {
    videoId,
    viewState,
    hasVideo: !!video,
    hasVideoUrl: !!videoUrl,
    strategy: strategy.resizeMode,
    isActive
  });

  return (
    <View 
      style={style}
      // Add CSS class for web-specific overrides
      {...(Platform.OS === 'web' && { className: 'pexels-video-container pexels-video-override' })}
    >

      {/* Blurred backdrop for extreme aspect ratio mismatches */}
      {strategy.useBlurBackdrop && thumbnailUrl && (
        <Image
          source={{ uri: thumbnailUrl }}
          style={styles.blurBackdrop}
          contentFit="cover"
          blurRadius={30}
        />
      )}

      <Video
        source={{ uri: videoUrl }}
        style={[
          styles.video,
          // Use static positioning to avoid conflict with parent absolute positioning
          {
            width: '100%',
            height: '100%',
          }
        ]}
        // Add a ref to directly manipulate the video element on web
        ref={(ref) => {
          if (Platform.OS === 'web' && ref) {
            // Direct DOM manipulation to override React Native Web classes
            setTimeout(() => {
              try {
                const videoElement = (ref as any)?.getVideoElement?.() || (ref as any)?._nativeTag;
                if (videoElement && videoElement.style) {
                  videoElement.style.position = 'static';
                  videoElement.style.top = 'unset';
                  videoElement.style.left = 'unset';
                  videoElement.style.right = 'unset';
                  videoElement.style.bottom = 'unset';
                  videoElement.style.width = '100%';
                  videoElement.style.height = '100%';
                  videoElement.style.objectFit = 'contain';
                  videoElement.style.margin = '0';
                  videoElement.style.padding = '0';
                  videoElement.style.border = 'none';
                  videoElement.className = '';
                }
              } catch (e) {
                console.error('Could not manipulate video element directly:', e);
              }
            }, 100);
          }
        }}
        shouldPlay={isActive && viewState === 'fullscreen'}
        isLooping={true}
        isMuted={true}
        resizeMode={strategy.resizeMode === 'cover' ? ResizeMode.CONTAIN : ResizeMode.CONTAIN}
        useNativeControls={false}
        onError={(error) => {
          console.error('Video playback error:', error);
          setError('Playback failed');
        }}
        onLoad={(status) => {
          console.log('✅ VIDEO LOADED with PRE-ANALYSIS STRATEGY');
          console.log('🎥 Pexels video loaded successfully');
          console.log('📐 Video dimensions:', video?.width, 'x', video?.height);
          console.log('📐 Actual video dimensions from player:', (status as any).naturalSize);
          console.log('📱 Video aspect ratio:', video ? (video.width / video.height).toFixed(3) : 'unknown');
          console.log('🎯 APPLIED STRATEGY:', strategy.resizeMode.toUpperCase(), strategy.useBlurBackdrop ? '+ BLUR BACKDROP' : '');
          console.log('📊 Strategy reason:', strategy.reason);
          console.log('🔍 Current viewState:', viewState);
          console.log('🔍 ResizeMode applied:', strategy.resizeMode === 'cover' ? 'COVER' : 'CONTAIN');
          
          if (renderingAnalysis) {
            console.log('📊 CONTAINER DIMENSIONS:');
            console.log('  - Width:', renderingAnalysis.container.width);
            console.log('  - Height:', renderingAnalysis.container.height);
            console.log('  - Aspect Ratio:', renderingAnalysis.container.aspectRatio.toFixed(3));
            console.log('📊 COMPATIBILITY CHECK:');
            console.log('  - Optimal for 9:16:', renderingAnalysis.compatibility.isOptimalFor9_16 ? '✅' : '❌');
            console.log('  - Will crop content:', renderingAnalysis.compatibility.willCrop ? '⚠️ Yes' : '✅ No');
            console.log('  - Will letterbox:', renderingAnalysis.compatibility.willLetterbox ? '⚠️ Yes' : '✅ No');
          }
        }}
      />
      
      {/* Attribution overlay */}
      {video && (
        <View style={styles.attribution}>
          <Text style={styles.attributionText}>
            Video by {video.user.name} from Pexels
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  video: {
    width: '100%',
    height: '100%',
    zIndex: 2, // Above blur backdrop
    backgroundColor: 'transparent',
  },
  blurBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
    zIndex: 1, // Behind video
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  errorText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  attribution: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  attributionText: {
    color: 'white',
    fontSize: 10,
    opacity: 0.8,
  },
});

export default PexelsVideoPost;
