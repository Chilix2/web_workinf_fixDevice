import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  Image,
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
  ChevronUp, 
  ChevronDown, 
  MessageSquare, 
  Send, 
  Clock, 
  X,
  Paperclip,
  Image as ImageIcon
} from 'lucide-react-native';
import { users, User as MockUser, hasActiveStory } from '../../constants/mockData';
import { getProfileImageStyle } from '../../utils/profileImageUtils';
import UserAvatar from './UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// Bottom sheet configuration
const SHEET_HEIGHT_PERCENTAGE = 0.82; // 82% of screen
const MAX_SHEET_HEIGHT = 640; // Cap at 640px
const CLOSE_THRESHOLD_PERCENTAGE = 0.24; // 24% of sheet height
const CLOSE_VELOCITY_THRESHOLD = 1400; // velocityY > 1400

const SHEET_HEIGHT = Math.min(SCREEN_HEIGHT * SHEET_HEIGHT_PERCENTAGE, MAX_SHEET_HEIGHT);
const CLOSE_THRESHOLD = SHEET_HEIGHT * CLOSE_THRESHOLD_PERCENTAGE;

// --- TYPES ---
interface User {
  id: string;
  name: string;
  avatar: string;
  isDesigner?: boolean;
}

interface Comment {
  id: string;
  user: User;
  content: string;
  timestamp: string;
  likes: number;
  dislikes: number;
  replies: Comment[];
  isGif?: boolean;
  gifUrl?: string;
  attachment?: {
    type: 'image' | 'file';
    url: string;
    name?: string;
  };
}

// Use actual mock data users
const getRandomUsers = (count: number): User[] => {
  const shuffled = [...users].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(user => ({
    id: user.id,
    name: user.username,
    avatar: user.avatar,
    isDesigner: user.isDesigner
  }));
};

// --- COMMENT ITEM COMPONENT ---
interface CommentItemProps {
  comment: Comment;
  level?: number;
  maxLevel?: number;
  onReplyTo: (comment: Comment) => void;
  activeReplyId: string | null;
}

