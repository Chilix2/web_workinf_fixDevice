import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  StatusBar,
  Platform,
  TextInput,
  Alert
} from 'react-native';
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { X, Heart, Smile, ThumbsUp, Star, Siren as Fire, ArrowLeft, ArrowRight, Send, MessageCircle } from 'lucide-react-native';
import { SaveIcon, UpvoteIcon } from './ActionIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import Video, { ResizeMode } from 'react-native-video';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { activeTheme } from '../../constants/themes';
import { markStorySegmentViewed, markUserStoryViewed, initializeStoryStatusManager } from '../../utils/storyStatusManager';
import { EmojiReaction } from '../../types/story';
import EmojiAnimations from './EmojiAnimations';
import ShareActionSheet from './ShareActionSheet';
import { getProfileImageStyle } from '../../utils/profileImageUtils';

const { width, height } = Dimensions.get('window');
const STORY_DURATION_IMAGE = 5000; // 5 seconds for images
const STORY_DURATION_VIDEO = 15000; // 15 seconds for videos (can be overridden by actual video duration)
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

interface StoryViewerProps {
  users: StoryUser[];
  initialUserIndex: number;
  initialSegmentIndex: number;
  onClose: () => void;
  onUserPress?: (userId: string) => void;
}

// Mock emoji reactions - enhanced for Instagram-style experience
const EMOJI_REACTIONS = ['❤️', '😍', '🔥', '👏', '😂', '😮', '💯', '🙌'];

