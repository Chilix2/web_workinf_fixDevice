import React, { useMemo, useState, useEffect } from 'react';
import { Modal } from 'react-native';
import { useUIStore } from '../../store/ui';
import UnifiedCommentSection from './UnifiedCommentSection';
import OverlaySheet from '../overlays/OverlaySheet';
import { getPosts, Post } from '../../lib/data-provider';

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

  // Get post data based on activePostId
  const { postCreator, postImage } = useMemo(() => {
    if (!activePostId || posts.length === 0) {
      return { postCreator: undefined, postImage: undefined };
    }

    const post = posts.find(p => p.id === activePostId);
    
    if (!post) {
      return { postCreator: undefined, postImage: undefined };
    }

    return {
      postCreator: {
        id: post.userId,
        username: post.username,
        avatar: post.avatar,
        isDesigner: false
      },
      postImage: post.imageUrl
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
          postId={activePostId}
          isVisible={isVisible}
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
