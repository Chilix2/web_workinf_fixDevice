import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  StatusBar,
  TextInput,
  Alert,
  Animated,
  PanResponder,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Image
} from 'react-native';
import { X, Send, FileImage, Play, Pause, Volume2, VolumeX, Heart, MessageCircle } from 'lucide-react-native';
import { SaveIcon, UpvoteIcon } from './ActionIcons';
import { LinearGradient } from 'expo-linear-gradient';
// import CrossPlatformImage from 'react-native-fast-image';
import CrossPlatformImage from './CrossPlatformImage';
import Video, { ResizeMode } from 'react-native-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { activeTheme } from '../../constants/themes';
import { markStorySegmentViewed, markUserStoryViewed, initializeStoryStatusManager } from '../../utils/storyStatusManager';
import { EmojiReaction } from '../../types/story';
import EmojiAnimations from './EmojiAnimations';
import ShareActionSheet from './ShareActionSheet';
import StoryCommentBottomSheet from './StoryCommentBottomSheet';
import GifPicker from './GifPicker';
import { getProfileImageStyle } from '../../utils/profileImageUtils';
import { useUser } from '../../hooks/useUser';

const { width, height } = Dimensions.get('window');
const STORY_DURATION_IMAGE = 5000; // 5 seconds for images
const STORY_DURATION_VIDEO = 15000; // 15 seconds for videos
const PROGRESS_HEIGHT = 3;

interface StorySegment {
  id: string;
  mediaUri: string;
  mediaType: 'image' | 'video';
  duration?: number;
  textOverlay?: string;
}

interface StoryUser {
  id: string;
  username: string;
  avatar: string;
  segments: StorySegment[];
}

interface StoryViewerAndroidProps {
  users: StoryUser[];
  initialUserIndex: number;
  initialSegmentIndex: number;
  onClose: () => void;
  onUserPress?: (userId: string) => void;
}

// Enhanced emoji reactions for Instagram-style experience - expanded categories
const EMOJI_REACTIONS = [
  // Hearts & expressions
  '❤️', '💕', '😍', '🥰', '😘', '🤩', '😊', '😁',
  // Fire & energy  
  '🔥', '💯', '⚡', '✨', '💫', '🌟', '⭐', '💥',
  // Hands & gestures
  '👏', '🙌', '👍', '👌', '🤝', '💪', '🤟', '✌️',
  // Fashion themed
  '👗', '👠', '💄', '💅', '👑', '💎', '🎀', '👜'
];

