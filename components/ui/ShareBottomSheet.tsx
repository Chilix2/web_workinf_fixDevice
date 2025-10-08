import React, { useMemo, useState, useEffect } from 'react';
import { Modal } from 'react-native';
import { useUIStore } from '../../store/ui';
import ShareActionSheet from './ShareActionSheet';
import OverlaySheet from '../overlays/OverlaySheet';
import { getPosts, Post } from '../../lib/data-provider';
import { getAllSearchFeedItems } from '../../constants/mockSearchData';
import { generateDesignerSpotlightFeed } from '../../utils/designerSpotlightGenerator';
import { getUserById } from '../../constants/mockData';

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
    if (!activePostId) {
      return undefined;
    }

    // First try to find in home feed posts
    if (posts.length > 0) {
      const homePost = posts.find(p => p.id === activePostId);
      if (homePost) {
        return homePost;
      }
    }

    // If not found in home feed, try search feed data
    try {
      const searchItems = getAllSearchFeedItems();
      const spotlightItems = generateDesignerSpotlightFeed(50);
      const allItems = [...searchItems, ...spotlightItems];
      
      const searchItem = allItems.find(item => item.id === activePostId);
      if (searchItem) {
        // Convert SearchFeedItem to Post format
        const user = getUserById(searchItem.userId || 'user1');
        const compatiblePost: Post = {
          id: searchItem.id,
          userId: searchItem.userId || user.id,
          username: searchItem.username || user.name,
          avatar: user.avatar || user.profilePicture || '',
          imageUrl: searchItem.imageUrl,
          caption: searchItem.title || 'Amazing design!',
          upvotes: searchItem.upvotes || searchItem.likes || 0,
          downvotes: searchItem.downvotes || 0,
          commentCount: searchItem.commentCount || 0,
          shares: searchItem.shares || 0,
          createdAt: new Date().toISOString(),
          isMustHave: false,
          isStory: false,
          isLiked: searchItem.isLiked || false,
          isDisliked: searchItem.isDisliked || false,
          mediaType: searchItem.mediaType || 'image'
        };
        
        console.log('📤 ShareBottomSheet: Found search item, converted to Post:', compatiblePost);
        return compatiblePost;
      }
    } catch (error) {
      console.error('Error loading search feed data for share:', error);
    }

    return undefined;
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
