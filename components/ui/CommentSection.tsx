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
  // Debug logging
  console.log('generatePostComments called with postId:', postId);
  console.log('Available users:', users?.length || 0);
  
  // Safety check for users array
  if (!users || users.length === 0) {
    console.error('No users available for comment generation');
    return [];
  }
  
  // Get a random selection of users (excluding current user)
  const commentUsers = users.slice(1).sort(() => 0.5 - Math.random()).slice(0, 8);
  console.log('Comment users selected:', commentUsers.length);
  
  // Special comments for postcard 3 (video fitting mirror post)
  const videoCommentTemplates = [
    "OMG this mirror moment video is EVERYTHING! ✨ The way you check the fit is so satisfying to watch 🪞",
    "I literally do this every morning! What's your secret to knowing when an outfit is THE one? 💫",
    "That confidence boost moment when everything just clicks! You can see it in your eyes 🔥",
    "Your fitting video gives me all the good vibes! 🌸 How do you stay so calm in fitting rooms?",
    "This is pure fashion gold! 🏆 Do you have any mirror check tips for us?",
    "The way you move in that outfit... pure confidence! This video hit different 💪",
    "Mirror moments that matter! When you know you found THE outfit 👗✨",
    "I need a tutorial on this! Your fitting room game is strong 🎯"
  ];
  
  const commentTemplates = [
    "This collection is absolutely stunning! The sustainable approach really shows in the quality of the fabrics. Can't wait to see more! 🌱✨",
    "Love the color palette! The way you've balanced earth tones with those vibrant accents is pure genius 🎨",
    "Where can I get this?! Need this entire look in my wardrobe ASAP 😍",
    "The craftsmanship is next level! Every detail is perfect 🔥",
    "This is giving major runway vibes! Obsessed with the silhouette 💯",
    "Absolutely in love with this aesthetic! The styling is impeccable 🤩",
    "The attention to detail is incredible. This is what fashion should be about! ✨",
    "Can we talk about how perfect this fit is? Absolutely nailed it! 👏",
    "Your style evolution is incredible! Each post gets better and better 📈✨",
    "The way you mix textures is so inspiring! Teaching us all how it's done 🎯",
    "This outfit is pure art! The composition and colors are chef's kiss 👨‍🍳💋",
    "I've been following your style journey and this is definitely a standout piece! 🌟",
    "The confidence you radiate in this look is everything! Own it! 💪✨",
    "This is why I love fashion - it's storytelling through clothing! 📖👗",
    "Your eye for detail is unmatched! Every element works perfectly together 🔍✨",
    "This look is going straight to my inspiration board! So good! 📌🔥"
  ];

  // Use video-specific comments for postcard 3
  const templates = postId === '3' ? videoCommentTemplates : commentTemplates;

  const timestamps = ["Just now", "2m ago", "5m ago", "15m ago", "30m ago", "1h ago", "2h ago", "3h ago", "4h ago", "5h ago"];

  // Generate comments based on post ID to match the comment counts in mock data
  const getCommentCount = (id: string) => {
    switch(id) {
      case '1': return 5; // commentCount: 45 in mock data
      case '2': return 5; // commentCount: 32 in mock data  
      case '3': return 8; // commentCount: 67 in mock data (video post)
      case '4': return 5; // commentCount: 28 in mock data
      case '5': return 5; // commentCount: 41 in mock data
      default: return 5;
    }
  };
  
  const commentCount = getCommentCount(postId);
  
  // If we don't have enough users, create fallback comments
  if (commentUsers.length === 0) {
    console.warn('No comment users available, creating fallback comments');
    const fallbackComments = [];
    for (let i = 0; i < Math.min(commentCount, 3); i++) {
      fallbackComments.push({
        id: `fallback-comment-${postId}-${i}`,
        user: {
          id: `fallback-user-${i}`,
          name: `User ${i + 1}`,
          avatar: `https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop`,
          isDesigner: false
        },
        content: commentTemplates[i % commentTemplates.length],
        timestamp: timestamps[i % timestamps.length],
        likes: Math.floor(Math.random() * 20) + 1,
        dislikes: Math.floor(Math.random() * 3),
        replies: []
      });
    }
    return fallbackComments;
  }
  
  const result = commentUsers.slice(0, commentCount).map((user, index) => {
    const hasReplies = postId === '3' ? (index === 1 || index === 3 || index === 5) : (index === 1 || index === 3);
    const replies = hasReplies ? [
      {
        id: `reply-${postId}-${index}-1`,
        user: {
          id: users[0].id,
          name: users[0].username,
          avatar: users[0].avatar,
          isDesigner: users[0].isDesigner
        },
        content: postId === '3' && index === 1 ? "Thank you! I love sharing these authentic fashion moments 💜✨" : 
                 postId === '3' ? "So glad you enjoyed the video! Mirror moments are the best 🪞💫" :
                 index === 1 ? "Thank you so much! Your support means everything 💜" : "I appreciate the feedback! 🙏",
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
        content: postId === '3' ? "Your confidence in this video is inspiring! Need more fitting room content 🔥" : "Following this thread! Love the community here 💕",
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
      content: isGif ? "" : templates[index % templates.length],
      timestamp: timestamps[index],
      likes: Math.floor(Math.random() * 50) + 5,
      dislikes: Math.floor(Math.random() * 5),
      replies,
      isGif,
      gifUrl: isGif ? "https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif" : undefined
    };
  });
  
  console.log('Generated comments for postId', postId, ':', result.length, 'comments');
  return result;
};

export default function CommentSection({ postId, isVisible, onClose, onUserPress, postCreator }: CommentSectionProps) {
  if (!isVisible) return null;

  const comments = generatePostComments(postId);
  
  // Debug logging to help identify issues
  console.log('CommentSection - postId:', postId, 'comments generated:', comments.length);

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