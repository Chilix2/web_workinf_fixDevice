import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { ChevronUp, ChevronDown, MessageCircle } from 'lucide-react-native';
import { Comment } from '../types/comment';

interface CommentItemProps {
  comment: Comment;
  level?: number;
  maxLevel?: number;
  onReplyTo: (comment: Comment) => void;
  activeReplyId: string | null;
}

export const CommentItem: React.FC<CommentItemProps> = ({
  comment,
  level = 0,
  maxLevel = 3,
  onReplyTo,
  activeReplyId,
}) => {
  const [showReplies, setShowReplies] = useState(false);
  const [likes, setLikes] = useState(comment.likes);
  const [dislikes, setDislikes] = useState(comment.dislikes);
  const [userVote, setUserVote] = useState<'like' | 'dislike' | null>(null);
  
  const isActiveReply = activeReplyId === comment.id;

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

  return (
    <View
      style={[
        styles.container,
        level > 0 && styles.replyContainer,
        isActiveReply && styles.activeReplyContainer,
      ]}
    >
      <Image source={{ uri: comment.user.avatar }} style={styles.avatar} />
      
      <View style={styles.content}>
        <View style={styles.userInfo}>
          <Text style={styles.username}>{comment.user.name}</Text>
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
            style={styles.actionButton}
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
            style={styles.actionButton}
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
            style={styles.actionButton}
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
                    activeReplyId={activeReplyId}
                  />
                ))}
              </View>
            )}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: 12,
    paddingLeft: 0,
  },
  replyContainer: {
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderLeftColor: 'rgba(255,255,255,0.3)',
  },
  activeReplyContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#DA972E',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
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
    color: 'white',
    marginRight: 8,
  },
  timestamp: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  commentText: {
    fontSize: 14,
    color: 'white',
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
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  actionText: {
    fontSize: 12,
    color: 'white',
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
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  repliesButtonText: {
    fontSize: 12,
    color: 'white',
  },
  repliesList: {
    marginTop: 8,
  },
});