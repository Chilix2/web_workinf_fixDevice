-- =====================================================
-- 08-SUPER-VOTES.SQL
-- =====================================================
-- Super Votes System: Advanced voting, AI recommendations, and Pinterest-style features
-- Dependencies: 01-core-users.sql (profiles table), 02-social-features.sql (posts table)
-- Run Order: 8th (last - after all other modules)

-- Enable vector extension for AI embeddings
CREATE EXTENSION IF NOT EXISTS "vector";

-- =====================================================
-- TABLES
-- =====================================================

-- Super votes (triple-tap enhanced likes)
CREATE TABLE IF NOT EXISTS public.super_votes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Vote target
  post_id UUID, -- Will reference posts table when available
  product_id UUID, -- Will reference products table when available
  story_id UUID, -- Will reference stories table when available
  
  -- Vote details
  vote_intensity INTEGER CHECK (vote_intensity >= 1 AND vote_intensity <= 5) DEFAULT 3,
  vote_reason TEXT, -- Optional reason for the super vote
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure only one target per vote
  CONSTRAINT one_target_per_vote CHECK (
    (post_id IS NOT NULL AND product_id IS NULL AND story_id IS NULL) OR
    (post_id IS NULL AND product_id IS NOT NULL AND story_id IS NULL) OR
    (post_id IS NULL AND product_id IS NULL AND story_id IS NOT NULL)
  ),
  
  -- Unique constraint per user per target
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, product_id),
  UNIQUE(user_id, story_id)
);

-- Vote sequences (tracking tap patterns for super votes)
CREATE TABLE IF NOT EXISTS public.vote_sequences (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('post', 'product', 'story')),
  item_id UUID NOT NULL,
  
  -- Tap sequence data
  tap_timestamps TIMESTAMPTZ[] NOT NULL, -- Array of tap times
  tap_intervals INTEGER[], -- Milliseconds between taps
  final_action TEXT CHECK (final_action IN ('like', 'super_vote', 'abandoned')),
  
  -- Context
  session_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User taste profiles (Pinterest-style algorithm base)
CREATE TABLE IF NOT EXISTS public.user_taste_profiles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Style preferences (learned from behavior)
  style_vector VECTOR(512), -- AI embedding of user's style preferences
  color_preferences JSONB DEFAULT '{}', -- Color hex codes with weights
  brand_preferences JSONB DEFAULT '{}', -- Brand names with affinity scores
  category_preferences JSONB DEFAULT '{}', -- Clothing categories with scores
  price_range_preferences JSONB DEFAULT '{}', -- Price brackets with preferences
  
  -- Behavioral patterns
  engagement_patterns JSONB DEFAULT '{}', -- When/how they engage
  session_patterns JSONB DEFAULT '{}', -- Usage patterns
  conversion_likelihood DECIMAL(3,2) DEFAULT 0.5, -- Likelihood to purchase
  
  -- Demographic clustering
  style_cluster_id INTEGER, -- Which style cluster they belong to
  behavior_cluster_id INTEGER, -- Which behavior cluster they belong to
  
  -- Freshness
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  confidence_score DECIMAL(3,2) DEFAULT 0.1, -- How confident we are in this profile
  
  UNIQUE(user_id)
);

-- Item features for recommendation algorithm
CREATE TABLE IF NOT EXISTS public.item_features (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  item_type TEXT NOT NULL CHECK (item_type IN ('post', 'product', 'story')),
  item_id UUID NOT NULL,
  
  -- Content features
  content_vector VECTOR(512), -- AI embedding of content
  tags TEXT[], -- Extracted tags
  colors TEXT[], -- Dominant colors
  style_category TEXT, -- Fashion style category
  brand TEXT, -- Brand if applicable
  
  -- Engagement features
  popularity_score DECIMAL(5,4) DEFAULT 0, -- Overall popularity
  viral_coefficient DECIMAL(5,4) DEFAULT 0, -- How viral this content is
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(item_type, item_id)
);

