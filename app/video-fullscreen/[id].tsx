import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Text,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { X, Volume2, VolumeX } from 'lucide-react-native';
import PexelsVideoPost from '../../components/ui/PexelsVideoPost';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';
import { getAllSearchFeedItems } from '../../constants/mockSearchData';
import { generateDesignerSpotlightFeed } from '../../utils/designerSpotlightGenerator';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function VideoFullscreenScreen() {
  const { id, postId } = useLocalSearchParams<{ id: string; postId?: string }>();
  const router = useRouter();
  const [isMuted, setIsMuted] = useState(false);
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Hide status bar for fullscreen experience
    StatusBar.setHidden(true);
    
    return () => {
      // Show status bar when leaving
      StatusBar.setHidden(false);
    };
  }, []);

  useEffect(() => {
    // Load item data to get the video ID
    const loadItemData = () => {
      try {
        console.log('🔍 Looking up video item with ID:', id);
        
        // Get all available items
        const searchItems = getAllSearchFeedItems();
        const spotlightItems = generateDesignerSpotlightFeed(50);
        const allItems = [...searchItems, ...spotlightItems];
        
        // Find the item by ID
        const foundItem = allItems.find(item => item.id === id);
        
        if (foundItem) {
          console.log('✅ Found video item:', foundItem.id, 'with videoId:', foundItem.pexelsVideoId);
          setItem(foundItem);
        } else {
          console.warn('⚠️ Video item not found with ID:', id);
          // Fallback: if ID looks like a number, treat it as a direct video ID
          if (!isNaN(parseInt(id))) {
            console.log('🔄 Treating ID as direct video ID:', id);
            setItem({ pexelsVideoId: parseInt(id) });
          }
        }
      } catch (error) {
        console.error('❌ Error loading video item:', error);
      } finally {
        setLoading(false);
      }
    };

    loadItemData();
  }, [id]);

  const handleClose = () => {
    router.back();
  };

  const handleMuteToggle = () => {
    setIsMuted(prev => !prev);
  };

  // Get video ID from item data or fallback to direct ID
  const videoId = item?.pexelsVideoId || parseInt(id) || 5585950; // Default to Trendy Alex video

  console.log('🎬 Fullscreen video ID:', videoId, 'for item:', id);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading video...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.videoContainer}>
        <PexelsVideoPost
          videoId={videoId}
          isActive={true}
          viewState="fullscreen"
          style={styles.video}
        />
        
        {/* Close Button - Top Right */}
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={handleClose}
          activeOpacity={0.8}
        >
          <X size={responsiveSize(28)} color="#fff" />
        </TouchableOpacity>
        
        {/* Mute/Unmute Button - Top Left */}
        <TouchableOpacity 
          style={styles.muteButton}
          onPress={handleMuteToggle}
          activeOpacity={0.8}
        >
          {isMuted ? (
            <VolumeX size={responsiveSize(24)} color="#fff" />
          ) : (
            <Volume2 size={responsiveSize(24)} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: responsiveSize(16),
    fontFamily: 'Inter-Medium',
  },
  videoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  video: {
    width: screenWidth,
    height: screenHeight,
  },
  closeButton: {
    position: 'absolute',
    top: responsiveSize(50),
    right: responsiveSize(20),
    width: responsiveSize(44),
    height: responsiveSize(44),
    borderRadius: responsiveSize(22),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  muteButton: {
    position: 'absolute',
    top: responsiveSize(50),
    left: responsiveSize(20),
    width: responsiveSize(44),
    height: responsiveSize(44),
    borderRadius: responsiveSize(22),
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
});


