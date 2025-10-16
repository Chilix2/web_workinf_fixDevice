import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Animated,
  PanResponder,
  Dimensions,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  Send, 
  X,
  Image as GifIcon,
  Smile
} from 'lucide-react-native';
import { Image } from 'expo-image';
import { users } from '../../constants/mockData';
import { getProfileImageStyle } from '../../utils/profileImageUtils';
import UserAvatar from './UserAvatar';
import { UpvoteIcon } from './ActionIcons';
import { AvatarSize } from '../../utils/avatarUtils';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Bottom sheet configuration
const SHEET_HEIGHT_PERCENTAGE = 0.75; // 75% of screen for stories
const MAX_SHEET_HEIGHT = 600; // Cap at 600px
const CLOSE_THRESHOLD_PERCENTAGE = 0.24; // 24% of sheet height
const CLOSE_VELOCITY_THRESHOLD = 1400; // velocityY > 1400

const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * SHEET_HEIGHT_PERCENTAGE, MAX_SHEET_HEIGHT);
const CLOSE_THRESHOLD = SHEET_HEIGHT * CLOSE_THRESHOLD_PERCENTAGE;

// Enhanced emoji reactions with more options and categories
const EMOJI_REACTIONS = [
  // Hearts & expressions
  ['❤️', '💕', '😍', '🥰', '😘', '🤩', '😊', '😁'],
  // Fire & energy  
  ['🔥', '💯', '⚡', '✨', '💫', '🌟', '⭐', '💥'],
  // Hands & gestures
  ['👏', '🙌', '👍', '👌', '🤝', '💪', '🤟', '✌️'],
  // Fashion themed
  ['👗', '👠', '💄', '💅', '👑', '💎', '🎀', '👜']
];

// Sample GIFs for the picker
const SAMPLE_GIFS = [
  "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcDdtZ2JiZXUyOGsyaWN1NXd1NXJ5NXJxcWRxcWRzMWRzMWRzMWRzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l2YWvhVbYJzjJHKDe/giphy.gif",
  "https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif",
  "https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif",
  "https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif",
  "https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif",
  "https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif"
];

// --- TYPES ---
interface User {
  id: string;
  name: string;
  avatar: string;
  isDesigner?: boolean;
}

interface StoryComment {
  id: string;
  user: User;
  content: string;
  timestamp: string;
  likes: number;
  isGif?: boolean;
  gifUrl?: string;
}

interface StoryCommentBottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  storyId: string;
  storyCreator: {
    id: string;
    username: string;
    avatar: string;
  };
  onUserPress?: (userId: string) => void;
  onCommentSubmit?: (comment: string, isGif?: boolean, gifUrl?: string) => void;
  onUpvote?: (storyId: string) => void;
  isLiked?: boolean;
  likeCount?: number;
}

// Use actual mock data users for comments
const getRandomUsers = (count: number): User[] => {
  const shuffled = [...users].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(user => ({
    id: user.id,
    name: user.username,
    avatar: user.avatar,
    isDesigner: user.isDesigner
  }));
};

// Generate sample story comments (simplified, no threading)
const generateStoryComments = (storyId: string): StoryComment[] => {
  const commentUsers = getRandomUsers(5);
  const commentTemplates = [
    "Love this story! 🔥",
    "Amazing content as always! 😍",
    "This is so inspiring! ✨",
    "Where did you get this? 💕",
    "Absolutely stunning! 👏"
  ];

  return commentUsers.map((user, index) => ({
    id: `story-comment-${storyId}-${index}`,
    user,
    content: commentTemplates[index % commentTemplates.length],
    timestamp: `${Math.floor(Math.random() * 60) + 1}m ago`,
    likes: Math.floor(Math.random() * 20) + 1,
    isGif: index === 2, // Make one comment a GIF
    gifUrl: index === 2 ? SAMPLE_GIFS[0] : undefined
  }));
};