-- Interaction events (detailed user behavior tracking)
CREATE TABLE IF NOT EXISTS public.interaction_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Event details
  event_type TEXT NOT NULL CHECK (event_type IN ('view', 'like', 'super_vote', 'save', 'share', 'comment', 'purchase')),
  item_type TEXT NOT NULL CHECK (item_type IN ('post', 'product', 'story')),
  item_id UUID NOT NULL,
  
  -- Context
  session_id UUID,
  duration_ms INTEGER, -- How long they engaged
  scroll_position INTEGER, -- Where in feed they were
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Search events (tracking search behavior)
CREATE TABLE IF NOT EXISTS public.search_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Search details
  query TEXT NOT NULL,
  search_type TEXT CHECK (search_type IN ('text', 'visual', 'filter')),
  filters JSONB DEFAULT '{}', -- Applied filters
  
  -- Results
  results_count INTEGER,
  clicked_results JSONB DEFAULT '[]', -- Which results they clicked
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Recommendation experiments (A/B testing)
CREATE TABLE IF NOT EXISTS public.recommendation_experiments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  experiment_name TEXT NOT NULL,
  description TEXT,
  
  -- Experiment details
  algorithm_type TEXT CHECK (algorithm_type IN ('collaborative', 'content', 'hybrid', 'random')),
  parameters JSONB DEFAULT '{}', -- Algorithm parameters
  
  -- Traffic allocation
  traffic_percentage DECIMAL(5,2) DEFAULT 10.0, -- Percentage of users to include
  
  -- Status
  status TEXT CHECK (status IN ('active', 'paused', 'completed')) DEFAULT 'active',
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User experiment assignments
CREATE TABLE IF NOT EXISTS public.user_experiment_assignments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  experiment_id UUID NOT NULL REFERENCES public.recommendation_experiments(id) ON DELETE CASCADE,
  
  -- Assignment details
  variant TEXT NOT NULL, -- Which variant they got
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, experiment_id)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to record super vote
CREATE OR REPLACE FUNCTION record_super_vote(
  target_user_id UUID,
  target_post_id UUID DEFAULT NULL,
  target_product_id UUID DEFAULT NULL,
  target_story_id UUID DEFAULT NULL,
  vote_intensity INTEGER DEFAULT 3,
  vote_reason TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  vote_id UUID;
BEGIN
  INSERT INTO super_votes (
    user_id,
    post_id,
    product_id,
    story_id,
    vote_intensity,
    vote_reason
  )
  VALUES (
    target_user_id,
    target_post_id,
    target_product_id,
    target_story_id,
    vote_intensity,
    vote_reason
  )
  RETURNING id INTO vote_id;
  
  -- Update related stats
  IF target_post_id IS NOT NULL THEN
    UPDATE posts SET likes_count = likes_count + 3 WHERE id = target_post_id;
  ELSIF target_product_id IS NOT NULL THEN
    UPDATE products SET likes_count = likes_count + 3 WHERE id = target_product_id;
  END IF;
  
  RETURN vote_id;
END;
$$ LANGUAGE plpgsql;

-- Function to get personalized recommendations
CREATE OR REPLACE FUNCTION get_personalized_recommendations(
  user_id UUID,
  limit_count INTEGER DEFAULT 20,
  item_type TEXT DEFAULT 'post'
)
RETURNS TABLE (
  item_id UUID,
  item_type TEXT,
  score DECIMAL(5,4)
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    if.item_id,
    if.item_type,
    COALESCE(
      -- Content-based similarity
      (utp.style_vector <=> if.content_vector) * 0.4 +
      -- Popularity boost
      if.popularity_score * 0.3 +
      -- Viral coefficient
      if.viral_coefficient * 0.2 +
      -- Random factor for exploration
      random() * 0.1,
      0
    ) as score
  FROM item_features if
  CROSS JOIN user_taste_profiles utp
  WHERE utp.user_id = get_personalized_recommendations.user_id
    AND if.item_type = get_personalized_recommendations.item_type
    AND if.item_id NOT IN (
      -- Exclude items user has already interacted with
      SELECT DISTINCT item_id 
      FROM interaction_events ie
      WHERE ie.user_id = get_personalized_recommendations.user_id
        AND ie.item_type = get_personalized_recommendations.item_type
    )
  ORDER BY score DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to update user taste profile
CREATE OR REPLACE FUNCTION update_user_taste_profile(target_user_id UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO user_taste_profiles (
    user_id,
    color_preferences,
    brand_preferences,
    category_preferences,
    price_range_preferences,
    engagement_patterns,
    conversion_likelihood,
    last_updated,
    confidence_score
  )
  SELECT 
    target_user_id,
    -- Aggregate color preferences from interactions
    (SELECT jsonb_object_agg(color, count) FROM (
      SELECT unnest(colors) as color, COUNT(*) as count
      FROM item_features if
      JOIN interaction_events ie ON if.item_id = ie.item_id AND if.item_type = ie.item_type
      WHERE ie.user_id = target_user_id AND ie.event_type IN ('like', 'super_vote', 'save')
      GROUP BY unnest(colors)
    ) color_counts),
    
    -- Aggregate brand preferences
    (SELECT jsonb_object_agg(brand, count) FROM (
      SELECT brand, COUNT(*) as count
      FROM item_features if
      JOIN interaction_events ie ON if.item_id = ie.item_id AND if.item_type = ie.item_type
      WHERE ie.user_id = target_user_id AND ie.event_type IN ('like', 'super_vote', 'save')
        AND brand IS NOT NULL
      GROUP BY brand
    ) brand_counts),
    
    -- Aggregate category preferences
    (SELECT jsonb_object_agg(style_category, count) FROM (
      SELECT style_category, COUNT(*) as count
      FROM item_features if
      JOIN interaction_events ie ON if.item_id = ie.item_id AND if.item_type = ie.item_type
      WHERE ie.user_id = target_user_id AND ie.event_type IN ('like', 'super_vote', 'save')
        AND style_category IS NOT NULL
      GROUP BY style_category
    ) category_counts),
    
    -- Price range preferences (simplified)
    '{"low": 0.3, "medium": 0.5, "high": 0.2}'::jsonb,
    
    -- Engagement patterns (simplified)
    '{"peak_hours": ["18:00", "20:00"], "session_duration": 1800}'::jsonb,
    
    -- Conversion likelihood based on purchase history
    CASE 
      WHEN EXISTS (SELECT 1 FROM orders WHERE user_id = target_user_id) THEN 0.7
      ELSE 0.3
    END,
    
    NOW(),
    
    -- Confidence score based on interaction count
    LEAST(
      (SELECT COUNT(*) FROM interaction_events WHERE user_id = target_user_id) / 100.0,
      1.0
    )
  ON CONFLICT (user_id) DO UPDATE SET
    color_preferences = EXCLUDED.color_preferences,
    brand_preferences = EXCLUDED.brand_preferences,
    category_preferences = EXCLUDED.category_preferences,
    price_range_preferences = EXCLUDED.price_range_preferences,
    engagement_patterns = EXCLUDED.engagement_patterns,
    conversion_likelihood = EXCLUDED.conversion_likelihood,
    last_updated = NOW(),
    confidence_score = EXCLUDED.confidence_score;
END;
$$ LANGUAGE plpgsql;

-- Function to record interaction event
CREATE OR REPLACE FUNCTION record_interaction(
  event_type TEXT,
  item_type TEXT,
  item_id UUID,
  duration_ms INTEGER DEFAULT NULL,
  scroll_position INTEGER DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  event_id UUID;
  current_user_id UUID;
  session_id UUID;
BEGIN
  current_user_id := auth.uid();
  session_id := gen_random_uuid(); -- Simplified session ID
  
  INSERT INTO interaction_events (
    user_id,
    event_type,
    item_type,
    item_id,
    session_id,
    duration_ms,
    scroll_position
  )
  VALUES (
    current_user_id,
    event_type,
    item_type,
    item_id,
    session_id,
    duration_ms,
    scroll_position
  )
  RETURNING id INTO event_id;
  
  -- Update user taste profile periodically
  IF random() < 0.1 THEN -- 10% chance to update taste profile
    PERFORM update_user_taste_profile(current_user_id);
  END IF;
  
  RETURN event_id;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update super vote stats
CREATE OR REPLACE FUNCTION update_super_vote_stats()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_TABLE_NAME = 'super_votes' THEN
    IF NEW.post_id IS NOT NULL THEN
      UPDATE posts SET likes_count = likes_count + 3 WHERE id = NEW.post_id;
    ELSIF NEW.product_id IS NOT NULL THEN
      UPDATE products SET likes_count = likes_count + 3 WHERE id = NEW.product_id;
    END IF;
    
    -- Update daily metrics
    INSERT INTO daily_metrics (date, total_super_votes)
    VALUES (CURRENT_DATE, 1)
    ON CONFLICT (date) DO UPDATE SET
      total_super_votes = daily_metrics.total_super_votes + 1;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_super_vote_stats_trigger
  AFTER INSERT ON super_votes
  FOR EACH ROW EXECUTE FUNCTION update_super_vote_stats();

-- Trigger to update item features when content changes
CREATE OR REPLACE FUNCTION update_item_features()
RETURNS TRIGGER AS $$
BEGIN
  -- This would be called when posts/products/stories are updated
  -- For now, we'll just return the new record
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update timestamps
CREATE TRIGGER update_item_features_updated_at
  BEFORE UPDATE ON item_features
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_recommendation_experiments_updated_at
  BEFORE UPDATE ON recommendation_experiments
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INDEXES
-- =====================================================

-- Super votes indexes
CREATE INDEX IF NOT EXISTS idx_super_votes_user_id ON super_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_super_votes_post_id ON super_votes(post_id);
CREATE INDEX IF NOT EXISTS idx_super_votes_product_id ON super_votes(product_id);
CREATE INDEX IF NOT EXISTS idx_super_votes_story_id ON super_votes(story_id);
CREATE INDEX IF NOT EXISTS idx_super_votes_created_at ON super_votes(created_at DESC);

-- Vote sequences indexes
CREATE INDEX IF NOT EXISTS idx_vote_sequences_user_id ON vote_sequences(user_id);
CREATE INDEX IF NOT EXISTS idx_vote_sequences_item ON vote_sequences(item_type, item_id);

-- User taste profiles indexes
CREATE INDEX IF NOT EXISTS idx_user_taste_profiles_user_id ON user_taste_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_taste_profiles_confidence ON user_taste_profiles(confidence_score DESC);

-- Item features indexes
CREATE INDEX IF NOT EXISTS idx_item_features_type_id ON item_features(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_item_features_popularity ON item_features(popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_item_features_vector ON item_features USING ivfflat (content_vector vector_cosine_ops);

-- Interaction events indexes
CREATE INDEX IF NOT EXISTS idx_interaction_events_user_item ON interaction_events(user_id, item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_interaction_events_created_at ON interaction_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interaction_events_type ON interaction_events(event_type);

-- Search events indexes
CREATE INDEX IF NOT EXISTS idx_search_events_user_id ON search_events(user_id);
CREATE INDEX IF NOT EXISTS idx_search_events_query ON search_events USING gin(to_tsvector('english', query));

-- Experiment indexes
CREATE INDEX IF NOT EXISTS idx_user_experiment_assignments_user_id ON user_experiment_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_experiment_assignments_experiment_id ON user_experiment_assignments(experiment_id);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE super_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vote_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_taste_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaction_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendation_experiments ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_experiment_assignments ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- SUPER VOTES RLS POLICIES
-- =====================================================

-- Anyone can view super votes (for transparency)
CREATE POLICY "Anyone can view super votes"
  ON super_votes FOR SELECT
  USING (true);

-- Users can create super votes
CREATE POLICY "Users can create super votes"
  ON super_votes FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Users can update their own super votes
CREATE POLICY "Users can update own super votes"
  ON super_votes FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own super votes
CREATE POLICY "Users can delete own super votes"
  ON super_votes FOR DELETE
  USING (user_id = auth.uid());

-- =====================================================
-- VOTE SEQUENCES RLS POLICIES
-- =====================================================

-- Users can view their own vote sequences
CREATE POLICY "Users can view own vote sequences"
  ON vote_sequences FOR SELECT
  USING (user_id = auth.uid());

-- Users can create vote sequences
CREATE POLICY "Users can create vote sequences"
  ON vote_sequences FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can view all vote sequences
CREATE POLICY "Admins can view all vote sequences"
  ON vote_sequences FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- USER TASTE PROFILES RLS POLICIES
-- =====================================================

-- Users can view their own taste profile
CREATE POLICY "Users can view own taste profile"
  ON user_taste_profiles FOR SELECT
  USING (user_id = auth.uid());

-- Users can update their own taste profile
CREATE POLICY "Users can update own taste profile"
  ON user_taste_profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Admins can view all taste profiles
CREATE POLICY "Admins can view all taste profiles"
  ON user_taste_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- ITEM FEATURES RLS POLICIES
-- =====================================================

-- Anyone can view item features (public data)
CREATE POLICY "Anyone can view item features"
  ON item_features FOR SELECT
  USING (true);

-- Admins can manage item features
CREATE POLICY "Admins can manage item features"
  ON item_features FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- INTERACTION EVENTS RLS POLICIES
-- =====================================================

-- Users can view their own interaction events
CREATE POLICY "Users can view own interaction events"
  ON interaction_events FOR SELECT
  USING (user_id = auth.uid());

-- Users can create interaction events
CREATE POLICY "Users can create interaction events"
  ON interaction_events FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can view all interaction events
CREATE POLICY "Admins can view all interaction events"
  ON interaction_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- SEARCH EVENTS RLS POLICIES
-- =====================================================

-- Users can view their own search events
CREATE POLICY "Users can view own search events"
  ON search_events FOR SELECT
  USING (user_id = auth.uid());

-- Users can create search events
CREATE POLICY "Users can create search events"
  ON search_events FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can view all search events
CREATE POLICY "Admins can view all search events"
  ON search_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- EXPERIMENT RLS POLICIES
-- =====================================================

-- Admins can manage experiments
CREATE POLICY "Admins can manage experiments"
  ON recommendation_experiments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- Users can view their own experiment assignments
CREATE POLICY "Users can view own experiment assignments"
  ON user_experiment_assignments FOR SELECT
  USING (user_id = auth.uid());

-- Admins can manage experiment assignments
CREATE POLICY "Admins can manage experiment assignments"
  ON user_experiment_assignments FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- VIEWS FOR RECOMMENDATIONS
-- =====================================================

-- View for trending items (super voted)
CREATE OR REPLACE VIEW trending_items AS
SELECT 
  CASE 
    WHEN sv.post_id IS NOT NULL THEN 'post'
    WHEN sv.product_id IS NOT NULL THEN 'product'
    WHEN sv.story_id IS NOT NULL THEN 'story'
  END as item_type,
  COALESCE(sv.post_id, sv.product_id, sv.story_id) as item_id,
  COUNT(*) as super_vote_count,
  AVG(sv.vote_intensity) as avg_intensity
FROM super_votes sv
WHERE sv.created_at >= NOW() - INTERVAL '7 days'
GROUP BY sv.post_id, sv.product_id, sv.story_id
ORDER BY super_vote_count DESC, avg_intensity DESC;

-- View for user similarity (for collaborative filtering)
CREATE OR REPLACE VIEW user_similarity AS
SELECT 
  u1.user_id as user1_id,
  u2.user_id as user2_id,
  -- Calculate similarity based on taste profiles
  COALESCE(
    (u1.style_vector <=> u2.style_vector) * 0.6 +
    (u1.confidence_score + u2.confidence_score) / 2 * 0.4,
    0
  ) as similarity_score
FROM user_taste_profiles u1
CROSS JOIN user_taste_profiles u2
WHERE u1.user_id < u2.user_id -- Avoid duplicate pairs
  AND u1.confidence_score > 0.3
  AND u2.confidence_score > 0.3
ORDER BY similarity_score DESC;

