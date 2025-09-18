import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions, StyleSheet, Animated, PanResponder } from 'react-native';
import { X, MessageCircle, Heart, ArrowLeft, ArrowRight, ChevronLeft, Share2 } from 'lucide-react-native';
import { TouchableOpacity as GHTouchableOpacity } from 'react-native-gesture-handler';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { getUserById, hasActiveStory, Post } from '../../constants/mockData';
import StoryRing from './StoryRing';
import { useRouter } from 'expo-router';
import { ActionButton, UpvoteIcon, DownvoteIcon, CommentIcon, ShareIcon, SaveIcon } from './ActionIcons';
import FullscreenWrapper from './FullscreenWrapper';
import CommentSection from './CommentSection';
import { activeTheme } from '../../constants/themes';

type FullscreenPostProps = {
  post: Post;
  onClose: () => void;
  onUserPress: (userId: string) => void;
};

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const POST_HEIGHT = SCREEN_HEIGHT - 50; // Reduced by 50px
const EDGE_SWIPE_THRESHOLD = 50;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.3;

const FullscreenPost: React.FC<FullscreenPostProps> = ({ 
  post, 
  onClose, 
  onUserPress
}) => {
  const user = getUserById(post.userId);
  const [showComments, setShowComments] = useState(false);
  const router = useRouter();
  
  // Edge swipe animation values
  const edgeSwipeX = useRef(new Animated.Value(0)).current;
  const edgeSwipeOpacity = useRef(new Animated.Value(0)).current;
  
  if (!user) return null;

  // Create pan responder for edge swipe
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: (evt) => {
        // Check if touch started from right edge
        return evt.nativeEvent.pageX > SCREEN_WIDTH - EDGE_SWIPE_THRESHOLD;
      },
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Respond to leftward swipes from right edge
        return evt.nativeEvent.pageX > SCREEN_WIDTH - EDGE_SWIPE_THRESHOLD && gestureState.dx < -10;
      },
      onPanResponderGrant: () => {
        Animated.timing(edgeSwipeOpacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }).start();
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          edgeSwipeX.setValue(gestureState.dx);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        const shouldNavigate = Math.abs(gestureState.dx) > SWIPE_THRESHOLD || gestureState.vx < -0.5;
        
        if (shouldNavigate) {
          Animated.timing(edgeSwipeX, {
            toValue: -SCREEN_WIDTH,
            duration: 300,
            useNativeDriver: true,
          }).start(() => {
            router.push(`/(creator)/${user.id}`);
          });
        } else {
          Animated.parallel([
            Animated.spring(edgeSwipeX, {
              toValue: 0,
              useNativeDriver: true,
            }),
            Animated.timing(edgeSwipeOpacity, {
              toValue: 0,
              duration: 200,
              useNativeDriver: true,
            }),
          ]).start();
        }
      },
    })
  ).current;

  const hasStory = hasActiveStory(user.id);
  const borderRadius = user.isDesigner ? 8 : 16;

  const toggleComments = () => {
    setShowComments(!showComments);
  };

  // Edge swipe indicator styles
  const edgeSwipeIndicatorStyle = {
    opacity: edgeSwipeOpacity,
    transform: [
      {
        translateX: edgeSwipeOpacity.interpolate({
          inputRange: [0, 1],
          outputRange: [40, 0],
        }),
      },
    ],
  };

  // Content slide animation
  const contentSlideStyle = {
    transform: [
      {
        translateX: edgeSwipeX.interpolate({
          inputRange: [-SCREEN_WIDTH, 0],
          outputRange: [-SCREEN_WIDTH * 0.2, 0],
        }),
      },
    ],
    opacity: edgeSwipeX.interpolate({
      inputRange: [-SCREEN_WIDTH * 0.5, 0],
      outputRange: [0.8, 1],
    }),
  };

  return (
    <FullscreenWrapper>
      <Animated.View style={[styles.container, contentSlideStyle]} {...panResponder.panHandlers}>
        <Image source={{ uri: post.imageUrl }} style={styles.image} />
        
        <LinearGradient
          colors={['rgba(0,0,0,0.4)', 'transparent', 'transparent', 'rgba(0,0,0,0.8)']}
          style={StyleSheet.absoluteFill}
        />

        <View style={styles.header}>
          <View style={styles.userContainer}>
            <StoryRing
              user={user}
              size={50}
              onPress={() => onUserPress(user.id)}
            />
            <View style={styles.userInfo}>
              <Text style={styles.username}>{user.username}</Text>
            </View>
          </View>
          
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="white" />
          </TouchableOpacity>
        </View>
      
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentContainer}>
            <View style={styles.tagsContainer}>
              {post.tags.map((tag, index) => (
                <Text key={index} style={styles.tag}>
                  #{tag}
                </Text>
              ))}
            </View>
            
            <View style={styles.interactions}>
              <View style={styles.horizontalButtons}>
                <ActionButton
                  icon={<UpvoteIcon active={post.isLiked} isSuperVote={post.isSuperVoted} />}
                  count={post.upvotes}
                  onPress={() => console.log('Upvote')}
                  active={post.isLiked}
                  enableParticles={true}
                  particleType="popcorn"
                  isSuperVote={post.isSuperVoted}
                />
                
                <ActionButton
                  icon={<DownvoteIcon active={post.isDisliked} />}
                  count={post.downvotes}
                  onPress={() => console.log('Downvote')}
                  active={post.isDisliked}
                />
                
                <ActionButton
                  icon={<CommentIcon />}
                  count={post.commentCount}
                  onPress={toggleComments}
                />

                <ActionButton
                  icon={<ShareIcon />}
                  count={post.shares}
                  onPress={() => console.log('Share')}
                />
              </View>
            </View>
            

          </View>
        </ScrollView>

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
        
        <View style={styles.sideButtons}>
          <ActionButton
            icon={<UpvoteIcon active={post.isLiked} isSuperVote={post.isSuperVoted} />}
            count={post.upvotes}
            onPress={() => console.log('Upvote')}
            active={post.isLiked}
            enableParticles={true}
            particleType="popcorn"
            isSuperVote={post.isSuperVoted}
          />
          
          <ActionButton
            icon={<DownvoteIcon active={post.isDisliked} />}
            count={post.downvotes}
            onPress={() => console.log('Downvote')}
            active={post.isDisliked}
          />
          
          <ActionButton
            icon={<CommentIcon />}
            count={post.commentCount}
            onPress={toggleComments}
          />

          <ActionButton
            icon={<ShareIcon />}
            count={post.shares}
            onPress={() => console.log('Share')}
          />
        </View>
      </Animated.View>

      {/* Edge Swipe Indicator */}
      <Animated.View style={[styles.edgeSwipeIndicator, edgeSwipeIndicatorStyle]}>
        <View style={styles.edgeSwipeIconContainer}>
          <ChevronLeft size={24} color="white" />
          <Text style={styles.edgeSwipeText}>Profile</Text>
        </View>
      </Animated.View>

      {/* Unified Comment Section */}
      {showComments && (
        <CommentSection
          postId={post.id}
          isVisible={showComments}
          onClose={() => setShowComments(false)}
          onUserPress={onUserPress}
          postCreator={{
            id: post.userId,
            username: post.username,
            avatar: post.avatar,
            isDesigner: false
          }}
        />
      )}
    </FullscreenWrapper>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  userContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  storyRing: {
    width: 38,
    height: 38,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageContainer: {
    width: 32,
    height: 32,
    backgroundColor: 'black',
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  userInfo: {
    marginLeft: 10,
  },
  username: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  closeButton: {
    padding: 8,
  },
  scrollContent: {
    height: POST_HEIGHT,
  },
  contentContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    marginTop: -20,
    paddingHorizontal: 15,
    paddingTop: 20,
    paddingBottom: 40,
    minHeight: 300,
  },
  caption: {
    color: activeTheme.colors.text,
    fontSize: 16,
    lineHeight: 24,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
  },
  tag: {
    color: activeTheme.colors.primary,
    fontSize: 14,
    marginRight: 10,
    marginBottom: 5,
  },
  interactions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingVertical: 10,
  },
  horizontalButtons: {
    flexDirection: 'row',
    gap: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  moqContainer: {
    position: 'absolute',
    left: 15,
    right: 90,
    bottom: 90,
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
  sideButtons: {
    position: 'absolute',
    right: 15,
    bottom: 90,
    alignItems: 'center',
    gap: 20,
  },
  sideButton: {
    alignItems: 'center',
  },
  sideButtonText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  commentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  commentCount: {
    marginLeft: 5,
    color: activeTheme.colors.subtext,
    fontSize: 14,
  },
  commentsContainer: {
    marginTop: 15,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: activeTheme.colors.text,
  },
  emptyComments: {
    color: activeTheme.colors.subtext,
    fontSize: 14,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 20,
  },
  edgeSwipeIndicator: {
    position: 'absolute',
    right: 0,
    top: '50%',
    marginTop: -30,
    backgroundColor: activeTheme.colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopLeftRadius: 24,
    borderBottomLeftRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 100,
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

export default FullscreenPost;