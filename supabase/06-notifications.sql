-- =====================================================
-- 06-NOTIFICATIONS.SQL
-- =====================================================
-- Notifications System: Push notifications, challenges, and user alerts
-- Dependencies: 01-core-users.sql (profiles table)
-- Run Order: 6th (after e-commerce)

-- =====================================================
-- TABLES
-- =====================================================

-- Notifications table
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Notification content
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT CHECK (notification_type IN ('like', 'comment', 'follow', 'mention', 'order', 'challenge', 'system', 'promotion')) NOT NULL,
  
  -- Related content
  related_user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  related_post_id UUID, -- Will reference posts table when available
  related_story_id UUID, -- Will reference stories table when available
  related_order_id UUID, -- Will reference orders table when available
  
  -- Action data
  action_url TEXT, -- Deep link to relevant screen
  action_data JSONB, -- Additional data for the action
  
  -- Status
  is_read BOOLEAN DEFAULT false,
  is_sent BOOLEAN DEFAULT false, -- For push notifications
  sent_at TIMESTAMPTZ,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

-- Challenges table (fashion challenges/contests)
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  creator_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Challenge details
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  theme TEXT,
  hashtag TEXT,
  
  -- Media
  banner_image_url TEXT,
  prize_image_url TEXT,
  
  -- Timing
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  voting_end_date TIMESTAMPTZ,
  
  -- Prizes
  prize_description TEXT,
  prize_value DECIMAL(10,2),
  winner_count INTEGER DEFAULT 1,
  
  -- Rules
  rules TEXT[],
  requirements JSONB, -- Specific requirements for entries
  
  -- Status
  status TEXT CHECK (status IN ('draft', 'active', 'voting', 'ended', 'cancelled')) DEFAULT 'draft',
  is_featured BOOLEAN DEFAULT false,
  
  -- Stats
  participants_count INTEGER DEFAULT 0,
  entries_count INTEGER DEFAULT 0,
  votes_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Challenge entries
CREATE TABLE IF NOT EXISTS public.challenge_entries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Entry content
  title TEXT NOT NULL,
  description TEXT,
  media_urls TEXT[] NOT NULL, -- Array of image/video URLs
  media_type TEXT CHECK (media_type IN ('image', 'video', 'carousel')) DEFAULT 'image',
  
  -- Entry details
  outfit_details JSONB, -- Clothing items, brands, etc.
  inspiration TEXT,
  
  -- Status
  status TEXT CHECK (status IN ('pending', 'approved', 'rejected', 'disqualified')) DEFAULT 'pending',
  rejection_reason TEXT,
  
  -- Stats
  votes_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(challenge_id, user_id)
);

