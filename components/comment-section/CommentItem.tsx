import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { ChevronUp, ChevronDown, MessageCircle } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Comment } from '../../types/comment';
import { activeTheme } from '../../constants/themes';
import UserAvatar from '../ui/UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';

interface CommentItemProps {
  comment: Comment;
  level?: number;
  maxLevel?: number;
  onReplyTo: (comment: Comment) => void;
  onUserPress?: (userId: string) => void;
  activeReplyId: string | null;
}

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  level = 0,
  maxLevel = 3,
  onReplyTo,
  onUserPress,
  activeReplyId,
}) => {
  const [showReplies, setShowReplies] = useState(false);
  const [likes, setLikes] = useState(comment.likes);
  const [dislikes, setDislikes] = useState(comment.dislikes);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  
  const isActiveReply = activeReplyId === comment.id;
  
  // Animation values
  const scaleValue = useSharedValue(1);
  const highlightOpacity = useSharedValue(0);

  React.useEffect(() => {
    if (isActiveReply) {
      highlightOpacity.value = withTiming(1, { duration: 200 });
      scaleValue.value = withSpring(1.02, { damping: 15, stiffness: 150 });
    } else {
      highlightOpacity.value = withTiming(0, { duration: 200 });
      scaleValue.value = withSpring(1, { damping: 15, stiffness: 150 });
    }
  }, [isActiveReply]);

  const handleLike = () => {
    if (userVote === 'like') {
      setLikes(likes - 1);
      setUserVote(null);
    } else {
      if (userVote === 'dislike') {
        setDislikes(dislikes - 1);
        setLikes(likes + 1);
      } else {
        setLikes(likes + 1);
      }
      setUserVote('like');
    }
  };

  const handleDislike = () => {
    if (userVote === 'dislike') {
      setDislikes(dislikes - 1);
      setUserVote(null);
    } else {
      if (userVote === 'like') {
        setLikes(likes - 1);
        setDislikes(dislikes + 1);
      } else {
        setDislikes(dislikes + 1);
      }
      setUserVote('dislike');
    }
  };

  const handleReply = () => {
    onReplyTo(comment);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleValue.value }],
  }));

  const highlightStyle = useAnimatedStyle(() => ({
    opacity: highlightOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, level > 0 && styles.replyContainer, animatedStyle]}>
      {/* Highlight overlay for active reply */}
      <Animated.View style={[styles.highlightOverlay, highlightStyle]} />
      
      <UserAvatar
        user={comment.user}
        size={AvatarSize.SMALL}
        onPress={() => onUserPress?.(comment.user.id)}
      />
      
      <View style={styles.content}>
        <View style={styles.userInfo}>
          <TouchableOpacity onPress={() => onUserPress?.(comment.user.id)}>
            <Text style={styles.username}>{comment.user.name}</Text>
          </TouchableOpacity>
          <Text style={styles.timestamp}>{comment.timestamp}</Text>
        </View>

        {comment.isGif && comment.gifUrl ? (
          <View style={styles.gifContainer}>
            <Image source={{ uri: comment.gifUrl }} style={styles.gif} />
          </View>
        ) : (
          <Text style={styles.commentText}>{comment.content}</Text>
        )}

        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, userVote === 'like' && styles.likedButton]}
            onPress={handleLike}
          >
            <ChevronUp
              size={16}
              color={userVote === 'like' ? '#ff3333' : 'white'}
            />
            <Text
              style={[
                styles.actionText,
                userVote === 'like' && styles.likedText,
              ]}
            >
              {likes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, userVote === 'dislike' && styles.dislikedButton]}
            onPress={handleDislike}
          >
            <ChevronDown
              size={16}
              color={userVote === 'dislike' ? '#87CEFA' : 'white'}
            />
            <Text
              style={[
                styles.actionText,
                userVote === 'dislike' && styles.dislikedText,
              ]}
            >
              {dislikes}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, isActiveReply && styles.replyingButton]}
            onPress={handleReply}
          >
            <MessageCircle
              size={14}
              color={isActiveReply ? '#DA972E' : 'white'}
            />
            <Text
              style={[
                styles.actionText,
                isActiveReply && styles.replyingText,
              ]}
            >
              {isActiveReply ? 'Replying...' : 'Reply'}
            </Text>
          </TouchableOpacity>
        </View>

        {comment.replies.length > 0 && (
          <View style={styles.repliesSection}>
            <TouchableOpacity
              style={styles.repliesButton}
              onPress={() => setShowReplies(!showReplies)}
            >
              <Text style={styles.repliesButtonText}>
                {showReplies ? 'Hide' : 'View'} {comment.replies.length}{' '}
                {comment.replies.length === 1 ? 'reply' : 'replies'}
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
                    onUserPress={onUserPress}
                    activeReplyId={activeReplyId}
                  />
                ))}
              </View>
            )}
          </View>
        )}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 16,
    paddingLeft: 0,
    position: 'relative',
  },
  replyContainer: {
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255,255,255,0.3)',
    marginTop: 8,
  },
  highlightOverlay: {
    position: 'absolute',
    top: -4,
    left: -8,
    right: -8,
    bottom: -4,
    backgroundColor: 'rgba(218, 151, 46, 0.2)',
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#DA972E',
  },
  content: {
    flex: 1,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: '#6B7280',
  },
  commentText: {
    fontSize: 14,
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 20,
  },
  gifContainer: {
    marginBottom: 8,
    borderRadius: 8,
    overflow: 'hidden',
  },
  gif: {
    width: 200,
    height: 150,
    resizeMode: 'cover',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
  },
  likedButton: {
    backgroundColor: '#FEE2E2',
  },
  dislikedButton: {
    backgroundColor: '#DBEAFE',
  },
  replyingButton: {
    backgroundColor: '#DA972E33',
  },
  actionText: {
    fontSize: 12,
    color: '#6B7280',
    marginLeft: 4,
  },
  likedText: {
    color: '#ff3333',
  },
  dislikedText: {
    color: '#87CEFA',
  },
  replyingText: {
    color: '#DA972E',
  },
  repliesSection: {
    marginTop: 12,
  },
  repliesButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  repliesButtonText: {
    fontSize: 12,
    color: '#6B7280',
  },
  repliesList: {
    marginTop: 8,
  },
});