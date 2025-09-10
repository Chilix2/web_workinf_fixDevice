import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '../constants/mockData';

// Types matching the Supabase schema
export interface StoryItem {
  id: string;
  media_url: string;
  media_type: 'image' | 'video';
  duration_ms: number;
  created_at: string;
  is_close_friends: boolean;
  views_count: number;
  thumbnail_url?: string;
  stickers?: any[];
  link_url?: string;
  link_title?: string;
  outfit_tags?: string[];
  product_links?: any[];
}

export interface StoryUser {
  user_id: string;
  username: string;
  avatar_url: string;
  full_name: string;
  story_count: number;
  ring_state: 'none' | 'unseen' | 'partial' | 'seen';
  is_muted: boolean;
  is_close_friend: boolean;
  latest_story_time: string;
  stories: StoryItem[];
  sort_priority: number;
}

export interface StorySettings {
  allow_replies: 'everyone' | 'following' | 'off';
  allow_sharing: boolean;
  save_to_gallery: boolean;
  hide_view_count: boolean;
}

export const useStories = () => {
  const [storyUsers, setStoryUsers] = useState<StoryUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch story bar data using the view
  const fetchStoryBarData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('story_bar_users')
        .select('*')
        .order('sort_priority')
        .order('latest_story_time', { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      // Transform data to match our component expectations
      const transformedData: StoryUser[] = (data || []).map(user => ({
        user_id: user.user_id,
        username: user.username,
        avatar_url: user.avatar_url,
        full_name: user.full_name,
        story_count: user.story_count,
        ring_state: user.ring_state,
        is_muted: user.is_muted,
        is_close_friend: user.is_close_friend,
        latest_story_time: user.latest_story_time,
        stories: [], // Will be populated when needed
        sort_priority: user.sort_priority,
      }));

      setStoryUsers(transformedData);
    } catch (err) {
      console.error('Error fetching story bar data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch stories');
    } finally {
      setLoading(false);
    }
  }, []);

  // Get stories for a specific user
  const getUserStories = useCallback(async (userId: string): Promise<StoryItem[]> => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .select(`
          id,
          media_url,
          media_type,
          duration_ms,
          created_at,
          is_close_friends,
          views_count,
          thumbnail_url,
          stickers,
          link_url,
          link_title,
          outfit_tags,
          product_links
        `)
        .eq('user_id', userId)
        .eq('is_deleted', false)
        .eq('is_highlight', false)
        .gt('expires_at', new Date().toISOString())
        .order('story_order')
        .order('created_at');

      if (error) throw error;

      return data || [];
    } catch (err) {
      console.error('Error fetching user stories:', err);
      return [];
    }
  }, []);

  // Record a story view
  const recordView = useCallback(async (storyId: string, durationMs?: number) => {
    try {
      const { error } = await supabase.rpc('record_story_view', {
        p_story_id: storyId,
        p_duration_ms: durationMs
      });

      if (error) throw error;

      // Refresh story bar data to update ring states
      await fetchStoryBarData();
    } catch (err) {
      console.error('Error recording story view:', err);
    }
  }, [fetchStoryBarData]);

  // Get ring state for a user
  const getRingState = useCallback(async (userId: string): Promise<string> => {
    try {
      const { data, error } = await supabase.rpc('get_story_ring_state', {
        p_user_id: userId
      });

      if (error) throw error;
      return data || 'none';
    } catch (err) {
      console.error('Error getting ring state:', err);
      return 'none';
    }
  }, []);

  // Create a new story
  const createStory = useCallback(async (storyData: {
    media_url: string;
    media_type: 'image' | 'video';
    duration_ms?: number;
    thumbnail_url?: string;
    visibility?: 'public' | 'followers' | 'close_friends';
    stickers?: any[];
    link_url?: string;
    link_title?: string;
    outfit_tags?: string[];
    product_links?: any[];
  }) => {
    try {
      const { data, error } = await supabase
        .from('stories')
        .insert([{
          ...storyData,
          duration_ms: storyData.duration_ms || 5000,
          visibility: storyData.visibility || 'followers',
          is_close_friends: storyData.visibility === 'close_friends',
        }])
        .select()
        .single();

      if (error) throw error;

      // Refresh story bar data
      await fetchStoryBarData();

      return data;
    } catch (err) {
      console.error('Error creating story:', err);
      throw err;
    }
  }, [fetchStoryBarData]);

  // Get user's story settings
  const getStorySettings = useCallback(async (): Promise<StorySettings | null> => {
    try {
      const { data, error } = await supabase
        .from('story_settings')
        .select('*')
        .single();

      if (error && error.code !== 'PGRST116') { // Not found is OK
        throw error;
      }

      return data || {
        allow_replies: 'everyone',
        allow_sharing: true,
        save_to_gallery: false,
        hide_view_count: false,
      };
    } catch (err) {
      console.error('Error fetching story settings:', err);
      return null;
    }
  }, []);

  // Update story settings
  const updateStorySettings = useCallback(async (settings: Partial<StorySettings>) => {
    try {
      const { error } = await supabase
        .from('story_settings')
        .upsert([settings], { onConflict: 'user_id' });

      if (error) throw error;
    } catch (err) {
      console.error('Error updating story settings:', err);
      throw err;
    }
  }, []);

  // Add/remove close friend
  const toggleCloseFriend = useCallback(async (friendId: string, isCloseFriend: boolean) => {
    try {
      if (isCloseFriend) {
        const { error } = await supabase
          .from('story_close_friends')
          .insert([{ friend_id: friendId }]);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('story_close_friends')
          .delete()
          .eq('friend_id', friendId);

        if (error) throw error;
      }

      // Refresh story bar data
      await fetchStoryBarData();
    } catch (err) {
      console.error('Error toggling close friend:', err);
      throw err;
    }
  }, [fetchStoryBarData]);

  // Mute/unmute user stories
  const toggleMuteUser = useCallback(async (userId: string, isMuted: boolean) => {
    try {
      if (isMuted) {
        const { error } = await supabase
          .from('story_mutes')
          .insert([{ muted_user_id: userId }]);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('story_mutes')
          .delete()
          .eq('muted_user_id', userId);

        if (error) throw error;
      }

      // Refresh story bar data
      await fetchStoryBarData();
    } catch (err) {
      console.error('Error toggling mute user:', err);
      throw err;
    }
  }, [fetchStoryBarData]);

  // Hide story from user
  const toggleHideFromUser = useCallback(async (userId: string, isHidden: boolean) => {
    try {
      if (isHidden) {
        const { error } = await supabase
          .from('story_hides')
          .insert([{ hidden_from_id: userId }]);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('story_hides')
          .delete()
          .eq('hidden_from_id', userId);

        if (error) throw error;
      }
    } catch (err) {
      console.error('Error toggling hide from user:', err);
      throw err;
    }
  }, []);

  // Send story reaction
  const sendReaction = useCallback(async (storyId: string, emoji: string) => {
    try {
      const { error } = await supabase
        .from('story_reactions')
        .upsert([{ story_id: storyId, emoji }], { onConflict: 'story_id,user_id' });

      if (error) throw error;
    } catch (err) {
      console.error('Error sending reaction:', err);
      throw err;
    }
  }, []);

  // Send story reply
  const sendReply = useCallback(async (storyId: string, message: string) => {
    try {
      const { error } = await supabase
        .from('story_replies')
        .insert([{ story_id: storyId, message }]);

      if (error) throw error;
    } catch (err) {
      console.error('Error sending reply:', err);
      throw err;
    }
  }, []);

  // Convert StoryUser to User format for compatibility
  const convertToUser = useCallback((storyUser: StoryUser): User => {
    return {
      id: storyUser.user_id,
      username: storyUser.username,
      name: storyUser.full_name || storyUser.username,
      avatar: storyUser.avatar_url,
      bio: '',
      quote: '',
      followerCount: 0,
      followingCount: 0,
      postCount: 0,
      isCurrentUser: false, // Will be determined by auth context
      isDesigner: storyUser.username.toLowerCase().includes('designer') || 
                  storyUser.username.toLowerCase().includes('brand'),
      dcPoints: 0,
      impressions: 0,
      isAd: false,
    };
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchStoryBarData();
  }, [fetchStoryBarData]);

  // Set up real-time subscriptions
  useEffect(() => {
    const channel = supabase
      .channel('stories-changes')
      .on('postgres_changes', 
        { event: '*', schema: 'public', table: 'stories' },
        () => {
          fetchStoryBarData();
        }
      )
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'story_views' },
        () => {
          fetchStoryBarData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchStoryBarData]);

  return {
    storyUsers,
    loading,
    error,
    fetchStoryBarData,
    getUserStories,
    recordView,
    getRingState,
    createStory,
    getStorySettings,
    updateStorySettings,
    toggleCloseFriend,
    toggleMuteUser,
    toggleHideFromUser,
    sendReaction,
    sendReply,
    convertToUser,
  };
};