-- Challenge votes
CREATE TABLE IF NOT EXISTS public.challenge_votes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  entry_id UUID NOT NULL REFERENCES public.challenge_entries(id) ON DELETE CASCADE,
  voter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Vote details
  score INTEGER CHECK (score >= 1 AND score <= 10), -- Optional scoring
  comment TEXT, -- Optional comment with vote
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(entry_id, voter_id)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to create notification
CREATE OR REPLACE FUNCTION create_notification(
  target_user_id UUID,
  notification_title TEXT,
  notification_message TEXT,
  notification_type TEXT,
  related_user_id UUID DEFAULT NULL,
  related_post_id UUID DEFAULT NULL,
  related_story_id UUID DEFAULT NULL,
  related_order_id UUID DEFAULT NULL,
  action_url TEXT DEFAULT NULL,
  action_data JSONB DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  notification_id UUID;
BEGIN
  INSERT INTO notifications (
    user_id,
    title,
    message,
    notification_type,
    related_user_id,
    related_post_id,
    related_story_id,
    related_order_id,
    action_url,
    action_data
  )
  VALUES (
    target_user_id,
    notification_title,
    notification_message,
    notification_type,
    related_user_id,
    related_post_id,
    related_story_id,
    related_order_id,
    action_url,
    action_data
  )
  RETURNING id INTO notification_id;
  
  RETURN notification_id;
END;
$$ LANGUAGE plpgsql;

-- Function to mark notifications as read
CREATE OR REPLACE FUNCTION mark_notifications_read(user_id UUID, notification_ids UUID[] DEFAULT NULL)
RETURNS void AS $$
BEGIN
  IF notification_ids IS NULL THEN
    -- Mark all notifications as read
    UPDATE notifications 
    SET is_read = true, read_at = NOW()
    WHERE notifications.user_id = mark_notifications_read.user_id
      AND is_read = false;
  ELSE
    -- Mark specific notifications as read
    UPDATE notifications 
    SET is_read = true, read_at = NOW()
    WHERE notifications.user_id = mark_notifications_read.user_id
      AND id = ANY(notification_ids)
      AND is_read = false;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Function to get unread notification count
CREATE OR REPLACE FUNCTION get_unread_notification_count(user_id UUID)
RETURNS INTEGER AS $$
DECLARE
  count INTEGER;
BEGIN
  SELECT COUNT(*)
  INTO count
  FROM notifications
  WHERE notifications.user_id = get_unread_notification_count.user_id
    AND is_read = false;
  
  RETURN count;
END;
$$ LANGUAGE plpgsql;

-- Function to update challenge stats
CREATE OR REPLACE FUNCTION update_challenge_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'challenge_entries' THEN
    IF TG_OP = 'INSERT' THEN
      UPDATE challenges 
      SET participants_count = participants_count + 1,
          entries_count = entries_count + 1
      WHERE id = NEW.challenge_id;
    ELSIF TG_OP = 'DELETE' THEN
      UPDATE challenges 
      SET participants_count = participants_count - 1,
          entries_count = entries_count - 1
      WHERE id = OLD.challenge_id;
    END IF;
  ELSIF TG_TABLE_NAME = 'challenge_votes' THEN
    IF TG_OP = 'INSERT' THEN
      UPDATE challenge_entries 
      SET votes_count = votes_count + 1
      WHERE id = NEW.entry_id;
      
      UPDATE challenges 
      SET votes_count = votes_count + 1
      WHERE id = (
        SELECT challenge_id 
        FROM challenge_entries 
        WHERE id = NEW.entry_id
      );
    ELSIF TG_OP = 'DELETE' THEN
      UPDATE challenge_entries 
      SET votes_count = votes_count - 1
      WHERE id = OLD.entry_id;
      
      UPDATE challenges 
      SET votes_count = votes_count - 1
      WHERE id = (
        SELECT challenge_id 
        FROM challenge_entries 
        WHERE id = OLD.entry_id
      );
    END IF;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update challenge stats
CREATE TRIGGER update_challenge_stats_trigger
  AFTER INSERT OR DELETE ON challenge_entries
  FOR EACH ROW EXECUTE FUNCTION update_challenge_stats();

CREATE TRIGGER update_challenge_vote_stats_trigger
  AFTER INSERT OR DELETE ON challenge_votes
  FOR EACH ROW EXECUTE FUNCTION update_challenge_stats();

-- Trigger to update timestamps
CREATE TRIGGER update_challenges_updated_at
  BEFORE UPDATE ON challenges
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_challenge_entries_updated_at
  BEFORE UPDATE ON challenge_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INDEXES
-- =====================================================

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(notification_type);

-- Challenges indexes
CREATE INDEX IF NOT EXISTS idx_challenges_creator_id ON challenges(creator_id);
CREATE INDEX IF NOT EXISTS idx_challenges_status ON challenges(status);
CREATE INDEX IF NOT EXISTS idx_challenges_end_date ON challenges(end_date);
CREATE INDEX IF NOT EXISTS idx_challenges_created_at ON challenges(created_at DESC);

-- Challenge entries indexes
CREATE INDEX IF NOT EXISTS idx_challenge_entries_challenge_id ON challenge_entries(challenge_id);
CREATE INDEX IF NOT EXISTS idx_challenge_entries_user_id ON challenge_entries(user_id);
CREATE INDEX IF NOT EXISTS idx_challenge_entries_status ON challenge_entries(status);
CREATE INDEX IF NOT EXISTS idx_challenge_entries_votes_count ON challenge_entries(votes_count DESC);

-- Challenge votes indexes
CREATE INDEX IF NOT EXISTS idx_challenge_votes_entry_id ON challenge_votes(entry_id);
CREATE INDEX IF NOT EXISTS idx_challenge_votes_voter_id ON challenge_votes(voter_id);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE challenge_votes ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- NOTIFICATIONS RLS POLICIES
-- =====================================================

-- Users can view their own notifications
CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT
  USING (user_id = auth.uid());

-- Users can create notifications for themselves
CREATE POLICY "Users can create own notifications"
  ON notifications FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own notifications
CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own notifications
CREATE POLICY "Users can delete own notifications"
  ON notifications FOR DELETE
  USING (user_id = auth.uid());

-- =====================================================
-- CHALLENGES RLS POLICIES
-- =====================================================

-- Anyone can view active challenges
CREATE POLICY "Anyone can view active challenges"
  ON challenges FOR SELECT
  USING (status IN ('active', 'voting', 'ended'));

-- Users can view their own challenges
CREATE POLICY "Users can view own challenges"
  ON challenges FOR SELECT
  USING (creator_id = auth.uid());

-- Users can create challenges
CREATE POLICY "Users can create challenges"
  ON challenges FOR INSERT
  WITH CHECK (creator_id = auth.uid());

-- Users can update their own challenges
CREATE POLICY "Users can update own challenges"
  ON challenges FOR UPDATE
  USING (creator_id = auth.uid())
  WITH CHECK (creator_id = auth.uid());

-- Users can delete their own challenges
CREATE POLICY "Users can delete own challenges"
  ON challenges FOR DELETE
  USING (creator_id = auth.uid());

-- =====================================================
-- CHALLENGE ENTRIES RLS POLICIES
-- =====================================================

-- Anyone can view approved entries for active challenges
CREATE POLICY "Anyone can view approved entries"
  ON challenge_entries FOR SELECT
  USING (
    status = 'approved' AND
    EXISTS (
      SELECT 1 FROM challenges c
      WHERE c.id = challenge_entries.challenge_id
        AND c.status IN ('active', 'voting', 'ended')
    )
  );

-- Users can view their own entries
CREATE POLICY "Users can view own entries"
  ON challenge_entries FOR SELECT
  USING (user_id = auth.uid());

-- Challenge creators can view all entries for their challenges
CREATE POLICY "Challenge creators can view all entries"
  ON challenge_entries FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM challenges c
      WHERE c.id = challenge_entries.challenge_id
        AND c.creator_id = auth.uid()
    )
  );

