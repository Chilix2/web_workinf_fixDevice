import React, { useMemo, useState, useEffect } from 'react';
import { Modal } from 'react-native';
import { useUIStore } from '../../store/ui';
import UnifiedCommentSection from './UnifiedCommentSection';
import OverlaySheet from '../overlays/OverlaySheet';
import { getPosts, Post } from '../../lib/data-provider';
import { users } from '../../constants/mockData';

const CommentBottomSheet: React.FC = () => {
  const { overlay, activePostId, closeOverlay } = useUIStore();
  const [posts, setPosts] = useState<Post[]>([]);
  
  const isVisible = overlay === 'comments' && activePostId !== null;

  // Load posts data
  useEffect(() => {
    const loadPosts = async () => {
      try {
        const postsData = await getPosts();
        setPosts(postsData);
      } catch (error) {
        console.error('Failed to load posts:', error);
        setPosts([]);
      }
    };

    loadPosts();
  }, []);

  // Generate comments for the active post
  const generatePostComments = (postId: string) => {
    console.log('CommentBottomSheet - generatePostComments called with postId:', postId);
    console.log('Available users:', users?.length || 0);
    
    // Safety check for users array
    if (!users || users.length === 0) {
      console.error('No users available for comment generation');
      return [];
    }
    
    // Get a random selection of users (excluding current user)
    const commentUsers = users.slice(1).sort(() => 0.5 - Math.random()).slice(0, 8);
    console.log('Comment users selected:', commentUsers.length);
    
    const commentTemplates = [
      "This collection is absolutely stunning! The sustainable approach really shows in the quality of the fabrics. Can't wait to see more! 🌱✨",
      "I'm obsessed with this look! The way you styled it is perfection. Where can I get something similar? 😍",
      "Your content always inspires me to step out of my comfort zone. This outfit is giving me major confidence boost! 💪",
      "The attention to detail in this piece is incredible. You can really see the craftsmanship! 👌",
      "This is exactly what I needed to see today! Your style game is always on point 🔥"
    ];
    
    const timestamps = ["Just now", "2m ago", "5m ago", "15m ago", "30m ago", "1h ago", "2h ago", "3h ago"];
    
    // Generate comments based on post ID
    const getCommentCount = (id: string) => {
      switch(id) {
        case '1': return 5;
        case '2': return 5;  
        case '3': return 8; // video post
        case '4': return 5;
        case '5': return 5;
        default: return 5;
      }
    };
    
    const commentCount = getCommentCount(postId);
    
    return commentUsers.slice(0, commentCount).map((user, index) => ({
      id: `comment-${postId}-${index}`,
      user: {
        id: user.id,
        name: user.username,
        avatar: user.avatar,
        isDesigner: user.isDesigner || false
      },
      content: commentTemplates[index % commentTemplates.length],
      timestamp: timestamps[index % timestamps.length],
      likes: Math.floor(Math.random() * 20) + 1,
      dislikes: Math.floor(Math.random() * 3),
      replies: []
    }));
  };

  // Get post data and comments based on activePostId
  const { postCreator, postImage, comments } = useMemo(() => {
    if (!activePostId || posts.length === 0) {
      return { postCreator: undefined, postImage: undefined, comments: [] };
    }

    const post = posts.find(p => p.id === activePostId);
    
    if (!post) {
      return { postCreator: undefined, postImage: undefined, comments: [] };
    }

    const generatedComments = generatePostComments(activePostId);
    console.log('Generated comments for post', activePostId, ':', generatedComments.length);

    return {
      postCreator: {
        id: post.userId,
        username: post.username,
        avatar: post.avatar,
        isDesigner: false
      },
      postImage: post.imageUrl,
      comments: generatedComments
    };
  }, [activePostId, posts]);

  const handleClose = () => {
    closeOverlay();
  };

  if (!isVisible || !activePostId) {
    return null;
  }

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none" // We handle our own animations
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <OverlaySheet
        isVisible={isVisible}
        onClose={handleClose}
        blurIntensity={80}
        showGrabber={false} // UnifiedCommentSection has its own grabber
      >
        <UnifiedCommentSection
          initialComments={comments}
          onClose={handleClose}
          postCreator={postCreator}
          postImage={postImage}
          blurIntensity={80}
          showHeader={true}
        />
      </OverlaySheet>
    </Modal>
  );
};

export default CommentBottomSheet;
