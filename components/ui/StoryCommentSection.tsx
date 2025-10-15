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
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { 
  Send, 
  Smile,
  Image as ImageIcon,
  Paperclip,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react-native';
import { Image } from 'expo-image';
import { UpvoteIcon } from './ActionIcons';
import { getProfileImageStyle } from '../../utils/profileImageUtils';
import UserAvatar from './UserAvatar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

// Enhanced emoji reactions with more options and swipeable rows
const EMOJI_REACTIONS = [
  // Row 1 - Hearts & Love
  ['❤️', '💕', '💖', '💗', '💓', '💝', '💘', '💞'],
  // Row 2 - Faces & Expressions  
  ['😍', '🥰', '😘', '🤩', '😊', '😁', '😂', '🤣'],
  // Row 3 - Fire & Energy
  ['🔥', '💯', '⚡', '✨', '💫', '🌟', '⭐', '💥'],
  // Row 4 - Hands & Gestures
  ['👏', '🙌', '👍', '👌', '🤝', '💪', '🤟', '✌️'],
  // Row 5 - Fashion & Style
  ['👗', '👠', '💄', '💅', '👑', '💎', '🎀', '👜'],
  // Row 6 - Fun & Party
  ['🎉', '🎊', '🥳', '🎈', '🎁', '🍾', '🥂', '🎭']
];

// Mock GIF library data
const GIF_LIBRARY = [
  { id: '1', url: 'https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif', title: 'Excited' },
  { id: '2', url: 'https://media.giphy.com/media/l0MYt5jPR6QX5pnqM/giphy.gif', title: 'Love it' },
  { id: '3', url: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif', title: 'Amazing' },
  { id: '4', url: 'https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif', title: 'Fire' },
  { id: '5', url: 'https://media.giphy.com/media/3o6Zt481isNVuQI1l6/giphy.gif', title: 'Perfect' },
  { id: '6', url: 'https://media.giphy.com/media/l0HlvtIPzPdt2usKs/giphy.gif', title: 'Stunning' },
];

interface StoryComment {
  id: string;
  user: {
    id: string;
    username: string;
    avatar: string;
    isDesigner?: boolean;
  };
  content: string;
  timestamp: string;
  likes: number;
  isGif?: boolean;
  gifUrl?: string;
  replies?: StoryComment[];
}

interface StoryCommentSectionProps {
  visible: boolean;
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

export default function StoryCommentSection({
  visible,
  onClose,
  storyId,
  storyCreator,
  onUserPress,
  onCommentSubmit,
  onUpvote,
  isLiked = false,
  likeCount = 0,
}: StoryCommentSectionProps) {
  const insets = useSafeAreaInsets();
  const [commentText, setCommentText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [currentEmojiRow, setCurrentEmojiRow] = useState(0);
  const [comments, setComments] = useState<StoryComment[]>([
    {
      id: '1',
      user: {
        id: 'user1',
        username: 'fashionista',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop&crop=face',
        isDesigner: false,
      },
      content: 'Love this story! 🔥',
      timestamp: '2m ago',
      likes: 12,
    },
    {
      id: '2',
      user: {
        id: 'user2',
        username: 'style_queen',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
        isDesigner: true,
      },
      content: 'Where did you get this outfit? 😍',
      timestamp: '5m ago',
      likes: 8,
    },
  ]);

  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const emojiScrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      Animated.spring(translateY, {
        toValue: SCREEN_HEIGHT,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start();
    }
  }, [visible]);

  const handleCommentSubmit = () => {
    if (commentText.trim()) {
      const newComment: StoryComment = {
        id: Date.now().toString(),
        user: {
          id: 'current_user',
          username: 'you',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
        },
        content: commentText,
        timestamp: 'now',
        likes: 0,
      };
      
      setComments(prev => [newComment, ...prev]);
      setCommentText('');
      onCommentSubmit?.(commentText);
      
      // Send notification to story creator
      sendCommentNotification(storyCreator.id, commentText);
    }
  };

  const handleGifSubmit = (gifUrl: string) => {
    const newComment: StoryComment = {
      id: Date.now().toString(),
      user: {
        id: 'current_user',
        username: 'you',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
      },
      content: '',
      timestamp: 'now',
      likes: 0,
      isGif: true,
      gifUrl,
    };
    
    setComments(prev => [newComment, ...prev]);
    setShowGifPicker(false);
    onCommentSubmit?.('', true, gifUrl);
    
    // Send notification to story creator
    sendCommentNotification(storyCreator.id, 'Sent a GIF');
  };

  const sendCommentNotification = (creatorId: string, content: string) => {
    // This would integrate with your notification system
    console.log('📬 Sending notification to creator:', creatorId, 'Content:', content);
    
    // Mock notification - in real app this would call your API
    Alert.alert(
      'Comment Sent!', 
      `Your comment has been sent to ${storyCreator.username} and they'll be notified.`,
      [{ text: 'OK' }]
    );
  };

  const handleEmojiSelect = (emoji: string) => {
    setCommentText(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const handleUpvote = () => {
    onUpvote?.(storyId);
  };

  const scrollToEmojiRow = (direction: 'left' | 'right') => {
    const newRow = direction === 'left' 
      ? Math.max(0, currentEmojiRow - 1)
      : Math.min(EMOJI_REACTIONS.length - 1, currentEmojiRow + 1);
    
    setCurrentEmojiRow(newRow);
    emojiScrollRef.current?.scrollTo({
      x: newRow * SCREEN_WIDTH * 0.8,
      animated: true,
    });
  };

  const renderComment = ({ item }: { item: StoryComment }) => (
    <View style={styles.commentItem}>
      <TouchableOpacity onPress={() => onUserPress?.(item.user.id)}>
        <UserAvatar
          user={item.user}
          size={32}
          showStoryRing={false}
          containerStyle={styles.commentAvatar}
        />
      </TouchableOpacity>
      
      <View style={styles.commentContent}>
        <View style={styles.commentHeader}>
          <Text style={styles.commentUsername}>
            {item.user.username}
            {item.user.isDesigner && <Text style={styles.designerBadge}> ✓</Text>}
          </Text>
          <Text style={styles.commentTimestamp}>{item.timestamp}</Text>
        </View>
        
        {item.isGif && item.gifUrl ? (
          <Image
            source={{ uri: item.gifUrl }}
            style={styles.commentGif}
            contentFit="cover"
          />
        ) : (
          <Text style={styles.commentText}>{item.content}</Text>
        )}
        
        <View style={styles.commentActions}>
          <TouchableOpacity style={styles.commentLike}>
            <Text style={styles.commentLikeText}>♥ {item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.commentReply}>
            <Text style={styles.commentReplyText}>Reply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderGifItem = ({ item }: { item: typeof GIF_LIBRARY[0] }) => (
    <TouchableOpacity
      style={styles.gifItem}
      onPress={() => handleGifSubmit(item.url)}
    >
      <Image
        source={{ uri: item.url }}
        style={styles.gifImage}
        contentFit="cover"
      />
      <Text style={styles.gifTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  if (!visible) return null;

  return (
    <Animated.View style={[
      styles.container,
      { transform: [{ translateY }] }
    ]}>
      <BlurView intensity={80} style={StyleSheet.absoluteFill} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerHandle} />
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Comments</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color="white" />
          </TouchableOpacity>
        </View>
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

      {/* GIF Picker */}
      {showGifPicker && (
        <View style={styles.gifPicker}>
          <View style={styles.gifHeader}>
            <Text style={styles.gifHeaderTitle}>Choose a GIF</Text>
            <TouchableOpacity onPress={() => setShowGifPicker(false)}>
              <X size={20} color="white" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={GIF_LIBRARY}
            renderItem={renderGifItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.gifGrid}
          />
        </View>
      )}

      {/* Emoji Picker */}
      {showEmojiPicker && (
        <View style={styles.emojiPicker}>
          <View style={styles.emojiHeader}>
            <TouchableOpacity 
              onPress={() => scrollToEmojiRow('left')}
              disabled={currentEmojiRow === 0}
              style={[styles.emojiArrow, currentEmojiRow === 0 && styles.emojiArrowDisabled]}
            >
              <ChevronLeft size={20} color={currentEmojiRow === 0 ? "rgba(255,255,255,0.3)" : "white"} />
            </TouchableOpacity>
            
            <Text style={styles.emojiRowTitle}>
              {currentEmojiRow === 0 && 'Hearts & Love'}
              {currentEmojiRow === 1 && 'Faces & Expressions'}
              {currentEmojiRow === 2 && 'Fire & Energy'}
              {currentEmojiRow === 3 && 'Hands & Gestures'}
              {currentEmojiRow === 4 && 'Fashion & Style'}
              {currentEmojiRow === 5 && 'Fun & Party'}
            </Text>
            
            <TouchableOpacity 
              onPress={() => scrollToEmojiRow('right')}
              disabled={currentEmojiRow === EMOJI_REACTIONS.length - 1}
              style={[styles.emojiArrow, currentEmojiRow === EMOJI_REACTIONS.length - 1 && styles.emojiArrowDisabled]}
            >
              <ChevronRight size={20} color={currentEmojiRow === EMOJI_REACTIONS.length - 1 ? "rgba(255,255,255,0.3)" : "white"} />
            </TouchableOpacity>
          </View>
          
          <ScrollView
            ref={emojiScrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const newRow = Math.round(event.nativeEvent.contentOffset.x / (SCREEN_WIDTH * 0.8));
              setCurrentEmojiRow(newRow);
            }}
          >
            {EMOJI_REACTIONS.map((row, rowIndex) => (
              <View key={rowIndex} style={styles.emojiRow}>
                {row.map((emoji, emojiIndex) => (
                  <TouchableOpacity
                    key={emojiIndex}
                    style={styles.emojiButton}
                    onPress={() => handleEmojiSelect(emoji)}
                  >
                    <Text style={styles.emojiText}>{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </ScrollView>
          
          <View style={styles.emojiDots}>
            {EMOJI_REACTIONS.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.emojiDot,
                  index === currentEmojiRow && styles.emojiDotActive
                ]}
              />
            ))}
          </View>
        </View>
      )}

      {/* Input Section */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[styles.inputSection, { paddingBottom: insets.bottom + 10 }]}
      >
        <View style={styles.inputContainer}>
          {/* Emoji Button */}
          <TouchableOpacity
            style={styles.inputButton}
            onPress={() => {
              setShowEmojiPicker(!showEmojiPicker);
              setShowGifPicker(false);
            }}
          >
            <Smile size={20} color="white" />
          </TouchableOpacity>

          {/* Comment Input - Left Aligned */}
          <TextInput
            style={styles.commentInput}
            placeholder="Add a comment..."
            placeholderTextColor="rgba(255, 255, 255, 0.6)"
            value={commentText}
            onChangeText={setCommentText}
            multiline
            textAlign="left" // Explicitly left-align
          />

          {/* Upvote Button */}
          <TouchableOpacity
            style={styles.inputButton}
            onPress={handleUpvote}
          >
            <UpvoteIcon active={isLiked} size={20} />
          </TouchableOpacity>

          {/* GIF Button */}
          <TouchableOpacity
            style={styles.inputButton}
            onPress={() => {
              setShowGifPicker(!showGifPicker);
              setShowEmojiPicker(false);
            }}
          >
            <ImageIcon size={20} color="white" />
          </TouchableOpacity>

          {/* Send Button */}
          <TouchableOpacity
            style={[
              styles.sendButton,
              !commentText.trim() && styles.sendButtonDisabled
            ]}
            onPress={handleCommentSubmit}
            disabled={!commentText.trim()}
          >
            <Send size={20} color={commentText.trim() ? "white" : "rgba(255, 255, 255, 0.3)"} />
          </TouchableOpacity>
        </View>

        {/* Like Count Display */}
        {likeCount > 0 && (
          <View style={styles.likeCountContainer}>
            <UpvoteIcon active={isLiked} size={16} />
            <Text style={styles.likeCountText}>
              {likeCount} {likeCount === 1 ? 'like' : 'likes'}
            </Text>
          </View>
        )}
      </KeyboardAvoidingView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.75,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  headerHandle: {
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 10,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  closeButton: {
    padding: 8,
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  commentsContent: {
    paddingBottom: 20,
  },
  commentItem: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  commentAvatar: {
    marginRight: 12,
  },
  commentContent: {
    flex: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
    marginRight: 8,
  },
  designerBadge: {
    color: '#4CAF50',
  },
  commentTimestamp: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  commentText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
    marginBottom: 8,
  },
  commentGif: {
    width: 120,
    height: 80,
    borderRadius: 8,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentLike: {
    marginRight: 16,
  },
  commentLikeText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  commentReply: {},
  commentReplyText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
  },
  emojiPicker: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  emojiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  emojiArrow: {
    padding: 8,
  },
  emojiArrowDisabled: {
    opacity: 0.3,
  },
  emojiRowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },
  emojiRow: {
    width: SCREEN_WIDTH * 0.8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  emojiButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  emojiText: {
    fontSize: 24,
  },
  emojiDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
  },
  emojiDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 3,
  },
  emojiDotActive: {
    backgroundColor: 'white',
  },
  gifPicker: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    maxHeight: 300,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  gifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  gifHeaderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  gifGrid: {
    padding: 16,
  },
  gifItem: {
    flex: 1,
    margin: 4,
    alignItems: 'center',
  },
  gifImage: {
    width: (SCREEN_WIDTH - 48) / 2,
    height: 80,
    borderRadius: 8,
    marginBottom: 4,
  },
  gifTitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  inputSection: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inputButton: {
    padding: 8,
  },
  commentInput: {
    flex: 1,
    fontSize: 16,
    color: 'white',
    marginHorizontal: 8,
    maxHeight: 80,
    textAlignVertical: 'center',
    textAlign: 'left', // Ensure left alignment
  },
  sendButton: {
    padding: 8,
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
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 6,
  },
});
