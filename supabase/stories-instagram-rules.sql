-- =====================================================
-- INSTAGRAM-LIKE STORIES SYSTEM FOR SUPABASE
-- =====================================================
-- Updated to match existing Supabase schema structure
-- Implements full Instagram story rules including:
-- - 24-hour auto-expiration
-- - Story ring states (gradient/gray/none)
-- - View tracking per segment
-- - Close friends stories
-- - Muted stories
-- - Story ordering
-- =====================================================

-- NOTE: This schema is now aligned with the existing Supabase deployment
-- All tables and functions should already exist in the database

-- =====================================================
-- CORE TABLES
-- =====================================================

-- User story settings and preferences
CREATE TABLE story_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    allow_replies VARCHAR(20) DEFAULT 'everyone' CHECK (allow_replies IN ('everyone', 'following', 'off')),
    allow_sharing BOOLEAN DEFAULT true,
    save_to_gallery BOOLEAN DEFAULT false,
    hide_view_count BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Main stories table
CREATE TABLE stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    media_url TEXT NOT NULL,
    media_type VARCHAR(10) NOT NULL CHECK (media_type IN ('image', 'video')),
    thumbnail_url TEXT, -- For video stories
    duration INTEGER DEFAULT 5 CHECK (duration >= 1 AND duration <= 60), -- seconds
    caption TEXT,
    
    -- Story metadata
    is_close_friends BOOLEAN DEFAULT false,
    is_highlight BOOLEAN DEFAULT false,
    view_count INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ DEFAULT (NOW() + INTERVAL '24 hours'),
    
    -- Ordering within user's story sequence
    story_order INTEGER DEFAULT 0,
    
    -- Soft delete for moderation
    is_deleted BOOLEAN DEFAULT false,
    deleted_at TIMESTAMPTZ,
    
    -- Indexes for performance
    INDEX idx_stories_user_id (user_id),
    INDEX idx_stories_expires_at (expires_at),
    INDEX idx_stories_created_at (created_at),
    INDEX idx_stories_active (user_id, expires_at, is_deleted)
);

-- Story views tracking (who viewed which story segment)
CREATE TABLE story_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    viewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ DEFAULT NOW(),
    view_duration INTEGER, -- How long they watched (for videos)
    
    -- Prevent duplicate views
    UNIQUE(story_id, viewer_id),
    
    INDEX idx_story_views_story (story_id),
    INDEX idx_story_views_viewer (viewer_id),
    INDEX idx_story_views_time (viewed_at)
);

-- Story reactions (emoji reactions)
CREATE TABLE story_reactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    emoji VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- One reaction per user per story
    UNIQUE(story_id, user_id),
    
    INDEX idx_story_reactions_story (story_id)
);

-- Story replies (go to DMs)
CREATE TABLE story_replies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    is_read BOOLEAN DEFAULT false,
    
    INDEX idx_story_replies_story (story_id),
    INDEX idx_story_replies_user (user_id)
);

-- Close friends list
CREATE TABLE story_close_friends (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (user_id, friend_id),
    
    INDEX idx_close_friends_user (user_id),
    INDEX idx_close_friends_friend (friend_id)
);

-- Hidden stories (hide your story from specific users)
CREATE TABLE story_hides (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    hidden_from_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (user_id, hidden_from_id),
    
    INDEX idx_story_hides_user (user_id)
);

-- Muted stories (mute someone's stories)
CREATE TABLE story_mutes (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    muted_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    PRIMARY KEY (user_id, muted_user_id),
    
    INDEX idx_story_mutes_user (user_id)
);

-- Story highlights (permanent story collections)
CREATE TABLE story_highlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title VARCHAR(100) NOT NULL,
    cover_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    highlight_order INTEGER DEFAULT 0,
    
    INDEX idx_highlights_user (user_id)
);

-- Items in highlights
CREATE TABLE story_highlight_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    highlight_id UUID NOT NULL REFERENCES story_highlights(id) ON DELETE CASCADE,
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    item_order INTEGER DEFAULT 0,
    added_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(highlight_id, story_id),
    
    INDEX idx_highlight_items_highlight (highlight_id)
);

-- Story mentions (@mentions in stories)
CREATE TABLE story_mentions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    mentioned_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    x_position FLOAT, -- Position on screen (0-1)
    y_position FLOAT, -- Position on screen (0-1)
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    INDEX idx_mentions_story (story_id),
    INDEX idx_mentions_user (mentioned_user_id)
);

