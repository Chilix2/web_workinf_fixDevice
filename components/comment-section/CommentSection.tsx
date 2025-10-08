import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Platform,
  Animated,
} from 'react-native';
import { Send, Clock, X, Smile } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ReanimatedAnimated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { CommentItem } from './CommentItem';
import ReactionBar from '../ui/ReactionBar';
import { comments as mockComments } from '../../data/comments';
import { getPostById, getUserById } from '../../constants/mockData';
import { useKeyboardInset } from '../../hooks/useKeyboardInset';
import type { Comment } from '../../types/comment';

interface CommentSectionProps {
  postId: string;
  onClose: () => void;
  onUserPress?: (userId: string) => void;
  onTypingChange?: (typing: boolean) => void;
}

// Quick reaction emojis
const QUICK_REACTIONS = ['😍', '🔥', '⚡', '💯', '✨', '💩', '👑', '👠'];

export function CommentSection({ postId, onClose, onUserPress, onTypingChange }: CommentSectionProps) {
  const insets = useSafeAreaInsets();
  const kbInset = useKeyboardInset();
  const [comments, setComments] = useState<Comment[]>(mockComments);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [showReactions, setShowReactions] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  
  // Safe callback for typing changes
  const notifyTyping = onTypingChange ?? (() => {});
  
  // Get post data
  const post = React.useMemo(() => getPostById(postId), [postId]);
  
  // Animation values
  const translateY = useSharedValue(300);
  const opacity = useSharedValue(0);
  const sheetPct = useSharedValue(0.75);
  
  // Refs
  const scrollRef = React.useRef<ScrollView>(null);
  const inputRef = React.useRef<TextInput>(null);

  React.useEffect(() => {
    translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
    opacity.value = withTiming(1, { duration: 300 });
  }, []);

  // Handle typing state and sheet height animation
  React.useEffect(() => {
    const typing = kbInset._value > 0 || isTyping;
    sheetPct.value = withSpring(typing ? 0.99 : 0.75, { damping: 18, stiffness: 180 });
    notifyTyping(typing);
  }, [kbInset, isTyping, onTypingChange]);

  const onHeaderLayout = useCallback((e) => {
    setHeaderHeight(e.nativeEvent.layout.height);
  }, []);

  const focusInput = () => {
    // Give the keyboard a beat to appear, then scroll
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  };
  
  // Get current user from mock data
  const currentUserData = getUserById('u_fashionista_emma');
  const currentUser = currentUserData ? {
    id: currentUserData.id,
    name: currentUserData.username,
    avatar: currentUserData.avatar,
  } : {
    id: 'current-user',
    name: 'You',
    avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `comment${Date.now()}`,
      user: currentUser,
      content: newComment,
      timestamp: 'Just now',
      likes: 0,
      dislikes: 0,
      replies: [],
    };

    if (replyingTo) {
      const updated = addReply(comments, replyingTo.id, comment);
      setComments(updated);
      setReplyingTo(null);
    } else {
      setComments([comment, ...comments]);
    }

    setNewComment('');
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    });
  };

  const addReply = (list: Comment[], id: string, reply: Comment): Comment[] =>
    list.map((c) =>
      c.id === id
        ? { ...c, replies: [...c.replies, reply] }
        : { ...c, replies: addReply(c.replies, id, reply) }
    );

  const handleClose = () => {
    translateY.value = withSpring(300, { damping: 15, stiffness: 150 });
    opacity.value = withTiming(0, { duration: 200 });
    setTimeout(onClose, 300);
  };

  const handleQuickReaction = (emoji: string) => {
    const reactionComment: Comment = {
      id: `reaction${Date.now()}`,
      user: currentUser,
      content: emoji,
      timestamp: 'Just now',
      likes: 0,
      dislikes: 0,
      replies: [],
    };

    if (replyingTo) {
      const updated = addReply(comments, replyingTo.id, reactionComment);
      setComments(updated);
    } else {
      setComments([reactionComment, ...comments]);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewComment(prev => prev + emoji);
    setShowReactions(false);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const sheetAnimatedStyle = useAnimatedStyle(() => ({
    height: `${sheetPct.value * 100}%`,
    bottom: kbInset.value,
  }));

  return (
    <Animated.View style={[
      styles.modal,
      {
        height: `${sheetPct.value * 100}%`,
        bottom: kbInset.value,
        transform: [{ translateY: translateY.value }],
        opacity: opacity.value,
      }
    ]}>
      {/* Drag Handle */}
      <View style={styles.dragHandle} />

      {/* Header */}
      <View onLayout={onHeaderLayout} style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={styles.postThumbnailContainer}>
                <Image
                  source={{ uri: post?.imageUrl || 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg' }}
                  style={styles.postThumbnail}
                />
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.headerTitle}>FashionWeek Milano</Text>
                <View style={styles.headerMeta}>
                  <Text style={styles.headerTime}>Now</Text>
                  <Text style={styles.headerDot}>•</Text>
                  <Clock size={10} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.headerTime}>6 days left</Text>
                </View>
              </View>
            </View>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X size={16} color="white" />
            </TouchableOpacity>
          </View>
      </View>

      {/* Comments List */}
      <ScrollView
          ref={scrollRef}
          style={styles.commentsList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.commentsContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReplyTo={setReplyingTo}
              onUserPress={onUserPress}
              activeReplyId={replyingTo?.id || null}
            />
          ))}
      </ScrollView>

      {/* Reply Indicator */}
      {replyingTo && (
          <View style={styles.replyingToContainer}>
            <View style={styles.replyingToContent}>
              <Text style={styles.replyingToLabel}>Replying to</Text>
              <Text style={styles.replyingToName}>{replyingTo.user.name}</Text>
            </View>
            <TouchableOpacity onPress={() => setReplyingTo(null)} style={styles.cancelReply}>
              <X size={14} color="white" />
            </TouchableOpacity>
          </View>
      )}

      {/* Quick Reactions Bar */}
      <View style={styles.quickReactionsContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickReactionsContent}
          >
            {QUICK_REACTIONS.map((emoji, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.quickReactionButton,
                  replyingTo && styles.quickReactionButtonReplying
                ]}
                onPress={() => handleQuickReaction(emoji)}
              >
                <Text style={styles.quickReactionEmoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
      </View>

      {/* Reaction Bar */}
      {showReactions && (
        <ReactionBar
          visible={showReactions}
          onReactionSelect={handleEmojiSelect}
        />
      )}

      {/* Input Section */}
      <View style={[styles.inputSection, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <View style={styles.inputContainer}>
            <TextInput
              ref={inputRef}
              style={styles.textInput}
              placeholder={
                replyingTo ? `Reply to ${replyingTo.user.name}...` : 'Add a comment...'
              }
              placeholderTextColor="rgba(255,255,255,0.5)"
              value={newComment}
              onChangeText={setNewComment}
              onFocus={() => {
                setIsTyping(true);
                notifyTyping(true);
                requestAnimationFrame(() => {
                  scrollRef.current?.scrollToEnd({ animated: true });
                });
              }}
              onBlur={() => {
                setIsTyping(false);
                notifyTyping(false);
              }}
              multiline={false}
              maxLength={500}
              blurOnSubmit={false}
              returnKeyType="send"
              onSubmitEditing={handleAddComment}
            />
            <TouchableOpacity
              style={styles.emojiButton}
              onPress={() => setShowReactions(!showReactions)}
            >
              <Smile size={16} color="rgba(255,255,255,0.6)" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleAddComment}
              style={[
                styles.sendButton,
                newComment.trim() && styles.sendButtonActive,
              ]}
              disabled={!newComment.trim()}
            >
              <Send 
                size={14} 
                color="white"
              />
            </TouchableOpacity>
          </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  modal: {
    position: 'absolute',
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  dragHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 2,
    marginTop: 8,
    marginBottom: 8,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  postThumbnailContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#40E0D0',
    padding: 2,
    backgroundColor: 'rgba(64, 224, 208, 0.2)',
    marginRight: 12,
  },
  postThumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  headerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerTime: {
    color: '#6B7280',
    fontSize: 12,
  },
  headerDot: {
    color: '#6B7280',
    fontSize: 12,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentsList: {
    flex: 1,
  },
  commentsContent: {
    padding: 16,
    paddingBottom: 100,
  },
  replyingToContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#DA972E33',
    borderRadius: 8,
    padding: 8,
    marginHorizontal: 16,
    marginBottom: 8,
  },
  replyingToContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  replyingToLabel: {
    color: '#DA972E',
    fontSize: 12,
    opacity: 0.8,
  },
  replyingToName: {
    color: '#DA972E',
    fontSize: 12,
    fontWeight: '600',
  },
  cancelReply: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DA972E4D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickReactionsContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  quickReactionsContent: {
    paddingHorizontal: 12,
    gap: 4,
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    minWidth: '100%',
  },
  quickReactionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF33',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    maxWidth: 40,
  },
  quickReactionButtonReplying: {
    backgroundColor: '#DA972E33',
  },
  quickReactionEmoji: {
    fontSize: 18,
  },
  inputSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: '#9370DB4D',
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF33',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textInput: {
    flex: 1,
    color: '#1F2937',
    fontSize: 14,
    paddingRight: 80,
    lineHeight: 20,
    textAlignVertical: 'center',
  },
  emojiButton: {
    position: 'absolute',
    right: 48,
    padding: 8,
  },
  sendButton: {
    position: 'absolute',
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonActive: {
    backgroundColor: '#DA972E',
  },
});