// Mock comments for the story
const MOCK_COMMENTS = [
  { id: '1', username: 'fashionista', text: 'Love this look! 🔥', avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face' },
  { id: '2', username: 'style_queen', text: 'Where did you get this? 😍', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face' },
  { id: '3', username: 'trend_setter', text: 'Absolutely stunning! ✨', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&h=100&fit=crop&crop=face' },
];

export default function StoryViewerOld({
  users,
  initialUserIndex = 0,
  initialSegmentIndex = 0,
  onClose,
  onUserPress,
}: StoryViewerProps) {
  console.log('🎬 StoryViewer: Component initialized with:', {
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
  
  // Animation values for creator transitions
  const slideX = useSharedValue(0);
  const fadeOpacity = useSharedValue(1);
  const scaleValue = useSharedValue(1);
  const [isReactionCooldown, setIsReactionCooldown] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showTouringTips, setShowTouringTips] = useState(false);
  const [hasSeenTouring, setHasSeenTouring] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [isLiked, setIsLiked] = useState(false); // Add like state per design spec
  const [storyLikes, setStoryLikes] = useState(0); // Track story likes count
  const [showCommentTab, setShowCommentTab] = useState(false); // Comment tab visibility

  // Animation values
  const translateX = useSharedValue(0);
  const scale = useSharedValue(1);
  const commentSectionTranslateY = useSharedValue(height);

  const currentUser = users[currentUserIndex];
  const currentSegment = currentUser?.segments[currentSegmentIndex];
  const totalSegments = currentUser?.segments.length || 0;

  console.log('🎬 StoryViewer: Current state:', {
    currentUserIndex,
    currentSegmentIndex,
    currentUser: currentUser?.username,
    currentSegment: currentSegment?.id,
    totalSegments,
  });

  // Check if user has seen touring tips
  useEffect(() => {
    checkTouringStatus();
  }, []);

  const checkTouringStatus = async () => {
    try {
      const hasSeen = await AsyncStorage.getItem('storyViewerTouringSeen');
      if (!hasSeen) {
        setShowTouringTips(true);
        setTimeout(() => {
          setShowTouringTips(false);
          AsyncStorage.setItem('storyViewerTouringSeen', 'true');
        }, 4000);
      }
    } catch (error) {
      console.log('Error checking touring status:', error);
    }
  };

  // Simplified progress animation system - avoid any potential hook issues
  const progressAnimation = useSharedValue(0);

  // Animated styles for creator transitions
  const animatedContainerStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: slideX.value },
        { scale: scaleValue.value }
      ],
      opacity: fadeOpacity.value,
    };
  });

  const animatedContentStyle = useAnimatedStyle(() => {
    return {
      opacity: fadeOpacity.value,
      transform: [
        { scale: interpolate(fadeOpacity.value, [0, 1], [0.95, 1], Extrapolate.CLAMP) }
      ],
    };
  });
  
  // Simple animated style for single progress bar
  const progressStyle = useAnimatedStyle(() => ({
    width: `${(progressAnimation.value || 0) * 100}%`,
  }));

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

  const startProgress = () => {
    if (!currentSegment) return;

    // Reset current progress
    progressAnimation.value = 0;

    // Determine duration based on media type
    const duration = currentSegment.mediaType === 'video' 
      ? (currentSegment.duration || STORY_DURATION_VIDEO) 
      : STORY_DURATION_IMAGE;

    // Animate progress bar using Reanimated
    progressAnimation.value = withTiming(1, { duration }, (finished) => {
      'worklet';
      if (finished && !isPaused) {
        runOnJS(goToNext)();
      }
    });
  };

  const pauseProgress = () => {
    setIsPaused(true);
    // Stop the animation by setting it to its current value
    progressAnimation.value = progressAnimation.value;
  };

  const resumeProgress = () => {
    setIsPaused(false);
  };

  const goToNext = () => {
    if (currentSegmentIndex < totalSegments - 1) {
      // Next segment in current user's story
      setCurrentSegmentIndex(currentSegmentIndex + 1);
    } else if (currentUserIndex < users.length - 1) {
      // Mark current user's story as viewed before moving to next user
      if (currentUser) {
        markUserStoryViewed(currentUser.id, totalSegments);
      }
      // Next user's story
      setCurrentUserIndex(currentUserIndex + 1);
      setCurrentSegmentIndex(0);
    } else {
      // End of all stories - mark last user as viewed
      if (currentUser) {
        markUserStoryViewed(currentUser.id, totalSegments);
      }
      onClose();
    }
  };

  const goToPrevious = () => {
    if (currentSegmentIndex > 0) {
      // Previous segment in current user's story
      setCurrentSegmentIndex(currentSegmentIndex - 1);
    } else if (currentUserIndex > 0) {
      // Previous user's story (last segment)
      const prevUserIndex = currentUserIndex - 1;
      setCurrentUserIndex(prevUserIndex);
      setCurrentSegmentIndex(users[prevUserIndex].segments.length - 1);
    }
  };

  const animateCreatorTransition = (direction: 'next' | 'prev', callback: () => void) => {
    // Pause story during transition
    setIsPaused(true);
    
    // Start animation sequence
    const slideDirection = direction === 'next' ? -width : width;
    
    // Phase 1: Slide out current creator with fade
    slideX.value = withTiming(slideDirection * 0.3, { duration: 200 });
    fadeOpacity.value = withTiming(0.3, { duration: 200 });
    scaleValue.value = withTiming(0.95, { duration: 200 });
    
    // Phase 2: Switch creator and slide in
    setTimeout(() => {
      runOnJS(callback)();
      
      // Reset position for slide in
      slideX.value = -slideDirection * 0.5;
      fadeOpacity.value = 0;
      scaleValue.value = 0.9;
      
      // Animate in new creator
      slideX.value = withSpring(0, { 
        damping: 20, 
        stiffness: 300,
        mass: 0.8 
      });
      fadeOpacity.value = withTiming(1, { duration: 300 });
      scaleValue.value = withSpring(1, { 
        damping: 15, 
        stiffness: 200 
      });
      
      // Resume story after animation
      setTimeout(() => {
        runOnJS(setIsPaused)(false);
      }, 400);
    }, 200);
  };

  const goToNextUser = () => {
    // Mark current user's story as viewed before moving to next
    if (currentUser) {
      markUserStoryViewed(currentUser.id, totalSegments);
    }
    
    if (currentUserIndex < users.length - 1) {
      animateCreatorTransition('next', () => {
        setCurrentUserIndex(currentUserIndex + 1);
        setCurrentSegmentIndex(0);
      });
    } else {
      onClose();
    }
  };

  const goToPreviousUser = () => {
    if (currentUserIndex > 0) {
      animateCreatorTransition('prev', () => {
        const prevUserIndex = currentUserIndex - 1;
        setCurrentUserIndex(prevUserIndex);
        setCurrentSegmentIndex(users[prevUserIndex].segments.length - 1);
      });
    }
  };

  // Enhanced gesture handling with better Instagram-like behavior
  const tapGesture = Gesture.Tap()
    .numberOfTaps(1)
    .onStart((event) => {
      'worklet';
      const tapX = event.x;
      const tapY = event.y;
      
      // Don't handle taps in comment section or comment tab area
      if ((showComments && tapY > height * 0.6) || (showCommentTab && tapY > height * 0.7)) {
        return;
      }
      
      if (tapX < width / 3) {
        // Left tap - previous
        runOnJS(goToPrevious)();
      } else if (tapX > (width * 2) / 3) {
        // Right tap - next
        runOnJS(goToNext)();
      } else {
        // Center tap - toggle pause/play
        if (isPaused) {
          runOnJS(resumeProgress)();
        } else {
          runOnJS(pauseProgress)();
        }
      }
    });

  // Double tap for quick like (Instagram style)
  const doubleTapGesture = Gesture.Tap()
    .numberOfTaps(2)
    .onStart((event) => {
      'worklet';
      // Double tap anywhere to like
      runOnJS(handleLike)();
    });

  const longPressGesture = Gesture.LongPress()
    .minDuration(200)
    .onStart(() => {
      'worklet';
      runOnJS(pauseProgress)();
    })
    .onEnd(() => {
      'worklet';
      runOnJS(resumeProgress)();
    });

  const panGesture = Gesture.Pan()
    .onStart(() => {
      'worklet';
      runOnJS(pauseProgress)();
    })
    .onUpdate((event) => {
      'worklet';
      translateX.value = event.translationX;
      const progress = Math.abs(event.translationX) / width;
      scale.value = interpolate(progress, [0, 0.5], [1, 0.9], Extrapolate.CLAMP);
    })
    .onEnd((event) => {
      'worklet';
      const shouldSwipe = Math.abs(event.velocityX) > 500 || Math.abs(event.translationX) > width * 0.3;
      
      if (shouldSwipe) {
        if (event.translationX > 0) {
          // Swipe right - previous user
          runOnJS(goToPreviousUser)();
        } else {
          // Swipe left - next user
          runOnJS(goToNextUser)();
        }
      } else {
        runOnJS(resumeProgress)();
      }
      
      translateX.value = withSpring(0);
      scale.value = withSpring(1);
    });

  // Swipe up gesture for designer profile
  const swipeUpGesture = Gesture.Pan()
    .onStart(() => {
      'worklet';
      runOnJS(pauseProgress)();
    })
    .onUpdate((event) => {
      'worklet';
      if (event.translationY < 0) {
        // Swiping up
        const progress = Math.abs(event.translationY) / (height * 0.3);
        commentSectionTranslateY.value = interpolate(
          progress,
          [0, 1],
          [height, height * 0.4],
          Extrapolate.CLAMP
        );
      }
    })
    .onEnd((event) => {
      'worklet';
      if (event.translationY < -100) {
        // Swipe up threshold met - open designer profile
        runOnJS(() => onUserPress?.(currentUser.id))();
        commentSectionTranslateY.value = withSpring(height);
      } else {
        // Reset comment section
        commentSectionTranslateY.value = withSpring(height);
      }
      runOnJS(resumeProgress)();
    });

  const combinedGesture = Gesture.Exclusive(
    doubleTapGesture,
    longPressGesture,
    panGesture,
    swipeUpGesture,
    tapGesture
  );

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { scale: scale.value },
    ],
  }));

  const commentSectionStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: commentSectionTranslateY.value }],
  }));

  const handleEmojiReaction = (emoji: string) => {
    // Prevent spam reactions with cooldown
    if (isReactionCooldown) return;
    
    // Limit concurrent reactions for performance
    if (reactionBursts.length > 3) return;
    
    setIsReactionCooldown(true);
    setTimeout(() => setIsReactionCooldown(false), 500); // 500ms cooldown
    
    const id = Date.now().toString();
    const x = Math.random() * (width - 100) + 50;
    const y = height * 0.6 + Math.random() * 100;
    
    const newReaction: EmojiReaction = {
      id,
      emoji,
      x,
      y,
      scale: 1 + Math.random() * 0.3, // Reduced scale variation
      rotation: (Math.random() - 0.5) * 20, // Reduced rotation
      createdAt: Date.now(),
    };
    
    setReactionBursts(prev => [...prev, newReaction]);
    setShowReactions(false);
  };

  const handleReactionComplete = (id: string) => {
    setReactionBursts(prev => prev.filter(burst => burst.id !== id));
  };

  const handleLike = () => {
    // Toggle like state with optimistic update per design spec
    setIsLiked(prev => !prev);
    setStoryLikes(prev => isLiked ? prev - 1 : prev + 1);
    
    // Add heart reaction animation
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
    
    // In a real app, this would persist to backend
    console.log(`Story ${currentUser?.id} ${isLiked ? 'unliked' : 'liked'}`);
  };

  const handleShare = () => {
    setShowShareModal(true);
  };

  const handleCommentSubmit = () => {
    if (commentText.trim()) {
      // In a real app, this would send the comment to the backend
      setCommentText('');
      Alert.alert('Comment posted!', 'Your comment has been added to the story.');
    }
  };

  const toggleComments = () => {
    setShowCommentTab(!showCommentTab);
    setShowComments(!showComments);
    if (!showComments) {
      commentSectionTranslateY.value = withSpring(height * 0.4);
    } else {
      commentSectionTranslateY.value = withSpring(height);
    }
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
          muted={false}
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
      <Image
        source={{ uri: currentSegment.mediaUri }}
        style={styles.media}
        contentFit="cover"
        transition={300}
      />
    );
  };

  if (!currentUser || !currentSegment) {
    console.error('🎬 StoryViewer: Missing data!', {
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
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={onClose}
          >
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      
      <GestureDetector gesture={combinedGesture}>
        <Reanimated.View style={[styles.storyContainer, animatedStyle]}>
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
        </Reanimated.View>
      </GestureDetector>

      {/* Progress Bars - Instagram Style at Top */}
      <View style={[styles.progressSection, { paddingTop: insets.top + 4 }]}>
        <View style={styles.progressTrack}>
          {currentUser.segments.map((_, index) => {
            let progress = 0;
            if (index < currentSegmentIndex) {
              progress = 1; // Completed
            } else if (index === currentSegmentIndex) {
              // Current progress (animated) - use single progress style
              return (
                <View key={index} style={styles.progressBackground}>
                  <Reanimated.View
                    style={[styles.progressBar, progressStyle]}
                  />
                </View>
              );
            }
            
            return (
              <View key={index} style={styles.progressBackground}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${progress * 100}%`,
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>
      </View>

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 50 }]}>
        <TouchableOpacity
          onPress={() => onUserPress?.(currentUser.id)}
          style={styles.userInfo}
        >
          <Image
            source={{ uri: currentUser.avatar }}
            style={[styles.userAvatar, getProfileImageStyle(null, 32)]}
            contentFit="cover"
          />
          <Text style={styles.username}>{currentUser.username}</Text>
          <Text style={styles.timeAgo}>2h ago</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => {
          // Mark current story as viewed when manually closing
          if (currentUser) {
            markUserStoryViewed(currentUser.id, totalSegments);
          }
          onClose();
        }} style={styles.closeButton}>
          <X size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* Navigation Hints */}
      {currentUserIndex > 0 && (
        <TouchableOpacity style={styles.navHintLeft} onPress={goToPreviousUser}>
          <ArrowLeft size={20} color="rgba(255, 255, 255, 0.6)" />
        </TouchableOpacity>
      )}

      {currentUserIndex < users.length - 1 && (
        <TouchableOpacity style={styles.navHintRight} onPress={goToNextUser}>
          <ArrowRight size={20} color="rgba(255, 255, 255, 0.6)" />
        </TouchableOpacity>
      )}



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

      {/* Bottom Input Section - Instagram Style */}
      <View style={[styles.bottomInputSection, { paddingBottom: insets.bottom + 10 }]}>
        <View style={styles.inputContainer}>
          {/* Emoji Button */}
          <TouchableOpacity
            style={styles.bottomEmojiButton}
            onPress={() => setShowReactions(!showReactions)}
          >
            <Smile size={20} color="white" />
          </TouchableOpacity>
          
          {/* Comment Button - toggles comment tab */}
          <TouchableOpacity 
            style={styles.bottomCommentButton} 
            onPress={() => setShowCommentTab(!showCommentTab)}
          >
            <MessageCircle size={20} color="white" />
          </TouchableOpacity>
          
          {/* Comment Input */}
          <TextInput
            style={styles.bottomCommentInput}
            placeholder="Send message..."
            placeholderTextColor="rgba(255, 255, 255, 0.6)"
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          
          {/* Like Button */}
          <TouchableOpacity style={styles.likeButton} onPress={handleLike}>
            <UpvoteIcon active={isLiked} size={20} />
          </TouchableOpacity>
          
          {/* Share Button */}
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <SaveIcon />
          </TouchableOpacity>
        </View>
      </View>

      {/* Emoji Reactions */}
      {showReactions && (
        <View style={styles.emojiReactions}>
          {/* Header text: "Send to" per design spec */}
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

      {/* Comment Section */}
      <Reanimated.View style={[styles.commentSection, commentSectionStyle]}>
        <View style={styles.commentSectionHeader}>
          <View style={styles.commentSectionHandle} />
          <Text style={styles.commentSectionTitle}>Comments</Text>
        </View>
        
        <View style={styles.commentsList}>
          {MOCK_COMMENTS.map((comment) => (
            <View key={comment.id} style={styles.commentItem}>
              <Image source={{ uri: comment.avatar }} style={[styles.commentAvatar, getProfileImageStyle(null, 24)]} />
              <View style={styles.commentContent}>
                <Text style={styles.commentUsername}>{comment.username}</Text>
                <Text style={styles.commentText}>{comment.text}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.commentInputContainer}>
          <TouchableOpacity style={styles.emojiButton}>
            <Smile size={20} color="rgba(255, 255, 255, 0.7)" />
          </TouchableOpacity>
          
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={commentText}
            onChangeText={setCommentText}
            multiline
          />
          
          <TouchableOpacity 
            style={[styles.sendButton, !commentText.trim() && styles.sendButtonDisabled]}
            onPress={handleCommentSubmit}
            disabled={!commentText.trim()}
          >
            <Send size={20} color={commentText.trim() ? "white" : "rgba(255, 255, 255, 0.3)"} />
          </TouchableOpacity>
        </View>
      </Reanimated.View>

      {/* Touring Tooltips */}
      {showTouringTips && (
        <View style={styles.touringContainer}>
          <View style={styles.touringTip}>
            <Text style={styles.touringText}>💡 Swipe up to view profile</Text>
          </View>
          <View style={[styles.touringTip, { top: 120 }]}>
            <Text style={styles.touringText}>💡 Tap emoji to react</Text>
          </View>
        </View>
      )}

      {/* Share Modal */}
      {showShareModal && currentUser && (
        <ShareActionSheet
          isVisible={showShareModal}
          onClose={() => setShowShareModal(false)}
          post={{
            id: currentSegment?.id || '',
            imageUrl: currentSegment?.mediaUri || '',
            caption: currentSegment?.textOverlay || '',
            userId: currentUser.id,
            username: currentUser.username,
            userAvatar: currentUser.avatar,
            createdAt: new Date().toISOString(),
            likes: 0,
            comments: 0,
            shares: 0,
            isLiked: false,
            isBookmarked: false,
            location: '',
            tags: []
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
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'white',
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
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navHintLeft: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -20 }],
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navHintRight: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -20 }],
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
  reactionBurst: {
    position: 'absolute',
    zIndex: 1000,
  },
  reactionBurstText: {
    fontSize: 32,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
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
  commentSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 16,
    maxHeight: height * 0.6,
    zIndex: 10,
  },
  commentSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  commentSectionHandle: {
    width: 4,
    height: 20,
    backgroundColor: 'white',
    borderRadius: 1,
    marginRight: 8,
  },
  commentSectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  commentsList: {
    flex: 1,
    marginBottom: 12,
  },
  commentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  commentAvatar: {
    width: 24,
    height: 24,
    marginRight: 10,
  },
  commentContent: {
    flex: 1,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginBottom: 2,
  },
  commentText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  commentInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  commentInput: {
    flex: 1,
    fontSize: 14,
    color: 'white',
    paddingVertical: 0,
    paddingHorizontal: 5,
    marginLeft: 10,
  },
  sendButton: {
    padding: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  touringContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 15,
    padding: 15,
    alignItems: 'center',
    zIndex: 10,
  },
  touringTip: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  touringText: {
    fontSize: 14,
    color: 'white',
    textAlign: 'center',
  },
  bottomInputSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    zIndex: 10,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  bottomEmojiButton: {
    padding: 8,
  },
  bottomCommentButton: {
    padding: 8,
  },
  likeButton: {
    padding: 8,
  },
  shareButton: {
    padding: 8,
  },
  bottomCommentInput: {
    flex: 1,
    color: 'white',
    fontSize: 16,
    marginHorizontal: 10,
    maxHeight: 80,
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
});