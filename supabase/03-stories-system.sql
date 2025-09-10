-- =====================================================
-- 03-STORIES-SYSTEM.SQL
-- =====================================================
-- Stories System: Instagram-style stories with viewer tracking
-- Dependencies: 01-core-users.sql (profiles table)
-- Run Order: 3rd (after social features)

-- =====================================================
-- TABLES
-- =====================================================

-- Stories table
CREATE TABLE IF NOT EXISTS public.stories (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Content
  media_url TEXT NOT NULL,
  media_type TEXT CHECK (media_type IN ('image', 'video')) NOT NULL,
  caption TEXT,
  link_url TEXT, -- For swipe-up links
  
  -- Metadata
  location TEXT,
  mentions UUID[], -- Array of mentioned user IDs
  hashtags TEXT[], -- Array of hashtags
  
  -- Visibility
  visibility TEXT CHECK (visibility IN ('public', 'followers', 'close_friends')) DEFAULT 'public',
  
  -- Timing
  expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Story views tracking
CREATE TABLE IF NOT EXISTS public.story_views (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  viewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  viewed_at TIMESTAMPTZ DEFAULT NOW(),
  view_duration_ms INTEGER, -- How long they viewed (for analytics)
  UNIQUE(story_id, viewer_id)
);

-- Story replies (DM responses)
CREATE TABLE IF NOT EXISTS public.story_replies (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  replier_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Story reactions (quick emoji responses)
CREATE TABLE IF NOT EXISTS public.story_reactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  story_id UUID NOT NULL REFERENCES public.stories(id) ON DELETE CASCADE,
  reactor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  emoji TEXT NOT NULL, -- Emoji character
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(story_id, reactor_id, emoji)
);

-- Story creator mutes (for users who mute specific creators)
CREATE TABLE IF NOT EXISTS public.story_creator_mutes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  muted BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, creator_id)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to clean up expired stories
CREATE OR REPLACE FUNCTION cleanup_expired_stories()
RETURNS void AS $$
BEGIN
  DELETE FROM stories WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to get user's story feed
CREATE OR REPLACE FUNCTION get_user_story_feed(user_id UUID)
RETURNS TABLE (
  creator_id UUID,
  creator_username TEXT,
  creator_avatar TEXT,
  story_id UUID,
  media_url TEXT,
  media_type TEXT,
  created_at TIMESTAMPTZ,
  is_viewed BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.user_id as creator_id,
    p.username as creator_username,
    p.avatar_url as creator_avatar,
    s.id as story_id,
    s.media_url,
    s.media_type,
    s.created_at,
    COALESCE(sv.viewer_id IS NOT NULL, false) as is_viewed
  FROM stories s
  JOIN profiles p ON s.user_id = p.id
  LEFT JOIN story_views sv ON s.id = sv.story_id AND sv.viewer_id = user_id
  WHERE s.expires_at > NOW()
    AND s.visibility = 'public'
    AND NOT EXISTS (
      SELECT 1 FROM story_creator_mutes scm 
      WHERE scm.user_id = user_id AND scm.creator_id = s.user_id AND scm.muted = true
    )
  ORDER BY s.created_at DESC;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update story view count
CREATE OR REPLACE FUNCTION update_story_view_count()
RETURNS TRIGGER AS $$
BEGIN
  -- This function can be extended to update story view counts
  -- For now, we just return the new record
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_story_views_trigger
  AFTER INSERT ON story_views
  FOR EACH ROW EXECUTE FUNCTION update_story_view_count();

-- =====================================================
-- INDEXES
-- =====================================================

-- Stories indexes
CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories(user_id);
CREATE INDEX IF NOT EXISTS idx_stories_created_at ON stories(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_stories_expires_at ON stories(expires_at);
CREATE INDEX IF NOT EXISTS idx_stories_visibility ON stories(visibility);

-- Story views indexes
CREATE INDEX IF NOT EXISTS idx_story_views_story_id ON story_views(story_id);
CREATE INDEX IF NOT EXISTS idx_story_views_viewer_id ON story_views(viewer_id);
CREATE INDEX IF NOT EXISTS idx_story_views_viewed_at ON story_views(viewed_at DESC);

-- Story replies indexes
CREATE INDEX IF NOT EXISTS idx_story_replies_story_id ON story_replies(story_id);
CREATE INDEX IF NOT EXISTS idx_story_replies_replier_id ON story_replies(replier_id);

-- Story reactions indexes
CREATE INDEX IF NOT EXISTS idx_story_reactions_story_id ON story_reactions(story_id);
CREATE INDEX IF NOT EXISTS idx_story_reactions_reactor_id ON story_reactions(reactor_id);

-- Story creator mutes indexes
CREATE INDEX IF NOT EXISTS idx_story_creator_mutes_user_id ON story_creator_mutes(user_id);
CREATE INDEX IF NOT EXISTS idx_story_creator_mutes_creator_id ON story_creator_mutes(creator_id);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_creator_mutes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- STORIES RLS POLICIES
-- =====================================================

-- View stories based on visibility
CREATE POLICY "Users can view accessible stories"
  ON stories FOR SELECT
  USING (
    visibility = 'public' OR
    user_id = auth.uid() OR
    (visibility = 'followers' AND EXISTS (
      SELECT 1 FROM follows 
      WHERE follower_id = auth.uid() 
      AND following_id = stories.user_id 
      AND status = 'accepted'
    ))
  );

-- Users can create their own stories
CREATE POLICY "Users can create own stories"
  ON stories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own stories
CREATE POLICY "Users can update own stories"
  ON stories FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own stories
CREATE POLICY "Users can delete own stories"
  ON stories FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- STORY VIEWS RLS POLICIES
-- =====================================================

-- Users can view story views (for analytics)
CREATE POLICY "Users can view story views"
  ON story_views FOR SELECT
  USING (true);

-- Users can create story views
CREATE POLICY "Users can create story views"
  ON story_views FOR INSERT
  WITH CHECK (auth.uid() = viewer_id);

-- Users can update their own story views
CREATE POLICY "Users can update own story views"
  ON story_views FOR UPDATE
  USING (auth.uid() = viewer_id)
  WITH CHECK (auth.uid() = viewer_id);

-- =====================================================
-- STORY REPLIES RLS POLICIES
-- =====================================================

-- Users can view replies on accessible stories
CREATE POLICY "Users can view story replies"
  ON story_replies FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM stories 
      WHERE stories.id = story_replies.story_id AND (
        stories.visibility = 'public' OR
        stories.user_id = auth.uid() OR
        (stories.visibility = 'followers' AND EXISTS (
          SELECT 1 FROM follows 
          WHERE follower_id = auth.uid() 
          AND following_id = stories.user_id 
          AND status = 'accepted'
        ))
      )
    )
  );

