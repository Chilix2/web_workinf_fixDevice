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
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        tension: 65,
        friction: 11,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Handle close with animation
  const handleClose = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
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
          const opacity = 1 - (gestureState.dy / SCREEN_HEIGHT);
          backdropOpacity.setValue(Math.max(0, opacity));
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        // If dragged more than 30% of screen height or velocity is high, close
        if (gestureState.dy > SCREEN_HEIGHT * 0.3 || gestureState.vy > 0.5) {
          handleClose();
        } else {
          // Snap back to position
          Animated.parallel([
            Animated.spring(translateY, {
              toValue: 0,
              tension: 65,
              friction: 11,
              useNativeDriver: true,
            }),
            Animated.timing(backdropOpacity, {
              toValue: 1,
              duration: 200,
              useNativeDriver: true,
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
    <>
      {/* Backdrop - touchable to dismiss */}
      <TouchableWithoutFeedback onPress={handleClose}>
        <Animated.View 
          style={[
            styles.backdrop,
            {
              opacity: backdropOpacity,
            }
          ]}
        />
      </TouchableWithoutFeedback>

      {/* Main container with swipe gesture */}
      <Animated.View 
        style={[
          styles.container, 
          containerStyle,
          {
            transform: [{ translateY }],
          }
        ]}
        {...panResponder.panHandlers}
      >
        <BlurView intensity={blurIntensity} style={styles.blurContainer}>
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
                        onPress={() => onUserPress && onUserPress(postCreator.id)}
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

          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onReplyTo={handleReplyTo}
              activeReplyId={replyingTo?.id || null}
            />
          ))}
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
          <View style={styles.inputContainer}>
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
              style={styles.textInput}
              multiline={false}
            />
            <TouchableOpacity
              onPress={handleAddComment}
              disabled={!newComment.trim()}
              style={[styles.sendButton, { opacity: newComment.trim() ? 1 : 0.5 }]}
            >
              <Send size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </BlurView>
    </Animated.View>
    </>
  );
};

// --- STYLES ---
const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    zIndex: 999,
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    zIndex: 1000,
  },
  blurContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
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
    marginBottom: 12,
  },
  replyItem: {
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeReplyItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#DA972E',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  commentContent: {
    flex: 1,
  },
  commentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  userName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  commentText: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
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
    gap: 16,
    marginBottom: 8,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 11,
    color: '#FFFFFF',
  },
  repliesSection: {
    marginTop: 8,
  },
  viewRepliesButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  viewRepliesText: {
    fontSize: 11,
    color: '#FFFFFF',
  },
  repliesList: {
    gap: 12,
  },
  inputArea: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: '#9370DB4D',
  },
  replyBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#DA972E33',
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  replyInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  replyLabel: {
    fontSize: 11,
    color: '#FFFFFF',
  },
  replyUserName: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cancelReplyButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reactionsContainer: {
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  reactionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 2,
  },
  reactionButtonText: {
    fontSize: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputButtonsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginRight: 8,
  },
  inputIconButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    height: 32,
    backgroundColor: '#FFFFFF4D',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingRight: 40,
    fontSize: 14,
    color: '#FFFFFF',
    lineHeight: 32,
  },
  sendButton: {
    position: 'absolute',
    right: 4,
    width: 28,
    height: 28,
    backgroundColor: '#DA972E',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  gifPicker: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  gifPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  gifPickerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gifList: {
    flexDirection: 'row',
  },
  gifPreview: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 8,
  },
});

export default UnifiedCommentSection;