export default function StoryCommentBottomSheet({
  isVisible,
  onClose,
  storyId,
  storyCreator,
  onUserPress,
  onCommentSubmit,
  onUpvote,
  isLiked = false,
  likeCount = 0
}: StoryCommentBottomSheetProps) {
  const [comments, setComments] = useState<StoryComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [showReactionPicker, setShowReactionPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [inputHeight, setInputHeight] = useState(40);
  
  // Text input expansion configuration
  const minHeight = 40;
  const maxHeight = 120; // ~4-5 lines
  
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const reactionScrollRef = useRef<ScrollView>(null);

  // Pan responder for bottom sheet drag
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dy) > 10;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > CLOSE_THRESHOLD || gestureState.vy > CLOSE_VELOCITY_THRESHOLD) {
          onClose();
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  // Load comments when component mounts or storyId changes
  useEffect(() => {
    if (isVisible && storyId) {
      const storyComments = generateStoryComments(storyId);
      setComments(storyComments);
    }
  }, [isVisible, storyId]);

  // Handle bottom sheet animation
  useEffect(() => {
    if (isVisible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      Animated.spring(translateY, {
        toValue: SHEET_HEIGHT,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  }, [isVisible]);

  // Handle text input content size change for expansion
  const handleContentSizeChange = (event: any) => {
    const newHeight = Math.min(maxHeight, Math.max(minHeight, event.nativeEvent.contentSize.height + 20));
    setInputHeight(newHeight);
  };

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment: StoryComment = {
        id: `comment-${Date.now()}`,
        user: {
          id: 'current_user',
          name: 'You',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
        },
        content: newComment,
        timestamp: 'now',
        likes: 0
      };
      
      setComments([comment, ...comments]);
      setNewComment('');
      setInputHeight(minHeight);
      onCommentSubmit?.(newComment);
    }
  };

  const handleGifSelect = (gifUrl: string) => {
    const gifComment: StoryComment = {
      id: `gif-comment-${Date.now()}`,
      user: {
        id: 'current_user',
        name: 'You',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'
      },
      content: '',
      timestamp: 'now',
      likes: 0,
      isGif: true,
      gifUrl
    };
    
    setComments([gifComment, ...comments]);
    setShowGifPicker(false);
    onCommentSubmit?.('', true, gifUrl);
  };

  const handleReactionSelect = (emoji: string) => {
    setNewComment(prev => prev + emoji);
    setShowReactionPicker(false);
  };

  const handleUpvotePress = () => {
    onUpvote?.(storyId);
  };

  const renderComment = ({ item }: { item: StoryComment }) => (
    <View style={styles.commentItem}>
      <TouchableOpacity onPress={() => onUserPress?.(item.user.id)}>
        <UserAvatar
          user={{
            id: item.user.id,
            username: item.user.name,
            avatar: item.user.avatar,
            isDesigner: item.user.isDesigner || false,
          }}
          size={AvatarSize.SMALL}
          showUsername={false}
          showStoryRing={false}
        />
      </TouchableOpacity>
      
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.userName}>
            {item.user.name}
            {item.user.isDesigner && <Text style={styles.designerBadge}> ✓</Text>}
          </Text>
          <Text style={styles.timestamp}>{item.timestamp}</Text>
        </View>
        
        {item.isGif && item.gifUrl ? (
          <Image source={{ uri: item.gifUrl }} style={styles.gifImage} contentFit="cover" />
        ) : (
          <Text style={styles.commentText}>{item.content}</Text>
        )}
        
        <TouchableOpacity style={styles.likeButton}>
          <Text style={styles.likeText}>♥ {item.likes}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (!isVisible) return null;

  return (
    <TouchableWithoutFeedback onPress={onClose}>
      <View style={styles.overlay}>
        <TouchableWithoutFeedback>
          <Animated.View
            style={[
              styles.bottomSheet,
              { transform: [{ translateY }] }
            ]}
            {...panResponder.panHandlers}
          >
            <BlurView intensity={80} style={StyleSheet.absoluteFill} />
            
            {/* Handle */}
            <View style={styles.handle} />
            
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Comments</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Comments List */}
            <FlatList
              data={comments}
              renderItem={renderComment}
              keyExtractor={(item) => item.id}
              style={styles.commentsList}
              contentContainerStyle={styles.commentsContent}
              showsVerticalScrollIndicator={false}
            />

            {/* Reaction Picker */}
            {showReactionPicker && (
              <View style={styles.reactionPicker}>
                <ScrollView
                  ref={reactionScrollRef}
                  horizontal
                  pagingEnabled
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.reactionScrollContent}
                >
                  {EMOJI_REACTIONS.map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.reactionRow}>
                      {row.map((emoji, emojiIndex) => (
                        <TouchableOpacity
                          key={emojiIndex}
                          style={styles.reactionButton}
                          onPress={() => handleReactionSelect(emoji)}
                        >
                          <Text style={styles.reactionEmoji}>{emoji}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* GIF Picker */}
            {showGifPicker && (
              <View style={styles.gifPicker}>
                <View style={styles.gifPickerHeader}>
                  <Text style={styles.gifPickerTitle}>Choose a GIF</Text>
                  <TouchableOpacity onPress={() => setShowGifPicker(false)}>
                    <X size={20} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.gifList}>
                  {SAMPLE_GIFS.map((gif, index) => (
                    <TouchableOpacity key={index} onPress={() => handleGifSelect(gif)}>
                      <Image source={{ uri: gif }} style={styles.gifPreview} contentFit="cover" />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Input Section with Dynamic Height */}
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.inputSection}
            >
              <Animated.View style={[styles.inputContainer, { minHeight: inputHeight + 16 }]}>
                {/* Emoji Reaction Button */}
                <TouchableOpacity
                  onPress={() => {
                    setShowReactionPicker(!showReactionPicker);
                    setShowGifPicker(false);
                  }}
                  style={styles.inputIconButton}
                >
                  <Smile size={20} color="#FFFFFF80" />
                </TouchableOpacity>

                {/* Expandable Text Input */}
                <TextInput
                  value={newComment}
                  onChangeText={setNewComment}
                  placeholder="Add a comment..."
                  placeholderTextColor="#FFFFFF80"
                  style={[styles.textInput, { height: inputHeight }]}
                  multiline={true}
                  onContentSizeChange={handleContentSizeChange}
                  scrollEnabled={inputHeight >= maxHeight}
                  textAlignVertical="top"
                />

                {/* Custom Upvote Icon */}
                <TouchableOpacity onPress={handleUpvotePress} style={styles.inputIconButton}>
                  <UpvoteIcon active={isLiked} size={20} />
                </TouchableOpacity>

                {/* GIF Icon with Text */}
                <TouchableOpacity
                  onPress={() => {
                    setShowGifPicker(!showGifPicker);
                    setShowReactionPicker(false);
                  }}
                  style={styles.gifIconButton}
                >
                  <GifIcon size={16} color="#FFFFFF80" />
                  <Text style={styles.gifText}>GIF</Text>
                </TouchableOpacity>

                {/* Send Button */}
                <TouchableOpacity
                  onPress={handleAddComment}
                  disabled={!newComment.trim()}
                  style={[styles.sendButton, !newComment.trim() && styles.sendButtonDisabled]}
                >
                  <Send size={18} color={newComment.trim() ? "#FFFFFF" : "#FFFFFF40"} />
                </TouchableOpacity>
              </Animated.View>

              {/* Like Count Display */}
              {likeCount > 0 && (
                <View style={styles.likeCountContainer}>
                  <UpvoteIcon active={isLiked} size={14} />
                  <Text style={styles.likeCountText}>
                    {likeCount} {likeCount === 1 ? 'like' : 'likes'}
                  </Text>
                </View>
              )}
            </KeyboardAvoidingView>
          </Animated.View>
        </TouchableWithoutFeedback>
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SHEET_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  commentsContent: {
    paddingVertical: 16,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  commentContent: {
    flex: 1,
    marginLeft: 12,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginRight: 8,
  },
  designerBadge: {
    color: '#4CAF50',
  },
  timestamp: {
    fontSize: 12,
    color: '#FFFFFF80',
  },
  commentText: {
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    marginBottom: 8,
  },
  gifImage: {
    width: 120,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  likeButton: {
    alignSelf: 'flex-start',
  },
  likeText: {
    fontSize: 12,
    color: '#FFFFFF80',
  },
  reactionPicker: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  reactionScrollContent: {
    paddingHorizontal: 16,
  },
  reactionRow: {
    flexDirection: 'row',
    width: SCREEN_WIDTH - 32,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  reactionButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  reactionEmoji: {
    fontSize: 24,
  },
  gifPicker: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    maxHeight: 200,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  gifPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  gifPickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gifList: {
    flexDirection: 'row',
    paddingVertical: 8,
  },
  gifPreview: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  inputSection: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 12,
  },
  inputIconButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    marginHorizontal: 8,
    paddingVertical: 8,
    textAlignVertical: 'top',
  },
  gifIconButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 4,
  },
  gifText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF80',
  },
  sendButton: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  likeCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 4,
  },
  likeCountText: {
    fontSize: 12,
    color: '#FFFFFF80',
    marginLeft: 6,
  },
});