-- Users can create entries for active challenges
CREATE POLICY "Users can create entries"
  ON challenge_entries FOR INSERT
  WITH CHECK (
    user_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM challenges c
      WHERE c.id = challenge_entries.challenge_id
        AND c.status = 'active'
    )
  );

-- Users can update their own entries
CREATE POLICY "Users can update own entries"
  ON challenge_entries FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own entries
CREATE POLICY "Users can delete own entries"
  ON challenge_entries FOR DELETE
  USING (user_id = auth.uid());

-- Challenge creators can update entries for their challenges
CREATE POLICY "Challenge creators can update entries"
  ON challenge_entries FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM challenges c
      WHERE c.id = challenge_entries.challenge_id
        AND c.creator_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM challenges c
      WHERE c.id = challenge_entries.challenge_id
        AND c.creator_id = auth.uid()
    )
  );

-- =====================================================
-- CHALLENGE VOTES RLS POLICIES
-- =====================================================

-- Anyone can view votes for approved entries
CREATE POLICY "Anyone can view votes for approved entries"
  ON challenge_votes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM challenge_entries ce
      WHERE ce.id = challenge_votes.entry_id
        AND ce.status = 'approved'
    )
  );

-- Users can view their own votes
CREATE POLICY "Users can view own votes"
  ON challenge_votes FOR SELECT
  USING (voter_id = auth.uid());

-- Users can vote on approved entries in voting challenges
CREATE POLICY "Users can vote on approved entries"
  ON challenge_votes FOR INSERT
  WITH CHECK (
    voter_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM challenge_entries ce
      JOIN challenges c ON ce.challenge_id = c.id
      WHERE ce.id = challenge_votes.entry_id
        AND ce.status = 'approved'
        AND c.status = 'voting'
    )
  );

-- Users can update their own votes
CREATE POLICY "Users can update own votes"
  ON challenge_votes FOR UPDATE
  USING (voter_id = auth.uid())
  WITH CHECK (voter_id = auth.uid());

-- Users can delete their own votes
CREATE POLICY "Users can delete own votes"
  ON challenge_votes FOR DELETE
  USING (voter_id = auth.uid());

-- =====================================================
-- STORAGE BUCKETS
-- =====================================================

-- Create challenges bucket for challenge media
INSERT INTO storage.buckets (id, name, public) 
VALUES ('challenges', 'challenges', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for challenges
CREATE POLICY "Challenge media is publicly accessible"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'challenges');

CREATE POLICY "Users can upload challenge media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'challenges' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update challenge media"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'challenges' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete challenge media"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'challenges' AND 
    auth.uid()::text = (storage.foldername(name))[1]
  );