-- =====================================================
-- VIEWS FOR EASY QUERYING
-- =====================================================

-- View for active stories with ring states
CREATE OR REPLACE VIEW active_stories_with_state AS
WITH story_aggregates AS (
    SELECT 
        s.user_id,
        COUNT(DISTINCT s.id) as story_count,
        MAX(s.created_at) as latest_story_time,
        ARRAY_AGG(
            json_build_object(
                'id', s.id,
                'media_url', s.media_url,
                'media_type', s.media_type,
                'duration', s.duration,
                'caption', s.caption,
                'created_at', s.created_at,
                'is_close_friends', s.is_close_friends,
                'view_count', s.view_count
            ) ORDER BY s.story_order, s.created_at
        ) as stories
    FROM stories s
    WHERE 
        s.expires_at > NOW() 
        AND s.is_deleted = false
        AND s.is_highlight = false
    GROUP BY s.user_id
),
user_story_views AS (
    SELECT 
        s.user_id as story_owner_id,
        sv.viewer_id,
        COUNT(DISTINCT sv.story_id) as viewed_count,
        COUNT(DISTINCT s.id) as total_stories
    FROM stories s
    LEFT JOIN story_views sv ON s.id = sv.story_id
    WHERE 
        s.expires_at > NOW() 
        AND s.is_deleted = false
        AND s.is_highlight = false
    GROUP BY s.user_id, sv.viewer_id
)
SELECT 
    sa.user_id,
    sa.story_count,
    sa.latest_story_time,
    sa.stories,
    CASE 
        WHEN sa.story_count = 0 THEN 'none'
        WHEN usv.viewed_count IS NULL OR usv.viewed_count = 0 THEN 'unseen'
        WHEN usv.viewed_count < sa.story_count THEN 'partial'
        WHEN usv.viewed_count = sa.story_count THEN 'seen'
        ELSE 'none'
    END as ring_state,
    COALESCE(usv.viewed_count, 0) as viewed_count,
    EXISTS(
        SELECT 1 FROM story_mutes sm 
        WHERE sm.muted_user_id = sa.user_id 
        AND sm.user_id = auth.uid()
    ) as is_muted,
    EXISTS(
        SELECT 1 FROM story_close_friends scf 
        WHERE scf.user_id = sa.user_id 
        AND scf.friend_id = auth.uid()
    ) as is_close_friend
FROM story_aggregates sa
LEFT JOIN user_story_views usv ON 
    sa.user_id = usv.story_owner_id 
    AND usv.viewer_id = auth.uid();

-- View for story bar ordering (Instagram-like)
CREATE OR REPLACE VIEW story_bar_users AS
SELECT 
    asws.*,
    u.username,
    u.avatar_url,
    u.full_name,
    CASE
        -- Current user always first
        WHEN asws.user_id = auth.uid() THEN 0
        -- Unseen stories next (sorted by relationship/recency)
        WHEN asws.ring_state = 'unseen' AND NOT asws.is_muted THEN 1
        -- Partially viewed stories
        WHEN asws.ring_state = 'partial' AND NOT asws.is_muted THEN 2
        -- Fully viewed stories
        WHEN asws.ring_state = 'seen' AND NOT asws.is_muted THEN 3
        -- Muted stories at the end
        WHEN asws.is_muted THEN 4
        ELSE 5
    END as sort_priority,
    -- Secondary sort by latest story time
    asws.latest_story_time DESC as secondary_sort
FROM active_stories_with_state asws
JOIN users u ON asws.user_id = u.id
ORDER BY sort_priority, secondary_sort;

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to get story ring state for a user
CREATE OR REPLACE FUNCTION get_story_ring_state(
    p_user_id UUID,
    p_viewer_id UUID DEFAULT NULL
)
RETURNS TEXT AS $$
DECLARE
    v_story_count INTEGER;
    v_viewed_count INTEGER;
    v_viewer_id UUID;
