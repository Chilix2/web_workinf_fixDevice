import { useCallback, useState } from 'react';
import { Post } from '../constants/mockData';

export function usePostNavigation() {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPostViewerFullscreen, setIsPostViewerFullscreen] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [profileUserId, setProfileUserId] = useState<string | null>(null);

  const viewPost = useCallback((post: Post | null) => {
    setSelectedPost(post);
    setIsFullScreen(Boolean(post));
  }, []);

  const closePost = useCallback(() => {
    setIsFullScreen(false);
    setSelectedPost(null);
  }, []);

  const setPostViewerFullscreen = useCallback((isFullscreen: boolean) => {
    setIsPostViewerFullscreen(isFullscreen);
  }, []);

  const viewUserProfile = useCallback((userId: string) => {
    setProfileUserId(userId);
    setShowUserProfile(true);
  }, []);

  const closeUserProfile = useCallback(() => {
    setShowUserProfile(false);
    setProfileUserId(null);
  }, []);

  return {
    selectedPost,
    isFullScreen,
    isPostViewerFullscreen,
    showUserProfile,
    profileUserId,
    viewPost,
    closePost,
    setPostViewerFullscreen,
    viewUserProfile,
    closeUserProfile,
  };
}