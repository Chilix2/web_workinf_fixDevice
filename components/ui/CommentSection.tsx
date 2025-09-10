import React from 'react';
import { UnifiedCommentSection } from './UnifiedCommentSection';
import { users } from '../../constants/mockData';

interface CommentSectionProps {
  postId: string;
  isVisible: boolean;
  onClose: () => void;
  onUserPress: (userId: string) => void;
  postCreator?: {
    id: string;
    username: string;
    avatar: string;
    isDesigner?: boolean;
  };
}

// Generate mock comments for posts using actual users
const generatePostComments = (postId: string) => {
  // Get a random selection of users (excluding current user)
  const commentUsers = users.slice(1).sort(() => 0.5 - Math.random()).slice(0, 8);
  
  const commentTemplates = [
    "This collection is absolutely stunning! The sustainable approach really shows in the quality of the fabrics. Can't wait to see more! 🌱✨",
    "Love the color palette! The way you've balanced earth tones with those vibrant accents is pure genius 🎨",
    "Where can I get this?! Need this entire look in my wardrobe ASAP 😍",
    "The craftsmanship is next level! Every detail is perfect 🔥",
    "This is giving major runway vibes! Obsessed with the silhouette 💯",
    "Absolutely in love with this aesthetic! The styling is impeccable 🤩",
    "The attention to detail is incredible. This is what fashion should be about! ✨",
    "Can we talk about how perfect this fit is? Absolutely nailed it! 👏"
  ];

  const timestamps = ["Just now", "2m ago", "5m ago", "15m ago", "30m ago", "1h ago", "2h ago", "3h ago"];

  return commentUsers.slice(0, 5).map((user, index) => {
    const hasReplies = index === 1 || index === 3;
    const replies = hasReplies ? [
      {
        id: `reply-${postId}-${index}-1`,
        user: {
          id: users[0].id,
          name: users[0].username,
          avatar: users[0].avatar,
          isDesigner: users[0].isDesigner
        },
        content: index === 1 ? "Thank you so much! Your support means everything 💜" : "I appreciate the feedback! 🙏",
        timestamp: "1m ago",
        likes: Math.floor(Math.random() * 10) + 1,
        dislikes: 0,
        replies: []
      },
      ...(index === 1 ? [{
        id: `reply-${postId}-${index}-2`,
        user: {
          id: commentUsers[index + 1].id,
          name: commentUsers[index + 1].username,
          avatar: commentUsers[index + 1].avatar,
          isDesigner: commentUsers[index + 1].isDesigner
        },
        content: "Following this thread! Love the community here 💕",
        timestamp: "30s ago",
        likes: Math.floor(Math.random() * 5) + 1,
        dislikes: 0,
        replies: []
      }] : [])
    ] : [];

    // Occasionally add a GIF comment
    const isGif = index === 4 && Math.random() > 0.5;

    return {
      id: `comment-${postId}-${index}`,
      user: {
        id: user.id,
        name: user.username,
        avatar: user.avatar,
        isDesigner: user.isDesigner
      },
      content: isGif ? "" : commentTemplates[index % commentTemplates.length],
      timestamp: timestamps[index],
      likes: Math.floor(Math.random() * 50) + 5,
      dislikes: Math.floor(Math.random() * 5),
      replies,
      isGif,
      gifUrl: isGif ? "https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif" : undefined
    };
  });
};

export default function CommentSection({ postId, isVisible, onClose, onUserPress, postCreator }: CommentSectionProps) {
  if (!isVisible) return null;

  const comments = generatePostComments(postId);

  return (
    <UnifiedCommentSection
      onClose={onClose}
      title="Comments"
      subtitle={`${comments.length} comments`}
      initialComments={comments}
      showHeader={true}
      postCreator={postCreator}
      headerImage={postCreator?.avatar || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop"}
      containerStyle={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '75%',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        overflow: 'hidden',
        zIndex: 1000,
      }}
      blurIntensity={80}
      onUserPress={onUserPress}
    />
  );
}