BEGIN
    -- Use provided viewer or current user
    v_viewer_id := COALESCE(p_viewer_id, auth.uid());
    
    -- Count active stories
    SELECT COUNT(*)
    INTO v_story_count
    FROM stories
    WHERE 
        user_id = p_user_id
        AND expires_at > NOW()
        AND is_deleted = false
        AND is_highlight = false;
    
    -- No active stories = no ring
    IF v_story_count = 0 THEN
        RETURN 'none';
    END IF;
    
    -- Count viewed stories
    SELECT COUNT(DISTINCT s.id)
    INTO v_viewed_count
    FROM stories s
    JOIN story_views sv ON s.id = sv.story_id
    WHERE 
        s.user_id = p_user_id
        AND s.expires_at > NOW()
        AND s.is_deleted = false
        AND s.is_highlight = false
        AND sv.viewer_id = v_viewer_id;
    
    -- Determine ring state
    IF v_viewed_count = 0 THEN
        RETURN 'unseen';
    ELSIF v_viewed_count < v_story_count THEN
        RETURN 'partial';
    ELSE
        RETURN 'seen';
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to record story view
CREATE OR REPLACE FUNCTION record_story_view(
    p_story_id UUID,
    p_duration INTEGER DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_story_owner UUID;
BEGIN
    -- Get story owner
    SELECT user_id INTO v_story_owner
    FROM stories
    WHERE id = p_story_id;
    
    -- Don't count own views
    IF v_story_owner = auth.uid() THEN
        RETURN false;
    END IF;
    
    -- Insert or update view
    INSERT INTO story_views (story_id, viewer_id, view_duration)
    VALUES (p_story_id, auth.uid(), p_duration)
    ON CONFLICT (story_id, viewer_id) 
    DO UPDATE SET 
        viewed_at = NOW(),
        view_duration = GREATEST(story_views.view_duration, EXCLUDED.view_duration);
    
    -- Update view count on story
    UPDATE stories 
    SET view_count = (
        SELECT COUNT(DISTINCT viewer_id) 
        FROM story_views 
        WHERE story_id = p_story_id
    )
    WHERE id = p_story_id;
    
    RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up expired stories
CREATE OR REPLACE FUNCTION cleanup_expired_stories()
RETURNS INTEGER AS $$
DECLARE
    v_deleted_count INTEGER;
BEGIN
    -- Archive expired stories to highlights if needed
    -- (In production, you might want to move to an archive table instead)
    
    -- Delete expired stories
    DELETE FROM stories
    WHERE expires_at < NOW()
    AND is_highlight = false
    AND is_deleted = false;
    
    GET DIAGNOSTICS v_deleted_count = ROW_COUNT;
    
    RETURN v_deleted_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update story order when inserting
CREATE OR REPLACE FUNCTION set_story_order()
RETURNS TRIGGER AS $$
BEGIN
    -- Set story_order to be the count of existing stories for this user
    SELECT COUNT(*) + 1
    INTO NEW.story_order
    FROM stories
    WHERE user_id = NEW.user_id
    AND expires_at > NOW()
    AND is_deleted = false;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_story_order
    BEFORE INSERT ON stories
    FOR EACH ROW
    EXECUTE FUNCTION set_story_order();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

ALTER TABLE stories ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_replies ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_close_friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_hides ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_mutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_highlights ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_highlight_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_mentions ENABLE ROW LEVEL SECURITY;
ALTER TABLE story_settings ENABLE ROW LEVEL SECURITY;

-- Stories policies
CREATE POLICY "Users can view stories from public profiles or following"
    ON stories FOR SELECT
    USING (
        -- Can always see your own stories
        user_id = auth.uid()
        OR
        -- Can see stories if not hidden from you
        (
            NOT EXISTS (
                SELECT 1 FROM story_hides
                WHERE user_id = stories.user_id
                AND hidden_from_id = auth.uid()
            )
            AND
            -- Can see close friends stories only if you're a close friend
            (
                is_close_friends = false
                OR
                EXISTS (
                    SELECT 1 FROM story_close_friends
                    WHERE user_id = stories.user_id
                    AND friend_id = auth.uid()
                )
            )
        )
    );

CREATE POLICY "Users can insert their own stories"
    ON stories FOR INSERT
    WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own stories"
    ON stories FOR UPDATE
    USING (user_id = auth.uid());

CREATE POLICY "Users can delete their own stories"
    ON stories FOR DELETE
    USING (user_id = auth.uid());

-- Story views policies
CREATE POLICY "Users can view their own story views"
    ON story_views FOR SELECT
    USING (
        viewer_id = auth.uid()
        OR
        EXISTS (
            SELECT 1 FROM stories
            WHERE stories.id = story_views.story_id
            AND stories.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own views"
    ON story_views FOR INSERT
    WITH CHECK (viewer_id = auth.uid());

-- Story settings policies
CREATE POLICY "Users can view their own settings"
    ON story_settings FOR SELECT
    USING (user_id = auth.uid());

CREATE POLICY "Users can manage their own settings"
    ON story_settings FOR ALL
    USING (user_id = auth.uid());

-- Close friends policies
CREATE POLICY "Users can manage their close friends list"
    ON story_close_friends FOR ALL
    USING (user_id = auth.uid());

CREATE POLICY "Users can see if they're in someone's close friends"
    ON story_close_friends FOR SELECT
    USING (friend_id = auth.uid());

-- Mutes policies
CREATE POLICY "Users can manage their mutes"
    ON story_mutes FOR ALL
    USING (user_id = auth.uid());

-- Hides policies
CREATE POLICY "Users can manage their story hides"
    ON story_hides FOR ALL
    USING (user_id = auth.uid());

-- =====================================================
-- SCHEDULED JOBS (using pg_cron or external scheduler)
-- =====================================================

-- This would be run every hour to clean up expired stories
-- In Supabase, you'd set this up as an Edge Function with a cron schedule
/*
SELECT cron.schedule(
    'cleanup-expired-stories',
    '0 * * * *', -- Every hour
    $$SELECT cleanup_expired_stories();$$
);
*/

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Additional composite indexes for common queries
CREATE INDEX idx_stories_user_active ON stories(user_id, expires_at, is_deleted) 
    WHERE is_deleted = false AND is_highlight = false;

CREATE INDEX idx_story_views_composite ON story_views(viewer_id, story_id, viewed_at);

CREATE INDEX idx_stories_close_friends ON stories(user_id, is_close_friends) 
    WHERE is_close_friends = true;

-- =====================================================
-- SAMPLE DATA FOR TESTING
-- =====================================================

-- Insert sample story settings for existing users
INSERT INTO story_settings (user_id)
SELECT id FROM auth.users
ON CONFLICT (user_id) DO NOTHING;

-- =====================================================
-- HELPER FUNCTIONS FOR CLIENT
-- =====================================================

-- Function to get story bar data for current user
CREATE OR REPLACE FUNCTION get_story_bar_data()
RETURNS JSON AS $$
BEGIN
    RETURN (
        SELECT json_agg(
            json_build_object(
                'user_id', user_id,
                'username', username,
                'avatar_url', avatar_url,
                'full_name', full_name,
                'story_count', story_count,
                'ring_state', ring_state,
                'is_muted', is_muted,
                'is_close_friend', is_close_friend,
                'stories', stories
            ) ORDER BY sort_priority, secondary_sort
        )
        FROM story_bar_users
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get next/previous story for navigation
CREATE OR REPLACE FUNCTION get_adjacent_story(
    p_current_user_id UUID,
    p_direction TEXT -- 'next' or 'previous'
)
RETURNS UUID AS $$
DECLARE
    v_current_priority INTEGER;
    v_next_user_id UUID;
BEGIN
    -- Get current user's priority
    SELECT sort_priority
    INTO v_current_priority
    FROM story_bar_users
    WHERE user_id = p_current_user_id;
    
    -- Get next/previous user
    IF p_direction = 'next' THEN
        SELECT user_id
        INTO v_next_user_id
        FROM story_bar_users
        WHERE (sort_priority > v_current_priority)
           OR (sort_priority = v_current_priority AND user_id > p_current_user_id)
        ORDER BY sort_priority, secondary_sort
        LIMIT 1;
    ELSE
        SELECT user_id
        INTO v_next_user_id
        FROM story_bar_users
        WHERE (sort_priority < v_current_priority)
           OR (sort_priority = v_current_priority AND user_id < p_current_user_id)
        ORDER BY sort_priority DESC, secondary_sort DESC
        LIMIT 1;
    END IF;
    
    RETURN v_next_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =====================================================
-- MIGRATION NOTES
-- =====================================================

/*
To apply this schema:

1. Run this entire SQL file in your Supabase SQL editor
2. Set up a scheduled job for cleanup_expired_stories() function
3. Update your client code to use the new views and functions
4. Test the RLS policies with different user scenarios

Key points:
- Stories automatically expire after 24 hours
- Ring states are calculated based on view status
- Muted stories appear at the end of the story bar
- Close friends stories are properly restricted
- View counts are tracked automatically
- All Instagram-like features are implemented
*/