const CommentItem: React.FC<CommentItemProps> = ({ 
  comment, 
  level = 0, 
  maxLevel = 3, 
  onReplyTo, 
  activeReplyId 
}) => {
  const [showReplies, setShowReplies] = useState(false);
  const [likes, setLikes] = useState(comment.likes);
  const [dislikes, setDislikes] = useState(comment.dislikes);
  const [userVote, setUserVote] = useState<"like" | "dislike" | null>(null);
  const isActiveReply = activeReplyId === comment.id;

  const handleLike = () => {
    if (userVote === "like") {
      setLikes(likes - 1);
      setUserVote(null);
    } else {
      if (userVote === "dislike") {
        setDislikes(dislikes - 1);
        setLikes(likes + 1);
      } else {
        setLikes(likes + 1);
      }
      setUserVote("like");
    }
  };

  const handleDislike = () => {
    if (userVote === "dislike") {
      setDislikes(dislikes - 1);
      setUserVote(null);
    } else {
      if (userVote === "like") {
        setLikes(likes - 1);
        setDislikes(dislikes + 1);
      } else {
        setDislikes(dislikes + 1);
      }
      setUserVote("dislike");
    }
  };

  return (
    <View style={[
      styles.commentItem,
      level > 0 && styles.replyItem,
      isActiveReply && styles.activeReplyItem
    ]}>
      <View style={styles.commentHeader}>
        <UserAvatar
          user={{
            id: comment.user.id,
            username: comment.user.name,
            avatar: comment.user.avatar,
            isDesigner: comment.user.isDesigner || false,
          }}
          size={AvatarSize.SMALL}
          showUsername={false}
          showStoryRing={true}
          storyStatus={hasActiveStory(comment.user.id) ? 'unseen' : 'none'}
        />
        <View style={styles.commentContent}>
          <View style={styles.commentMeta}>
            <Text style={styles.userName}>{comment.user.name}</Text>
            <Text style={styles.timestamp}>{comment.timestamp}</Text>
          </View>

          {comment.isGif && comment.gifUrl ? (
            <Image source={{ uri: comment.gifUrl }} style={styles.gifImage} />
          ) : comment.attachment?.type === 'image' ? (
            <Image source={{ uri: comment.attachment.url }} style={styles.attachmentImage} />
          ) : (
            <Text style={styles.commentText}>{comment.content}</Text>
          )}

          {comment.attachment?.type === 'file' && (
            <View style={styles.fileAttachment}>
              <Paperclip size={14} color="#FFFFFF80" />
              <Text style={styles.fileName}>{comment.attachment.name || 'File'}</Text>
            </View>
          )}

          <View style={styles.commentActions}>
            <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
              <ChevronUp 
                size={16} 
                color={userVote === "like" ? "#ff3333" : "#FFFFFF"} 
              />
              <Text style={[styles.actionText, userVote === "like" && { color: "#ff3333" }]}>
                {likes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDislike} style={styles.actionButton}>
              <ChevronDown 
                size={16} 
                color={userVote === "dislike" ? "#87CEFA" : "#FFFFFF"} 
              />
              <Text style={[styles.actionText, userVote === "dislike" && { color: "#87CEFA" }]}>
                {dislikes}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => onReplyTo(comment)} style={styles.actionButton}>
              <MessageSquare size={14} color={isActiveReply ? "#DA972E" : "#FFFFFF"} />
              <Text style={[styles.actionText, isActiveReply && { color: "#DA972E" }]}>
                {isActiveReply ? "Replying..." : "Reply"}
              </Text>
            </TouchableOpacity>
          </View>

          {comment.replies.length > 0 && (
            <View style={styles.repliesSection}>
              <TouchableOpacity 
                onPress={() => setShowReplies(!showReplies)}
                style={styles.viewRepliesButton}
              >
                <Text style={styles.viewRepliesText}>
                  {showReplies ? "Hide" : "View"} {comment.replies.length} {comment.replies.length === 1 ? "reply" : "replies"}
                </Text>
              </TouchableOpacity>

              {showReplies && level < maxLevel && (
                <View style={styles.repliesList}>
                  {comment.replies.map((reply) => (
                    <CommentItem
                      key={reply.id}
                      comment={reply}
                      level={level + 1}
                      maxLevel={maxLevel}
                      onReplyTo={onReplyTo}
                      activeReplyId={activeReplyId}
                    />
                  ))}
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

// --- MAIN COMMENT SECTION COMPONENT ---
interface UnifiedCommentSectionProps {
  onClose?: () => void;
  title?: string;
  subtitle?: string;
  initialComments?: Comment[];
  showHeader?: boolean;
  headerImage?: string;
  containerStyle?: any;
  blurIntensity?: number;
  postCreator?: {
    id: string;
    username: string;
    avatar: string;
    isDesigner?: boolean;
  };
  postImage?: string;
  postCaption?: string;
  postTime?: string;
}

export const UnifiedCommentSection: React.FC<UnifiedCommentSectionProps> = ({ 
  onClose,
  title = "Comments",
  subtitle = "Now",
  initialComments = [],
  showHeader = true,
  headerImage,
  containerStyle,
  blurIntensity = 80,
  postCreator,
  postImage,
  postCaption,
  postTime
}) => {
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState<Comment | null>(null);
  const [showReaction, setShowReaction] = useState(false);
  const [currentReaction, setCurrentReaction] = useState("");
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [inputHeight, setInputHeight] = useState(40);
  
  // Text input expansion configuration
  const minHeight = 40;
  const maxHeight = 120; // ~4-5 lines

  // Update comments when initialComments prop changes
  useEffect(() => {
    console.log('UnifiedCommentSection - initialComments changed:', initialComments.length);
    console.log('UnifiedCommentSection - initialComments:', initialComments);
    setComments(initialComments);
  }, [initialComments]);
  
  // Animation values
  const translateY = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  
  // Get current user (user1) from mock data
  const currentUser: User = {
    id: users[0].id,
    name: users[0].username,
    avatar: users[0].avatar,
    isDesigner: users[0].isDesigner
  };

  // Animate in on mount
  useEffect(() => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(translateY, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, []);

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start(() => {
      if (onClose) onClose();
    });
  };

  // Create pan responder for swipe down gesture
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Only respond to downward swipes
        return gestureState.dy > 10 && Math.abs(gestureState.dx) < Math.abs(gestureState.dy);
      },
      onPanResponderGrant: () => {
        // Start gesture
      },
      onPanResponderMove: (_, gestureState) => {
        // Only allow downward movement
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
          // Fade backdrop as we drag
          const opacity = 1 - (gestureState.dy / SHEET_HEIGHT);
          backdropOpacity.setValue(Math.max(0, opacity));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If dragged more than 24% of sheet height or velocity > 1400, close
        if (gestureState.dy > CLOSE_THRESHOLD || gestureState.vy > CLOSE_VELOCITY_THRESHOLD) {
          handleClose();
        } else {
          // Snap back to position
          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              tension: 65,
              friction: 11,
              useNativeDriver: Platform.OS !== 'web',
            }),
            Animated.timing(backdropOpacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: Platform.OS !== 'web',
            }),
          ]).start();
        }
      },
    })
  ).current;

  const quickReactions = [
    { emoji: "😍", label: "Heart Eyes" },
    { emoji: "🔥", label: "Fire" },
    { emoji: "⚡", label: "Lightning" },
    { emoji: "💯", label: "100" },
    { emoji: "✨", label: "Sparkle" },
    { emoji: "💩", label: "Poop" },
    { emoji: "👑", label: "Crown" },
    { emoji: "👠", label: "High Heel" },
  ];

  const sampleGifs = [
    "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExcDdtZ2JiZXUyOGsyaWN1NXd1NXJ5NXJxcWRxcWRzMWRzMWRzMWRzMSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l2YWvhVbYJzjJHKDe/giphy.gif",
    "https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif",
    "https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif",
    "https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif"
  ];

  // Handle text input content size change for expansion
  const handleContentSizeChange = (event: any) => {
    const newHeight = Math.min(maxHeight, Math.max(minHeight, event.nativeEvent.contentSize.height + 20));
    setInputHeight(newHeight);
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: `comment${Date.now()}`,
      user: currentUser,
      content: newComment,
      timestamp: "Just now",
      likes: 0,
      dislikes: 0,
      replies: [],
    };

    if (replyingTo) {
      const updatedComments = addReplyToComment(comments, replyingTo.id, comment);
      setComments(updatedComments);
      setReplyingTo(null);
    } else {
      setComments([comment, ...comments]);
    }

    setNewComment("");
    setInputHeight(minHeight); // Reset input height
  };

  const addReplyToComment = (commentsList: Comment[], commentId: string, reply: Comment): Comment[] => {
    return commentsList.map((comment) => {
      if (comment.id === commentId) {
        return {
          ...comment,
          replies: [...comment.replies, reply],
        };
      }

      if (comment.replies.length > 0) {
        return {
          ...comment,
          replies: addReplyToComment(comment.replies, commentId, reply),
        };
      }

      return comment;
    });
  };

  const handleReaction = (emoji: string) => {
    setCurrentReaction(emoji);
    setShowReaction(true);

    const reactionComment: Comment = {
      id: `comment${Date.now()}`,
      user: currentUser,
      content: emoji,
      timestamp: "Just now",
      likes: 0,
      dislikes: 0,
      replies: [],
    };

    setTimeout(() => {
      setShowReaction(false);
      if (replyingTo) {
        const updatedComments = addReplyToComment(comments, replyingTo.id, reactionComment);
        setComments(updatedComments);
      } else {
        setComments([reactionComment, ...comments]);
      }
    }, 1500);
  };

  const handleGifSelect = (gifUrl: string) => {
    const gifComment: Comment = {
      id: `comment${Date.now()}`,
      user: currentUser,
      content: "",
      timestamp: "Just now",
      likes: 0,
      dislikes: 0,
      replies: [],
      isGif: true,
      gifUrl: gifUrl
    };

    setComments([gifComment, ...comments]);
    setShowGifPicker(false);
  };

  const handleFileUpload = () => {
    // Placeholder for file upload functionality
    console.log("File upload clicked");
  };

  const handleReplyTo = (comment: Comment) => {
    setReplyingTo(comment);
  };

  const cancelReply = () => {
    setReplyingTo(null);
  };

  return (
    <View style={[styles.container, containerStyle]}>
          {/* Header with drag handle */}
          {showHeader && (
            <View style={styles.header}>
              {/* Instagram-style drag handle */}
              <View style={styles.dragHandleContainer}>
                <View style={styles.dragHandle} />
              </View>
              
              {/* Post Creator Info - Instagram Style */}
              {postCreator ? (
                <View style={styles.postHeader}>
                  <View style={styles.postCreatorContainer}>
                    <TouchableOpacity style={styles.creatorInfo}>
                      <UserAvatar
                        user={{
                          id: postCreator.id,
                          username: postCreator.username,
                          avatar: postCreator.avatar,
                          isDesigner: postCreator.isDesigner || false,
                        }}
                        size={36}
                        showUsername={false}
                        showStoryRing={true}
                        storyStatus={hasActiveStory(postCreator.id) ? 'unseen' : 'none'}
                        onPress={() => console.log('Post creator pressed:', postCreator.id)}
                      />
                      <View style={styles.creatorDetails}>
                        <Text style={styles.creatorUsername}>{postCreator.username}</Text>
                        {postTime && (
                          <Text style={styles.postTimeText}>{postTime}</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.moreButton}>
                      <Text style={styles.moreButtonText}>•••</Text>
                    </TouchableOpacity>
                  </View>
                  
                  {/* Post Caption */}
                  {postCaption && (
                    <View style={styles.captionContainer}>
                      <Text style={styles.captionText} numberOfLines={2}>
                        <Text style={styles.captionUsername}>{postCreator.username} </Text>
                        {postCaption}
                      </Text>
                    </View>
                  )}
                  
                  {/* Comments Count */}
                  <View style={styles.commentsCountContainer}>
                    <Text style={styles.commentsCountText}>
                      {initialComments.length} {initialComments.length === 1 ? 'comment' : 'comments'}
                    </Text>
                  </View>
                </View>
              ) : (
                // Fallback to old header if no creator info
                <View style={styles.headerContent}>
                  <View style={styles.brandContainer}>
                    {headerImage && (
                      <View style={styles.brandImageContainer}>
                        <Image
                          source={{ uri: headerImage }}
                          style={styles.brandImage}
                        />
                      </View>
                    )}
                    <View>
                      <Text style={styles.brandName}>{title}</Text>
                      <View style={styles.brandMeta}>
                        <Text style={styles.brandMetaText}>{subtitle}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              )}
            </View>
          )}

        {/* Comments List */}
        <ScrollView style={styles.commentsList} showsVerticalScrollIndicator={false}>
          {showReaction && (
            <View style={styles.reactionOverlay}>
              <Text style={styles.reactionEmoji}>{currentReaction}</Text>
            </View>
          )}

          {comments.length === 0 && (
            <View style={styles.noCommentsContainer}>
              <Text style={styles.noCommentsText}>No comments yet. Be the first to comment!</Text>
            </View>
          )}

          {comments.map((comment) => {
            console.log('Rendering comment:', comment.id, comment.content);
            return (
              <CommentItem
                key={comment.id}
                comment={comment}
                onReplyTo={handleReplyTo}
                activeReplyId={replyingTo?.id || null}
              />
            );
          })}
        </ScrollView>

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
              {sampleGifs.map((gif, index) => (
                <TouchableOpacity key={index} onPress={() => handleGifSelect(gif)}>
                  <Image source={{ uri: gif }} style={styles.gifPreview} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Input Area */}
        <View style={styles.inputArea}>
          {replyingTo && (
            <View style={styles.replyBanner}>
              <View style={styles.replyInfo}>
                <Text style={styles.replyLabel}>Replying to</Text>
                <Text style={styles.replyUserName}>{replyingTo.user.name}</Text>
              </View>
              <TouchableOpacity onPress={cancelReply} style={styles.cancelReplyButton}>
                <X size={14} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          )}

          {/* Quick Reactions */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.reactionsContainer}>
            {quickReactions.map((reaction, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => handleReaction(reaction.emoji)}
                style={[
                  styles.reactionButton,
                  { backgroundColor: replyingTo ? "#DA972E33" : "#FFFFFF33" }
                ]}
              >
                <Text style={styles.reactionButtonText}>{reaction.emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Text Input with File Upload and GIF buttons */}
          <Animated.View style={[styles.inputContainer, { minHeight: inputHeight + 16 }]}>
            <View style={styles.inputButtonsLeft}>
              <TouchableOpacity onPress={handleFileUpload} style={styles.inputIconButton}>
                <Paperclip size={18} color="#FFFFFF80" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowGifPicker(!showGifPicker)} style={styles.inputIconButton}>
                <ImageIcon size={18} color="#FFFFFF80" />
              </TouchableOpacity>
            </View>
            <TextInput
              value={newComment}
              onChangeText={setNewComment}
              placeholder={replyingTo ? `Reply to ${replyingTo.user.name}...` : "Add a comment..."}
              placeholderTextColor="#FFFFFF80"
              style={[styles.textInput, { height: inputHeight }]}
              multiline={true}
              onContentSizeChange={handleContentSizeChange}
              scrollEnabled={inputHeight >= maxHeight}
              textAlignVertical="top"
            />
            <TouchableOpacity
              onPress={handleAddComment}
              disabled={!newComment.trim()}
              style={[styles.sendButton, { opacity: newComment.trim() ? 1 : 0.5 }]}
            >
              <Send size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </Animated.View>
        </View>
    </View>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
  },
  dragHandleContainer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  dragHandle: {
    width: 36,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
  },
  headerContent: {
    paddingHorizontal: 16,
  },
  postHeader: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  postCreatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  creatorAvatar: {
    width: 36,
    height: 36,
    marginRight: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  designerAvatar: {
    // borderRadius handled by getProfileImageStyle utility
  },
  creatorDetails: {
    flex: 1,
  },
  creatorUsername: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  postTimeText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 2,
  },
  moreButton: {
    padding: 8,
  },
  moreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 2,
  },
  captionContainer: {
    marginBottom: 8,
  },
  captionText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
  captionUsername: {
    fontWeight: '600',
    color: '#FFFFFF',
  },
  commentsCountContainer: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  commentsCountText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandImageContainer: {
    width: 40,
    height: 40,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#40E0D0',
    backgroundColor: 'rgba(64, 224, 208, 0.2)',
    padding: 2,
  },
  brandImage: {
    width: '100%',
    height: '100%',
    borderRadius: 4,
  },
  brandName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  brandMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  brandMetaText: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  commentsList: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  noCommentsContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noCommentsText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
  },
  reactionOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  reactionEmoji: {
    fontSize: 72,
  },
  commentItem: {
    marginBottom: 16,
    paddingBottom: 8,
  },
  replyItem: {
    paddingLeft: 16,
    marginLeft: 8,
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255, 255, 255, 0.15)',
  },
  activeReplyItem: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)', // Using primary color with opacity
    padding: 10,
    borderRadius: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#8B5CF6', // Primary color
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  commentContent: {
    flex: 1,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  userName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  commentText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 6,
    lineHeight: 20,
  },
  gifImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  attachmentImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  fileAttachment: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
  },
  fileName: {
    fontSize: 12,
    color: '#FFFFFF80',
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginTop: 4,
    marginBottom: 6,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  repliesSection: {
    marginTop: 6,
  },
  viewRepliesButton: {
    paddingVertical: 5,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  viewRepliesText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A78BFA', // Secondary color from theme
  },
  repliesList: {
    gap: 12,
  },
  inputArea: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(139, 92, 246, 0.15)', // Primary color with opacity
  },
  replyBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.2)', // Primary color with opacity
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  replyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  replyLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  replyUserName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#C4B5FD', // Accent color from theme
  },
  cancelReplyButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  reactionsContainer: {
    paddingVertical: 10,
    paddingHorizontal: 4,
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
  reactionButtonText: {
    fontSize: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    position: 'relative',
    marginTop: 4,
    paddingVertical: 8,
  },
  inputButtonsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 10,
  },
  inputIconButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingRight: 44,
    paddingVertical: 10,
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  sendButton: {
    position: 'absolute',
    right: 6,
    width: 32,
    height: 32,
    backgroundColor: '#8B5CF6', // Primary color
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gifPicker: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(31, 41, 55, 0.95)', // Dark theme card color
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(139, 92, 246, 0.3)', // Primary color with opacity
  },
  gifPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 10,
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
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
});

export default UnifiedCommentSection;