// Mock comments for the story
const MOCK_COMMENTS = [
  { id: '1', username: 'fashionista', text: 'Love this look! 🔥', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face' },
  { id: '2', username: 'style_queen', text: 'Where did you get this? 😍', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face' },
  { id: '3', username: 'trend_setter', text: 'Absolutely stunning! ✨', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face' },
];

export default function StoryViewerAndroid({
  users,
  initialUserIndex = 0,
  initialSegmentIndex = 0,
  onClose,
  onUserPress,
}: StoryViewerAndroidProps) {
  const { profile } = useUser();
  
  console.log('🎬 StoryViewerAndroid: Component initialized with:', {
    userCount: users.length,
    initialUserIndex,
    initialSegmentIndex,
    firstUser: users[0]?.username,
    firstUserSegments: users[0]?.segments.length,
  });

  const insets = useSafeAreaInsets();
  const videoRef = useRef<Video>(null);
  const storyTimer = useRef<NodeJS.Timeout | null>(null);
  
  const [currentUserIndex, setCurrentUserIndex] = useState(initialUserIndex);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(initialSegmentIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [reactionBursts, setReactionBursts] = useState<EmojiReaction[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [isReactionCooldown, setIsReactionCooldown] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showShareModal, setShowShareModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [storyLikes, setStoryLikes] = useState(0);
  const [showCommentTab, setShowCommentTab] = useState(false);
  const [inputHeight, setInputHeight] = useState(40);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  // Android-compatible animations using React Native's Animated API
  const progressAnimation = useRef(new Animated.Value(0)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const commentSectionTranslateY = useRef(new Animated.Value(height)).current;

  // Gesture handler states
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomTranslateX, setZoomTranslateX] = useState(0);
  const [zoomTranslateY, setZoomTranslateY] = useState(0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [heartPosition, setHeartPosition] = useState({ x: 0, y: 0 });
  
  // Animated values for gestures
  const zoomScaleAnim = useRef(new Animated.Value(1)).current;
  const zoomTranslateXAnim = useRef(new Animated.Value(0)).current;
  const zoomTranslateYAnim = useRef(new Animated.Value(0)).current;
  const heartScaleAnim = useRef(new Animated.Value(0)).current;
  const heartOpacityAnim = useRef(new Animated.Value(1)).current;
  const swipeDownTranslateY = useRef(new Animated.Value(0)).current;

  const currentUser = users[currentUserIndex];
  const currentSegment = currentUser?.segments[currentSegmentIndex];
  const totalSegments = currentUser?.segments.length || 0;

  console.log('🎬 StoryViewerAndroid: Current state:', {
    currentUserIndex,
    currentSegmentIndex,
    currentUser: currentUser?.username,
    currentSegment: currentSegment?.id,
    totalSegments,
  });

  // Initialize story status manager
  useEffect(() => {
    initializeStoryStatusManager();
  }, []);

  // Auto-play logic
  useEffect(() => {
    if (!isPaused && currentSegment) {
      startProgress();
      
      // Mark current segment as viewed when it starts playing
      if (currentUser && currentSegment) {
        markStorySegmentViewed(currentUser.id, currentSegment.id);
      }
    }
    return () => {
      if (storyTimer.current) {
        clearTimeout(storyTimer.current);
      }
    };
  }, [currentUserIndex, currentSegmentIndex, isPaused]);

  // Enhanced keyboard handling for all devices
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', (e) => {
      console.log('Keyboard shown, height:', e.endCoordinates.height);
      setKeyboardHeight(e.endCoordinates.height);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      console.log('Keyboard hidden');
      setKeyboardHeight(0);
    });
    const keyboardWillShowListener = Keyboard.addListener('keyboardWillShow', (e) => {
      console.log('Keyboard will show, height:', e.endCoordinates.height);
      setKeyboardHeight(e.endCoordinates.height);
    });
    const keyboardWillHideListener = Keyboard.addListener('keyboardWillHide', () => {
      console.log('Keyboard will hide');
      setKeyboardHeight(0);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
      keyboardWillShowListener?.remove();
      keyboardWillHideListener?.remove();
    };
  }, []);

  // Clear reactions when moving to new story
  useEffect(() => {
    setReactionBursts([]);
  }, [currentUserIndex, currentSegmentIndex]);

  // Pause story when keyboard is open or GIF picker is visible
  useEffect(() => {
    if (keyboardHeight > 0 || showGifPicker || showCommentTab) {
      pauseProgress();
    } else {
      // Only resume if not manually paused
      if (!isPaused && !showComments) {
        resumeProgress();
      }
    }
  }, [keyboardHeight, showGifPicker, showCommentTab]);

  const startProgress = () => {
    if (!currentSegment) return;

    // Reset current progress
    progressAnimation.setValue(0);

    // Determine duration based on media type
    const duration = currentSegment.mediaType === 'video' 
      ? (currentSegment.duration || STORY_DURATION_VIDEO) 
      : STORY_DURATION_IMAGE;

    // Animate progress bar using React Native Animated
    Animated.timing(progressAnimation, {
      toValue: 1,
      duration,
      useNativeDriver: false, // Width animations require useNativeDriver: false
    }).start((finished) => {
      if (finished && !isPaused) {
        goToNext();
      }
    });
  };

  const pauseProgress = () => {
    setIsPaused(true);
    progressAnimation.stopAnimation();
  };

  const resumeProgress = () => {
    setIsPaused(false);
  };

  const goToNext = () => {
    if (currentSegmentIndex < totalSegments - 1) {
      setCurrentSegmentIndex(currentSegmentIndex + 1);
    } else if (currentUserIndex < users.length - 1) {
      if (currentUser) {
        markUserStoryViewed(currentUser.id, totalSegments);
      }
      setCurrentUserIndex(currentUserIndex + 1);
      setCurrentSegmentIndex(0);
    } else {
      if (currentUser) {
        markUserStoryViewed(currentUser.id, totalSegments);
      }
      onClose();
    }
  };

  const goToPrevious = () => {
    if (currentSegmentIndex > 0) {
      setCurrentSegmentIndex(currentSegmentIndex - 1);
    } else if (currentUserIndex > 0) {
      const prevUserIndex = currentUserIndex - 1;
      setCurrentUserIndex(prevUserIndex);
      setCurrentSegmentIndex(users[prevUserIndex].segments.length - 1);
    }
  };

  const goToNextUser = () => {
    if (currentUser) {
      markUserStoryViewed(currentUser.id, totalSegments);
    }
    
    if (currentUserIndex < users.length - 1) {
      setCurrentUserIndex(currentUserIndex + 1);
      setCurrentSegmentIndex(0);
    } else {
      onClose();
    }
  };

  const goToPreviousUser = () => {
    if (currentUserIndex > 0) {
      const prevUserIndex = currentUserIndex - 1;
      setCurrentUserIndex(prevUserIndex);
      setCurrentSegmentIndex(users[prevUserIndex].segments.length - 1);
    }
  };

  // Enhanced Instagram-style gesture handling with precise zones
  const lastTap = useRef<number>(0);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const isLongPressing = useRef(false);
  
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      // Allow movement for swipe gestures
      return Math.abs(gestureState.dx) > 10 || Math.abs(gestureState.dy) > 10;
    },
    
    onPanResponderGrant: (evt) => {
      const x = evt.nativeEvent.locationX;
      const y = evt.nativeEvent.locationY;
      
      // Check if tap is in restricted zones
      if (showComments || showCommentTab || showGifPicker) {
        return; // Don't handle gestures when overlays are open
      }
      
      // Top edge zone (close story)
      if (y < 100) {
        console.log('🎯 Top edge tap - closing story');
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        onClose();
        return;
      }
      
      // Bottom edge zone (comment/reaction area) - don't pause
      if (y > height - 200) {
        console.log('🎯 Bottom edge tap - interaction zone');
        return;
      }
      
      pauseProgress();
      
      // Long press detection for pause
      isLongPressing.current = false;
      longPressTimer.current = setTimeout(() => {
        isLongPressing.current = true;
        console.log('🎯 Long press detected - story paused');
        if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        }
        // Story already paused from pauseProgress() above
      }, 200);
      
      // Handle double-tap for upvote with heart animation
      const now = Date.now();
      const DOUBLE_TAP_DELAY = 300;
      
      if (now - lastTap.current < DOUBLE_TAP_DELAY) {
        // Clear long press timer on double tap
        if (longPressTimer.current) {
          clearTimeout(longPressTimer.current);
        }
        // Double tap detected - trigger upvote with heart animation
        handleDoubleTap(x, y);
        console.log('🎯 Double tap upvote activated at:', { x, y });
      }
      
      lastTap.current = now;
    },
    
    onPanResponderMove: (evt, gestureState) => {
      // Clear long press timer if user starts moving
      if (longPressTimer.current && (Math.abs(gestureState.dx) > 10 || Math.abs(gestureState.dy) > 10)) {
        clearTimeout(longPressTimer.current);
      }
      
      // Handle horizontal swipes for user switching
      if (Math.abs(gestureState.dx) > Math.abs(gestureState.dy)) {
        translateX.setValue(gestureState.dx);
        const progress = Math.abs(gestureState.dx) / width;
        scale.setValue(1 - progress * 0.1);
      }
      
      // Handle vertical swipes
      if (Math.abs(gestureState.dy) > Math.abs(gestureState.dx)) {
        // Swipe up for profile
        if (gestureState.dy < -50) {
          console.log('🎯 Swipe up detected - opening profile');
          if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
          onUserPress?.(currentUser.id);
        }
        // Swipe down to close
        else if (gestureState.dy > 50) {
          console.log('🎯 Swipe down detected - closing story');
          if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
          onClose();
        }
      }
    },
    
    onPanResponderRelease: (evt, gestureState) => {
      // Clear long press timer
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
      
      const x = evt.nativeEvent.locationX;
      const y = evt.nativeEvent.locationY;
      
      // If it was a long press, resume on release
      if (isLongPressing.current) {
        console.log('🎯 Long press released - resuming story');
        resumeProgress();
        isLongPressing.current = false;
        return;
      }
      
      // Handle horizontal swipes for user switching
      const shouldSwipeHorizontal = Math.abs(gestureState.vx) > 0.5 || Math.abs(gestureState.dx) > width * 0.3;
      
      if (shouldSwipeHorizontal && Math.abs(gestureState.dx) > Math.abs(gestureState.dy)) {
        if (gestureState.dx > 0) {
          goToPreviousUser();
        } else {
          goToNextUser();
        }
      } 
      // Handle single taps in specific zones (if not a swipe)
      else if (Math.abs(gestureState.dx) < 20 && Math.abs(gestureState.dy) < 20) {
        // Instagram-style tap zones
        if (x < width / 3) {
          // Left third - previous segment
          console.log('🎯 Left zone tap - previous segment');
          if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
          goToPrevious();
        } else if (x > (width * 2) / 3) {
          // Right third - next segment
          console.log('🎯 Right zone tap - next segment');
          if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
          goToNext();
        } else {
          // Center third - toggle play/pause
          console.log('🎯 Center zone tap - toggle play/pause');
          if (Platform.OS !== 'web') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
          if (isPaused) {
            resumeProgress();
          } else {
            pauseProgress();
          }
        }
      } else {
        resumeProgress();
      }
      
      // Reset animations
      Animated.parallel([
        Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true })
      ]).start();
    },
  });

  const handleTap = (event: any) => {
    const tapX = event.nativeEvent.locationX;
    
    if (showComments || showCommentTab) return;
    
    if (tapX < width / 3) {
      goToPrevious();
    } else if (tapX > (width * 2) / 3) {
      goToNext();
    } else {
      if (isPaused) {
        resumeProgress();
      } else {
        pauseProgress();
      }
    }
  };

  const handleDoubleTap = (x: number, y: number) => {
    // Trigger haptic feedback
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    // Show heart animation at tap position
    setHeartPosition({ x, y });
    setShowHeartAnimation(true);
    
    // Animate heart
    heartScaleAnim.setValue(0);
    heartOpacityAnim.setValue(1);
    
    Animated.sequence([
      Animated.parallel([
        Animated.spring(heartScaleAnim, {
          toValue: 1.5,
          friction: 3,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.timing(heartOpacityAnim, {
          toValue: 0,
          duration: 800,
          delay: 200,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setShowHeartAnimation(false);
    });
    
    // Trigger like action
    handleLike();
  };

  const handleEmojiReaction = (emoji: string) => {
    if (isReactionCooldown) return;
    if (reactionBursts.length > 3) return;
    
    setIsReactionCooldown(true);
    setTimeout(() => setIsReactionCooldown(false), 500);
    
    const id = Date.now().toString();
    const x = Math.random() * (width - 100) + 50;
    const y = height * 0.6 + Math.random() * 100;
    
    const newReaction: EmojiReaction = {
      id,
      emoji,
      x,
      y,
      scale: 1 + Math.random() * 0.3,
      rotation: (Math.random() - 0.5) * 20,
      createdAt: Date.now(),
    };
    
    setReactionBursts(prev => [...prev, newReaction]);
    setShowReactions(false);
  };

  const handleReactionComplete = (id: string) => {
    setReactionBursts(prev => prev.filter(burst => burst.id !== id));
  };

  const handleLike = () => {
    setIsLiked(prev => !prev);
    setStoryLikes(prev => isLiked ? prev - 1 : prev + 1);
    
    const heartReaction: EmojiReaction = {
      id: `like_${Date.now()}`,
      emoji: '❤️',
      x: width * 0.5,
      y: height * 0.5,
      scale: 1.2,
      rotation: 0,
      createdAt: Date.now(),
    };
    setReactionBursts(prev => [...prev, heartReaction]);
    
    console.log(`Story ${currentUser?.id} ${isLiked ? 'unliked' : 'liked'}`);
  };

  const handleShare = () => {
    setShowShareModal(true);
  };


  const toggleComments = () => {
    setShowCommentTab(!showCommentTab);
    setShowComments(!showComments);
  };

  const handleCommentSubmit = (comment: string, isGif?: boolean, gifUrl?: string) => {
    console.log('📝 Story comment submitted:', { comment, isGif, gifUrl, storyId: currentSegment?.id });
    // Here you would integrate with your API to save the comment
    // and send notifications to the story creator
  };

  const handleStoryUpvote = (storyId: string) => {
    handleLike();
    console.log('👍 Story upvoted:', storyId);
    // Here you would integrate with your API to save the upvote
  };

  // Handle text input content size change for expansion
  const handleContentSizeChange = (event: any) => {
    const minHeight = 40;
    const maxHeight = 120;
    const newHeight = Math.min(maxHeight, Math.max(minHeight, event.nativeEvent.contentSize.height + 20));
    setInputHeight(newHeight);
  };

  const handleGifSelect = (gifUrl: string) => {
    console.log('📸 GIF selected:', gifUrl);
    // Here you would integrate with your API to send the GIF as a story reaction
    setShowGifPicker(false);
  };

  const handlePlayPause = () => {
    setIsPaused(!isPaused);
    console.log(`Story ${isPaused ? 'resumed' : 'paused'}`);
  };

  const handleMuteToggle = () => {
    setIsMuted(!isMuted);
    console.log(`Story ${isMuted ? 'unmuted' : 'muted'}`);
  };

  const renderMedia = () => {
    if (!currentSegment) return null;

    if (currentSegment.mediaType === 'video') {
      return (
        <Video
          ref={videoRef}
          source={{ uri: currentSegment.mediaUri }}
          style={styles.media}
          paused={isPaused}
          repeat={false}
          muted={isMuted}
          resizeMode={ResizeMode.COVER}
          controls={false}
          onError={(error) => {
            console.log('Video loading error:', error);
          }}
          onLoad={(data) => {
            console.log('Video loaded:', data);
          }}
          onEnd={() => {
            console.log('Video ended, moving to next');
            goToNext();
          }}
        />
      );
    }

    return (
      <CrossPlatformImage
        source={{ uri: currentSegment.mediaUri }}
        style={styles.media}
        resizeMode="cover"
        priority="high"
        onError={(error) => {
          console.log('Image loading error:', error);
        }}
        onLoad={() => {
          console.log('Image loaded successfully');
        }}
      />
    );
  };

  if (!currentUser || !currentSegment) {
    console.error('🎬 StoryViewerAndroid: Missing data!', {
      currentUser: !!currentUser,
      currentSegment: !!currentSegment,
      userCount: users.length,
      currentUserIndex,
      currentSegmentIndex,
    });
    return (
      <View style={styles.container}>
        <StatusBar hidden />
        <View style={styles.centered}>
          <Text style={styles.errorText}>Story not available</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      <Animated.View 
        style={[
          styles.storyContainer, 
          { 
            transform: [
              { translateX },
              { scale }
            ] 
          }
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity 
          style={StyleSheet.absoluteFill}
          onPress={handleTap}
          activeOpacity={1}
        >
          {/* Media Background */}
          {renderMedia()}
          
          {/* Dark overlay */}
          <LinearGradient
            colors={['rgba(0,0,0,0.4)', 'transparent', 'rgba(0,0,0,0.4)']}
            style={StyleSheet.absoluteFill}
          />

          {/* Text Overlay */}
          {currentSegment.textOverlay && (
            <View style={styles.textOverlayContainer}>
              <Text style={styles.textOverlay}>
                {currentSegment.textOverlay}
              </Text>
            </View>
          )}

          {/* Double-Tap Heart Animation */}
          {showHeartAnimation && (
            <Animated.View
              style={[
                styles.heartAnimation,
                {
                  left: heartPosition.x - 50,
                  top: heartPosition.y - 50,
                  transform: [{ scale: heartScaleAnim }],
                  opacity: heartOpacityAnim,
                },
              ]}
              pointerEvents="none"
            >
              <Heart size={100} color="#FF3B5C" fill="#FF3B5C" />
            </Animated.View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Progress Bars - Instagram Style at Top */}
      <View style={[styles.progressSection, { paddingTop: insets.top + 4 }]}>
        <View style={styles.progressTrack}>
          {currentUser.segments.map((_, index) => {
            let progress = 0;
            if (index < currentSegmentIndex) {
              progress = 1; // Completed
            } else if (index === currentSegmentIndex) {
              // Current progress (animated)
              return (
                <View key={index} style={styles.progressBackground}>
                  <Animated.View
                    style={[
                      styles.progressBar,
                      {
                        width: progressAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        }),
                      }
                    ]}
                  />
                </View>
              );
            }
            
            return (
              <View key={index} style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressBar,
                    { width: `${progress * 100}%` },
                  ]}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 30 }]}>
        <TouchableOpacity
          onPress={() => onUserPress?.(currentUser.id)}
          style={styles.userInfo}
        >
          <CrossPlatformImage
            source={{ uri: currentUser.avatar }}
            style={styles.currentUserAvatar}
            resizeMode="cover"
            priority="high"
          />
          <Text style={styles.username}>{currentUser.username}</Text>
          <Text style={styles.timeAgo}>2h ago</Text>
        </TouchableOpacity>

        <View style={styles.headerControls}>
          {/* Mute/Unmute Button - Clean style without dark container */}
          {currentSegment?.mediaType === 'video' && (
            <TouchableOpacity onPress={handleMuteToggle} style={styles.cleanControlButton}>
              {isMuted ? <VolumeX size={22} color="white" /> : <Volume2 size={22} color="white" />}
            </TouchableOpacity>
          )}
          
          {/* Pause/Play Button - Clean style without dark container */}
          <TouchableOpacity onPress={handlePlayPause} style={styles.cleanControlButton}>
            {isPaused ? <Play size={22} color="white" /> : <Pause size={22} color="white" />}
          </TouchableOpacity>
          
          {/* Close Button */}
          <TouchableOpacity onPress={() => {
            if (currentUser) {
              markUserStoryViewed(currentUser.id, totalSegments);
            }
            onClose();
          }} style={styles.closeButton}>
            <X size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>


      {/* Comment Tab Bar - Floating UI Element */}
      {showCommentTab && (
        <View style={[styles.commentTabBar, { bottom: insets.bottom + 120 }]}>
          <TouchableOpacity 
            style={styles.commentTabButton}
            onPress={toggleComments}
          >
            <MessageCircle size={18} color="white" />
            <Text style={styles.commentTabText}>
              {MOCK_COMMENTS.length} {MOCK_COMMENTS.length === 1 ? 'Comment' : 'Comments'}
            </Text>
          </TouchableOpacity>
          
          {/* Like count display */}
          <View style={styles.likeCountTab}>
            <UpvoteIcon active={isLiked} size={16} />
            <Text style={styles.likeCountText}>{storyLikes}</Text>
          </View>
        </View>
      )}

      {/* Bottom Input Section with Enhanced Keyboard Handling */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top + 60 : insets.bottom}
        style={[styles.keyboardAvoidingView, { 
          marginBottom: keyboardHeight > 0 ? Math.max(0, keyboardHeight - insets.bottom) : 0 
        }]}
        enabled={true}
      >
        <View style={[styles.bottomInputSection, { paddingBottom: insets.bottom + 10 }]}>
          {/* Quick Reactions Row - Reduced height */}
          <View style={styles.reactionsContainer}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.reactionsScrollContent}
            >
              {EMOJI_REACTIONS.slice(0, 8).map((emoji, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => handleEmojiReaction(emoji)}
                  style={styles.reactionButton}
                >
                  <Text style={styles.reactionEmoji}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Input Container with Purple Background */}
          <View style={[styles.inputContainer, { minHeight: inputHeight + 16 }]}>
            {/* GIF Icon Container */}
            <TouchableOpacity
              onPress={() => setShowGifPicker(true)}
              style={styles.gifIconContainer}
            >
              <Text style={styles.gifIconText}>GIF</Text>
            </TouchableOpacity>

            {/* Expandable Text Input */}
            <TextInput
              value={commentText}
              onChangeText={setCommentText}
              placeholder="Add a comment..."
              placeholderTextColor="#FFFFFF80"
              style={[styles.textInput, { height: inputHeight }]}
              multiline={true}
              onContentSizeChange={handleContentSizeChange}
              scrollEnabled={inputHeight >= 120}
              textAlignVertical="top"
            />

            {/* Custom Upvote Icon */}
            <TouchableOpacity onPress={handleLike} style={styles.inputIconButton}>
              <UpvoteIcon active={isLiked} size={20} />
            </TouchableOpacity>

            {/* Send Button */}
            <TouchableOpacity
              onPress={toggleComments}
              style={[styles.sendButton, commentText.trim() && styles.sendButtonActive]}
            >
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* Emoji Reactions */}
      {showReactions && (
        <View style={styles.emojiReactions}>
          <Text style={styles.reactionsHeader}>Send to</Text>
          <View style={styles.emojiButtonsRow}>
            {EMOJI_REACTIONS.map((emoji, index) => (
              <TouchableOpacity
                key={index}
                style={styles.emojiButton}
                onPress={() => handleEmojiReaction(emoji)}
              >
                <Text style={styles.emojiText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Enhanced Emoji Animations */}
      <EmojiAnimations 
        reactions={reactionBursts}
        onReactionComplete={handleReactionComplete}
      />

      {/* Pause Indicator */}
      {isPaused && (
        <View style={styles.pauseIndicator}>
          <View style={styles.pauseBar} />
          <View style={styles.pauseBar} />
        </View>
      )}

      {/* Story Comment Bottom Sheet */}
      <StoryCommentBottomSheet
        isVisible={showComments}
        onClose={toggleComments}
        storyId={currentSegment?.id || ''}
        storyCreator={{
          id: currentUser?.id || '',
          username: currentUser?.username || '',
          avatar: currentUser?.avatar || '',
        }}
        onUserPress={onUserPress}
        onCommentSubmit={handleCommentSubmit}
        onUpvote={handleStoryUpvote}
        isLiked={isLiked}
        likeCount={storyLikes}
      />

      {/* GIF Picker */}
      <GifPicker
        isVisible={showGifPicker}
        onClose={() => setShowGifPicker(false)}
        onGifSelect={handleGifSelect}
      />

      {/* Share Modal */}
      {showShareModal && currentUser && currentSegment && (
        <ShareActionSheet
          isVisible={showShareModal}
          onClose={() => setShowShareModal(false)}
          post={{
            id: currentSegment.id,
            userId: currentUser.id,
            username: currentUser.username,
            avatar: currentUser.avatar,
            imageUrl: currentSegment.mediaUri,
            caption: currentSegment.textOverlay || '',
            upvotes: storyLikes,
            downvotes: 0,
            commentCount: 0,
            shares: 0,
            createdAt: new Date().toISOString(),
            isMustHave: false,
            isStory: true,
            isLiked: isLiked,
            isDisliked: false,
            tags: [],
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  storyContainer: {
    flex: 1,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  textOverlayContainer: {
    position: 'absolute',
    top: '40%',
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  textOverlay: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    lineHeight: 32,
  },
  progressSection: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 8,
    zIndex: 1000,
  },
  progressTrack: {
    flexDirection: 'row',
    gap: 4,
  },
  progressBackground: {
    flex: 1,
    height: PROGRESS_HEIGHT,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: PROGRESS_HEIGHT / 2,
    overflow: 'hidden',
  },
  progressBar: {
    height: PROGRESS_HEIGHT,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: PROGRESS_HEIGHT / 2,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'white',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  currentUserAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  username: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginRight: 8,
  },
  timeAgo: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  controlButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cleanControlButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    // No background - clean transparent button
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiReactions: {
    position: 'absolute',
    bottom: 170,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 8,
  },
  reactionsHeader: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  emojiButtonsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  emojiButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: {
    fontSize: 24,
  },
  pauseIndicator: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -12 }, { translateY: -20 }],
    flexDirection: 'row',
    gap: 4,
  },
  pauseBar: {
    width: 4,
    height: 40,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  keyboardAvoidingView: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  bottomInputSection: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)', // Purple background like comment section
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  reactionsContainer: {
    paddingVertical: 6, // Reduced from 10 to 6
    paddingHorizontal: 4,
    maxHeight: 50, // Limit container height
  },
  reactionsScrollContent: {
    paddingHorizontal: 8,
  },
  reactionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  reactionEmoji: {
    fontSize: 20,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  inputIconButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gifIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  gifIconText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    marginHorizontal: 8,
    paddingVertical: 8,
    textAlignVertical: 'center',
    minHeight: 40,
  },
  sendButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    transition: 'background-color 0.3s ease',
  },
  sendButtonActive: {
    backgroundColor: '#DA972E', // Gold color for active state
  },
  primaryEmojiIcon: {
    fontSize: 20,
  },
  commentTabBar: {
    position: 'absolute',
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 15,
  },
  commentTabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  commentTabText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  likeCountTab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
  },
  likeCountText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  heartAnimation: {
    position: 'absolute',
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
});
