import React, { useMemo, useState, useEffect } from 'react';
import { Modal } from 'react-native';
import { useUIStore } from '../../store/ui';
import ShareActionSheet from './ShareActionSheet';
import OverlaySheet from '../overlays/OverlaySheet';
import { getPosts, Post } from '../../lib/data-provider';

const ShareBottomSheet: React.FC = () => {
  const { overlay, activePostId, closeOverlay } = useUIStore();
  const [posts, setPosts] = useState<Post[]>([]);
  
  const isVisible = overlay === 'share' && activePostId !== null;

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
  const post = useMemo(() => {
    if (!activePostId || posts.length === 0) {
      return undefined;
    }

    return posts.find(p => p.id === activePostId);
  }, [activePostId, posts]);

  const handleClose = () => {
    closeOverlay();
  };

  if (!isVisible || !activePostId || !post) {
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
        showGrabber={true}
      >
        <ShareActionSheet
          isVisible={isVisible}
          onClose={handleClose}
          post={post}
        />
      </OverlaySheet>
    </Modal>
  );
};

export default ShareBottomSheet;