-- Users can reply to accessible stories
CREATE POLICY "Users can create story replies"
  ON story_replies FOR INSERT
  WITH CHECK (
    auth.uid() = replier_id AND
    EXISTS (
      SELECT 1 FROM stories 
      WHERE stories.id = story_replies.story_id AND (
        stories.visibility = 'public' OR
        stories.user_id = auth.uid() OR
        (stories.visibility = 'followers' AND EXISTS (
          SELECT 1 FROM follows 
          WHERE follower_id = auth.uid() 
          AND following_id = stories.user_id 
          AND status = 'accepted'
        ))
      )
    )
  );

-- Users can update their own replies
CREATE POLICY "Users can update own story replies"
  ON story_replies FOR UPDATE
  USING (auth.uid() = replier_id)
  WITH CHECK (auth.uid() = replier_id);

-- Users can delete their own replies
CREATE POLICY "Users can delete own story replies"
  ON story_replies FOR DELETE
  USING (auth.uid() = replier_id);

-- =====================================================
-- STORY REACTIONS RLS POLICIES
-- =====================================================

-- Users can view reactions on accessible stories
CREATE POLICY "Users can view story reactions"
  ON story_reactions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM stories 
      WHERE stories.id = story_reactions.story_id AND (
        stories.visibility = 'public' OR
        stories.user_id = auth.uid() OR
        (stories.visibility = 'followers' AND EXISTS (
          SELECT 1 FROM follows 
          WHERE follower_id = auth.uid() 
          AND following_id = stories.user_id 
          AND status = 'accepted'
        ))
      )
    )
  );

-- Users can react to accessible stories
CREATE POLICY "Users can create story reactions"
  ON story_reactions FOR INSERT
  WITH CHECK (
    auth.uid() = reactor_id AND
    EXISTS (
      SELECT 1 FROM stories 
      WHERE stories.id = story_reactions.story_id AND (
        stories.visibility = 'public' OR
        stories.user_id = auth.uid() OR
        (stories.visibility = 'followers' AND EXISTS (
          SELECT 1 FROM follows 
          WHERE follower_id = auth.uid() 
          AND following_id = stories.user_id 
          AND status = 'accepted'
        ))
      )
    )
  );

-- Users can update their own reactions
CREATE POLICY "Users can update own story reactions"
  ON story_reactions FOR UPDATE
  USING (auth.uid() = reactor_id)
  WITH CHECK (auth.uid() = reactor_id);

-- Users can delete their own reactions
CREATE POLICY "Users can delete own story reactions"
  ON story_reactions FOR DELETE
  USING (auth.uid() = reactor_id);

-- =====================================================
-- STORY CREATOR MUTES RLS POLICIES
-- =====================================================

-- Users can view their own mutes
CREATE POLICY "Users can view own story mutes"
  ON story_creator_mutes FOR SELECT
  USING (auth.uid() = user_id);

-- Users can mute creators
CREATE POLICY "Users can create story mutes"
  ON story_creator_mutes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update their own mutes
CREATE POLICY "Users can update own story mutes"
  ON story_creator_mutes FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete their own mutes
CREATE POLICY "Users can delete own story mutes"
  ON story_creator_mutes FOR DELETE
  USING (auth.uid() = user_id);

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create stories bucket for story media
INSERT INTO storage.buckets (id, name, public) 
VALUES ('stories', 'stories', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for stories
CREATE POLICY "Story media is accessible to authorized viewers"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'stories' AND
    EXISTS (
      SELECT 1 FROM stories 
      WHERE stories.media_url LIKE '%' || name || '%' AND (
        stories.visibility = 'public' OR
        stories.user_id = auth.uid() OR
        (stories.visibility = 'followers' AND EXISTS (
          SELECT 1 FROM follows 
          WHERE follower_id = auth.uid() 
          AND following_id = stories.user_id 
          AND status = 'accepted'
        ))
      )
    )
  );

CREATE POLICY "Users can upload their own story media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'stories' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their own story media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'stories' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their own story media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'stories' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

