import React, { useRef, useState, useEffect, useMemo } from 'react';
import { View, FlatList, Dimensions, StyleSheet, TouchableOpacity, StatusBar, Text, ScrollView, TextInput, Keyboard, KeyboardAvoidingView, Platform, TouchableWithoutFeedback } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate
} from 'react-native-reanimated';
import { Home, X, MessageCircle, Share2, Send, Heart, ChevronLeft, Bookmark, MoreHorizontal, Link2, Flag, UserPlus } from 'lucide-react-native';
import { ActionButton, UpvoteIcon, DownvoteIcon, CommentIcon, ShareIcon, SaveIcon, FollowIcon } from './ActionIcons';
import StoryRing from './StoryRing';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import PostCard from './PostCard';
import CommentSection from './CommentSection';
import ShareActionSheet from './ShareActionSheet';
import { Post, getUserById, hasActiveStory } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { formatChatTime } from '../../utils/timeFormatters';

type PostViewerProps = {
  posts: Post[];
  initialIndex: number;
  onClose: () => void;
  onUserPress: (userId: string) => void;
  onUpdatePost: (post: Post) => void;
  onUpvote: (postId: string) => void;
  onDownvote: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const POST_HEIGHT = SCREEN_HEIGHT;
const EDGE_SWIPE_THRESHOLD = 50; // Start swipe detection within 50px of right edge
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3; // Swipe 30% to trigger navigation

const PostViewer: React.FC<PostViewerProps> = ({
  posts,
  initialIndex,
  onClose,
  onUserPress,
  onUpdatePost,
  onUpvote,
  onDownvote,
  onComment,
  onShare,
  onFullscreenChange,
}) => {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const translateY = useSharedValue(0);
  const activeIndex = useSharedValue(initialIndex);
  const isDragging = useSharedValue(false);
  const [showComments, setShowComments] = useState(false);
  const [selectedCommentPost, setSelectedCommentPost] = useState<string | null>(null);
  const [currentPostIndex, setCurrentPostIndex] = useState(initialIndex);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedSharePost, setSelectedSharePost] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState<{ [key: string]: boolean }>({});
  
  // Scroll state management for fullscreen immersion
  const scrollState = useSharedValue(1); // 1: normal, 2: fullscreen
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Theme-dependent styles
  const themeStyles = useMemo(() => ({
    edgeSwipeIndicator: {
      backgroundColor: activeTheme.colors.primary,
    }
  }), []);
  
  // Notify parent of fullscreen state changes
  useEffect(() => {
    if (onFullscreenChange) {
      onFullscreenChange(isFullscreen);
    }
  }, [isFullscreen, onFullscreenChange]);

  // Set initial fullscreen state when component mounts
  useEffect(() => {
    if (onFullscreenChange) {
      onFullscreenChange(true);
    }
  }, [onFullscreenChange]);
  
  // Edge swipe animation values
  const edgeSwipeX = useSharedValue(0);
  const edgeSwipeOpacity = useSharedValue(0);
  const isEdgeSwiping = useSharedValue(false);

  const scrollToIndex = (index: number) => {
    flatListRef.current?.scrollToIndex({
      index,
      animated: true,
    });
  };

  // Navigate to creator profile
  const navigateToProfile = (userId: string) => {
    router.push(`/(creator)/${userId}`);
  };

  // Edge swipe gesture for navigating to creator profile
  const edgeSwipeGesture = Gesture.Pan()
    .onStart((event) => {
      'worklet';
      // Check if swipe started from right edge
      if (event.absoluteX > SCREEN_WIDTH - EDGE_SWIPE_THRESHOLD) {
        isEdgeSwiping.value = true;
        edgeSwipeOpacity.value = withTiming(1, { duration: 200 });
      }
    })
    .onUpdate((event) => {
      'worklet';
      if (isEdgeSwiping.value && event.translationX < 0) {
        // Only track leftward movement from right edge
        edgeSwipeX.value = Math.max(event.translationX, -SCREEN_WIDTH);
      }
    })
    .onEnd((event) => {
      'worklet';
      if (isEdgeSwiping.value) {
        const shouldNavigate = Math.abs(event.translationX) > SWIPE_THRESHOLD || event.velocityX < -500;
        
        if (shouldNavigate && posts[currentPostIndex]) {
          const post = posts[currentPostIndex];
          const user = getUserById(post.userId);
          if (user) {
            edgeSwipeX.value = withTiming(-SCREEN_WIDTH, { duration: 300 }, () => {
              'worklet';
              runOnJS(navigateToProfile)(user.id);
            });
          }
        } else {
          edgeSwipeX.value = withSpring(0);
          edgeSwipeOpacity.value = withTiming(0);
        }
        
        isEdgeSwiping.value = false;
      }
    });

  const panGesture = Gesture.Pan()
    .onStart(() => {
      'worklet';
      isDragging.value = true;
    })
    .onUpdate((event) => {
      'worklet';
      if (isDragging.value && !isEdgeSwiping.value) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      'worklet';
      isDragging.value = false;
      const velocity = event.velocityY;
      const translation = event.translationY;

      if (Math.abs(velocity) > 500 || Math.abs(translation) > 50) {
        if (velocity > 0 && activeIndex.value > 0) {
          activeIndex.value--;
          runOnJS(scrollToIndex)(activeIndex.value);
          translateY.value = withSpring(0);
        } else if (velocity < 0 && activeIndex.value < posts.length - 1) {
          activeIndex.value++;
          runOnJS(scrollToIndex)(activeIndex.value);
          translateY.value = withSpring(0);
        } else {
          translateY.value = withSpring(0);
        }
      } else {
        translateY.value = withSpring(0);
      }
    });

  // Combine gestures - use Exclusive to prevent conflicts
  const combinedGesture = Gesture.Exclusive(edgeSwipeGesture, panGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Edge swipe indicator animation
  const edgeSwipeIndicatorStyle = useAnimatedStyle(() => ({
    opacity: edgeSwipeOpacity.value,
    transform: [
      {
        translateX: interpolate(
          edgeSwipeX.value,
          [0, -SCREEN_WIDTH * 0.3],
          [SCREEN_WIDTH - 40, SCREEN_WIDTH - 100],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  // Content slide animation during edge swipe
  const contentSlideStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          edgeSwipeX.value,
          [0, -SCREEN_WIDTH],
          [0, -SCREEN_WIDTH * 0.2],
          Extrapolate.CLAMP
        ),
      },
    ],
    opacity: interpolate(
      edgeSwipeX.value,
      [0, -SCREEN_WIDTH * 0.5],
      [1, 0.8],
      Extrapolate.CLAMP
    ),
  }));

  const handleOpenComments = (post: Post) => {
    setSelectedCommentPost(post.id);
    setShowComments(true);
    if (onComment) {
      onComment(post.id);
    }
  };

  const handleCloseComments = () => {
    setShowComments(false);
    setSelectedCommentPost(null);
  };

  const renderItem = ({ item: post, index }: { item: any; index: number }) => {
    const user = getUserById(post.userId);
    if (!user) return null;

    const hasStory = hasActiveStory(user.id);

    return (
      <View style={[styles.postContainer, { height: POST_HEIGHT }]}>
        <GestureDetector gesture={combinedGesture}>
          <Animated.View style={[styles.postContent, animatedStyle, contentSlideStyle]}>
            {/* Post Image */}
            <Image 
              source={{ uri: post.imageUrl }} 
              style={styles.postImage}
              contentFit="cover"
              transition={300}
            />
            
            <LinearGradient
              colors={['rgba(0,0,0,0.3)', 'transparent', 'transparent', 'rgba(0,0,0,0.7)']}
              style={StyleSheet.absoluteFill}
            />

            {/* MOQ Progress Bar - positioned above creator strip */}
            {post.moqStatus !== undefined && (
              <View style={styles.moqContainer}>
                <LinearGradient
                  colors={['#9333ea', '#c084fc']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[styles.moqBar, { width: `${post.moqStatus}%` }]}
                />
                <Text style={styles.moqText}>{post.moqStatus}%</Text>
              </View>
            )}

            {/* Creator strip - positioned below MOQ progress bar */}
            <View style={styles.creatorStrip}>
              <View style={styles.creatorContainer}>
                <StoryRing
                  user={user}
                  size={40}
                  onPress={() => onUserPress(user.id)}
                />
                <View style={styles.creatorInfo}>
                  <View style={styles.creatorNameRow}>
                    <Text style={styles.creatorName} numberOfLines={1}>
                      {user.username.length > 16 ? `${user.username.substring(0, 16)}...` : user.username}
                    </Text>
                    {/* Follow Button - positioned to the right of username */}
                    <TouchableOpacity
                      style={styles.creatorFollowButton}
                      onPress={() => setIsFollowing(prev => ({ ...prev, [user.id]: !prev[user.id] }))}
                    >
                      <FollowIcon active={isFollowing[user.id]} />
                      {!isFollowing[user.id] && (
                        <Text style={styles.creatorFollowText}>Follow</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.footerContent}>
                <View style={styles.tagsContainer}>
                  {post.tags.map((tag, tagIndex) => (
                    <Text key={tagIndex} style={styles.tag}>
                      #{tag}
                    </Text>
                  ))}
                </View>
              </View>
            </View>



            {/* Action Buttons - IG/TikTok Style */}
            <View style={styles.actionButtons}>
              <ActionButton
                icon={<UpvoteIcon active={post.isLiked} isSuperVote={post.isSuperVoted} />}
                count={post.upvotes}
                onPress={() => onUpvote?.(post.id)}
                active={post.isLiked}
                enableParticles={true}
                particleType="popcorn"
                isSuperVote={post.isSuperVoted}
              />
              
              <ActionButton
                icon={<DownvoteIcon active={post.isDisliked} />}
                count={post.downvotes}
                onPress={() => onDownvote?.(post.id)}
                active={post.isDisliked}
              />
              
              <ActionButton
                icon={<CommentIcon />}
                count={post.commentCount}
                onPress={() => handleOpenComments(post)}
              />

              <ActionButton
                icon={<ShareIcon />}
                count={post.shares}
                onPress={() => {
                  setSelectedSharePost(post.id);
                  setShowShareModal(true);
                }}
              />
            </View>
          </Animated.View>
        </GestureDetector>
      </View>
    );
  };

  return (
    <View style={styles.fullScreenContainer}>
      <TouchableOpacity
        style={[styles.homeButton, { top: 10 }]}
        onPress={onClose}
        activeOpacity={0.7}
      >
        <Home color="white" size={24} />
      </TouchableOpacity>

      <FlatList
        ref={flatListRef}
        data={posts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        initialScrollIndex={initialIndex}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={POST_HEIGHT}
        decelerationRate="fast"
        onScroll={(event) => {
          // Detect scroll state for fullscreen immersion
          const offsetY = event.nativeEvent.contentOffset.y;
          const currentIndex = Math.round(offsetY / POST_HEIGHT);
          
          // Check if we're in a scroll transition (state 2)
          const isScrolling = Math.abs(offsetY - (currentIndex * POST_HEIGHT)) > 10;
          
          if (isScrolling && scrollState.value !== 2) {
            scrollState.value = 2;
            setIsFullscreen(true);
            // Immediately notify parent of fullscreen state change
            if (onFullscreenChange) {
              onFullscreenChange(true);
            }
          } else if (!isScrolling && scrollState.value !== 1) {
            scrollState.value = 1;
            setIsFullscreen(false);
            // Immediately notify parent of fullscreen state change
            if (onFullscreenChange) {
              onFullscreenChange(false);
            }
          }
        }}
        onMomentumScrollEnd={(event) => {
          const index = Math.round(event.nativeEvent.contentOffset.y / POST_HEIGHT);
          activeIndex.value = index;
          setCurrentPostIndex(index);
          
          // Ensure we're back to normal state after momentum ends
          scrollState.value = 1;
          setIsFullscreen(false);
        }}
        getItemLayout={(_, index) => ({
          length: POST_HEIGHT,
          offset: POST_HEIGHT * index,
          index,
        })}
      />

      {/* Edge Swipe Indicator */}
      <Animated.View style={[styles.edgeSwipeIndicator, themeStyles.edgeSwipeIndicator, edgeSwipeIndicatorStyle]}>
        <View style={styles.edgeSwipeIconContainer}>
          <ChevronLeft size={24} color="white" />
          <Text style={styles.edgeSwipeText}>Profile</Text>
        </View>
      </Animated.View>

      {/* Unified Comment Section */}
      {showComments && selectedCommentPost && (
        <CommentSection
          postId={selectedCommentPost}
          isVisible={showComments}
          onClose={handleCloseComments}
          onUserPress={onUserPress}
          postCreator={(() => {
            const post = posts.find(p => p.id === selectedCommentPost);
            if (!post) return undefined;
            
            return {
              id: post.userId,
              username: post.username,
              avatar: post.avatar,
              isDesigner: false
            };
          })()}
        />
      )}

      {showShareModal && selectedSharePost && (
        <ShareActionSheet
          visible={showShareModal}
          onClose={() => {
            setShowShareModal(false);
            setSelectedSharePost(null);
          }}
          payload={{
            image: posts.find(p => p.id === selectedSharePost)?.imageUrl,
            caption: posts.find(p => p.id === selectedSharePost)?.caption,
            url: `https://fashionapp.com/post/${selectedSharePost}`,
          }}
          type="post"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#000',
    zIndex: 1000,
  },
  postContainer: {
    width: SCREEN_WIDTH,
  },
  postContent: {
    flex: 1,
  },
  postImage: {
    ...StyleSheet.absoluteFillObject,
  },
  homeButton: {
    position: 'absolute',
    left: 15,
    width: 40,
    height: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 20,
    zIndex: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  creatorStrip: {
    position: 'absolute',
    left: 10,
    bottom: 60,
    alignItems: 'flex-start',
    zIndex: 10,
  },
  creatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  storyRing: {
    width: 54,
    height: 54,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 27,
  },
  imageContainer: {
    width: 48,
    height: 48,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  creatorInfo: {
    alignItems: 'flex-start',
    gap: 4,
  },
  creatorNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  creatorName: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    maxWidth: 80,
  },
  creatorFollowButton: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    minWidth: 32,
    minHeight: 24,
    marginLeft: 4,
  },
  creatorFollowText: {
    fontSize: 10,
    color: 'white',
    fontWeight: '500',
    marginTop: 1,
    textAlign: 'center',
  },

  footer: {
    position: 'absolute',
    left: 0,
    right: 80,
    bottom: 160,
    padding: 10,
  },
  footerContent: {
    gap: 5,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  tag: {
    color: 'white',
    fontSize: 11,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
    overflow: 'hidden',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  moqContainer: {
    position: 'absolute',
    left: 10,
    right: 90,
    bottom: 120,
    height: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 10,
    overflow: 'hidden',
  },
  moqBar: {
    height: '100%',
    borderRadius: 10,
  },
  moqText: {
    position: 'absolute',
    width: '100%',
    textAlign: 'center',
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  actionButtons: {
    position: 'absolute',
    right: 12,
    bottom: 96,
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    alignItems: 'center',
    width: 48,
    height: 48,
    justifyContent: 'center',
  },
  actionIconContainer: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 11,
    marginTop: 4,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  edgeSwipeIndicator: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -30,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  edgeSwipeIconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  edgeSwipeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PostViewer;