-- =====================================================
-- SUPER VOTES & ADVANCED ANALYTICS EXTENSION
-- =====================================================
-- This extends the main schema with super voting, advanced analytics,
-- and Pinterest-style recommendation system

-- =====================================================
-- SUPER VOTES SYSTEM
-- =====================================================

-- Super votes table (3x tap = super vote)
CREATE TABLE IF NOT EXISTS public.super_votes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id UUID REFERENCES public.posts(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE CASCADE,
  story_id UUID REFERENCES public.stories(id) ON DELETE CASCADE,
  
  -- Super vote details
  tap_count INTEGER DEFAULT 3, -- How many taps triggered this
  intensity DECIMAL(3,2) DEFAULT 1.0, -- 1.0 = normal, up to 3.0 for super enthusiastic
  
  -- Context data for analytics
  session_id UUID,
  view_duration_ms INTEGER, -- How long they viewed before super voting
  scroll_position INTEGER, -- Where in feed they super voted
  time_to_vote_ms INTEGER, -- How quickly they decided to super vote
  
  -- Device/context info
  platform TEXT CHECK (platform IN ('ios', 'android', 'web')),
  device_type TEXT,
  screen_size TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- Ensure only one super vote per user per item
  UNIQUE(user_id, post_id),
  UNIQUE(user_id, product_id),
  UNIQUE(user_id, story_id),
  
  -- Must reference exactly one item
  CHECK (
    (post_id IS NOT NULL AND product_id IS NULL AND story_id IS NULL) OR
    (post_id IS NULL AND product_id IS NOT NULL AND story_id IS NULL) OR
    (post_id IS NULL AND product_id IS NULL AND story_id IS NOT NULL)
  )
);

-- Vote intensity tracking (for A/B testing different super vote thresholds)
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

-- =====================================================
-- ADVANCED ANALYTICS TABLES
-- =====================================================

-- User taste profile (Pinterest-style algorithm base)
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
  
  -- Visual features (extracted by AI)
  visual_embedding VECTOR(512), -- Visual similarity vector
  dominant_colors TEXT[], -- Main colors in the item
  style_tags TEXT[], -- AI-detected style tags
  
  -- Metadata features
  brand TEXT,
  category TEXT,
  subcategory TEXT,
  price DECIMAL(10,2),
  season TEXT,
  occasion TEXT,
  
  -- Engagement features
  engagement_score DECIMAL(5,2) DEFAULT 0.0, -- Overall engagement quality
  viral_coefficient DECIMAL(3,2) DEFAULT 1.0, -- How likely to be shared
  conversion_rate DECIMAL(3,2) DEFAULT 0.0, -- If product, conversion rate
  
  -- Quality scores
  image_quality_score DECIMAL(3,2) DEFAULT 0.5,
  content_quality_score DECIMAL(3,2) DEFAULT 0.5,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(item_type, item_id)
);

-- User-item interactions (for collaborative filtering)
CREATE TABLE IF NOT EXISTS public.interaction_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL CHECK (item_type IN ('post', 'product', 'story')),
  item_id UUID NOT NULL,
  
  -- Interaction details
  event_type TEXT NOT NULL CHECK (event_type IN (
    'view', 'like', 'super_vote', 'save', 'share', 'comment', 
    'click_product', 'add_to_cart', 'purchase', 'skip', 'hide'
  )),
  
  -- Interaction quality metrics
  view_duration_ms INTEGER,
  scroll_depth DECIMAL(3,2), -- How much of item was viewed (0.0 to 1.0)
  interaction_quality DECIMAL(3,2) DEFAULT 0.5, -- Overall interaction quality
  
  -- Context
  session_id UUID,
  feed_position INTEGER, -- Position in feed when interacted
  recommendation_source TEXT, -- How this item was recommended
  
  -- Device context
  platform TEXT CHECK (platform IN ('ios', 'android', 'web')),
  screen_size TEXT,
  connection_type TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Search queries and results (for search improvement)
CREATE TABLE IF NOT EXISTS public.search_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Search details
  query TEXT NOT NULL,
  query_type TEXT CHECK (query_type IN ('text', 'image', 'voice', 'filter')),
  filters_applied JSONB DEFAULT '{}',
  
  -- Results and engagement
  results_count INTEGER,
  clicked_results INTEGER[],
  result_positions_clicked INTEGER[],
  
  -- Search session
  session_id UUID,
  search_session_id UUID, -- Multiple searches in same session
  
  -- Success metrics
  found_what_looking_for BOOLEAN,
  session_conversion BOOLEAN DEFAULT false,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- A/B testing framework for recommendations
CREATE TABLE IF NOT EXISTS public.recommendation_experiments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  
  -- Experiment config
  algorithm_variant TEXT NOT NULL,
  config_params JSONB DEFAULT '{}',
  
  -- Targeting
  user_segments TEXT[], -- Which user segments to include
  traffic_allocation DECIMAL(3,2) DEFAULT 0.1, -- What % of users
  
  -- Status
  status TEXT CHECK (status IN ('draft', 'running', 'paused', 'completed')) DEFAULT 'draft',
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  
  -- Results tracking
  primary_metric TEXT, -- Main metric to optimize
  results JSONB DEFAULT '{}',
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- User experiment assignments
CREATE TABLE IF NOT EXISTS public.user_experiment_assignments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  experiment_id UUID NOT NULL REFERENCES public.recommendation_experiments(id) ON DELETE CASCADE,
  
  variant TEXT NOT NULL,
  assigned_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id, experiment_id)
);

-- =====================================================
-- BUSINESS INTELLIGENCE TABLES
-- =====================================================

-- Daily business metrics aggregation
CREATE TABLE IF NOT EXISTS public.daily_metrics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE NOT NULL,
  
  -- User metrics
  daily_active_users INTEGER DEFAULT 0,
  new_signups INTEGER DEFAULT 0,
  onboarding_completion_rate DECIMAL(3,2) DEFAULT 0.0,
  
  -- Engagement metrics
  total_posts INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  total_super_votes INTEGER DEFAULT 0,
  total_comments INTEGER DEFAULT 0,
  total_shares INTEGER DEFAULT 0,
  
  -- Content quality
  avg_engagement_rate DECIMAL(5,2) DEFAULT 0.0,
  viral_posts_count INTEGER DEFAULT 0,
  
  -- Business metrics
  total_revenue DECIMAL(12,2) DEFAULT 0.0,
  total_orders INTEGER DEFAULT 0,
  avg_order_value DECIMAL(8,2) DEFAULT 0.0,
  conversion_rate DECIMAL(3,2) DEFAULT 0.0,
  
  -- Search & discovery
  total_searches INTEGER DEFAULT 0,
  search_success_rate DECIMAL(3,2) DEFAULT 0.0,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(date)
);

-- Product performance tracking
CREATE TABLE IF NOT EXISTS public.product_performance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  
  -- Visibility metrics
  impressions INTEGER DEFAULT 0,
  reach INTEGER DEFAULT 0, -- Unique users who saw it
  
  -- Engagement metrics
  likes INTEGER DEFAULT 0,
  super_votes INTEGER DEFAULT 0,
  saves INTEGER DEFAULT 0,
  shares INTEGER DEFAULT 0,
  comments INTEGER DEFAULT 0,
  
  -- Business metrics
  clicks INTEGER DEFAULT 0,
  add_to_cart INTEGER DEFAULT 0,
  purchases INTEGER DEFAULT 0,
  revenue DECIMAL(10,2) DEFAULT 0.0,
  
  -- Quality metrics
  engagement_rate DECIMAL(5,2) DEFAULT 0.0,
  conversion_rate DECIMAL(3,2) DEFAULT 0.0,
  return_rate DECIMAL(3,2) DEFAULT 0.0,
  
  UNIQUE(product_id, date)
);

-- User lifetime value tracking
CREATE TABLE IF NOT EXISTS public.user_ltv (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Financial metrics
  total_spent DECIMAL(10,2) DEFAULT 0.0,
  total_orders INTEGER DEFAULT 0,
  avg_order_value DECIMAL(8,2) DEFAULT 0.0,
  predicted_ltv DECIMAL(10,2) DEFAULT 0.0,
  
  -- Engagement value
  content_created INTEGER DEFAULT 0,
  engagement_generated INTEGER DEFAULT 0, -- Likes/comments on their content
  referrals_made INTEGER DEFAULT 0,
  
  -- Segments
  value_segment TEXT CHECK (value_segment IN ('low', 'medium', 'high', 'vip')),
  churn_risk DECIMAL(3,2) DEFAULT 0.5,
  
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- =====================================================
-- RECOMMENDATION ALGORITHM VIEWS
-- =====================================================

-- User similarity view (for collaborative filtering)
CREATE OR REPLACE VIEW user_similarity AS
SELECT 
  u1.user_id as user1_id,
  u2.user_id as user2_id,
  -- Calculate similarity based on interactions
  COUNT(CASE WHEN u1.event_type = u2.event_type AND u1.item_id = u2.item_id THEN 1 END) as common_interactions,
  COUNT(u1.item_id) as total_interactions,
  -- Jaccard similarity
  COUNT(CASE WHEN u1.event_type = u2.event_type AND u1.item_id = u2.item_id THEN 1 END)::DECIMAL / 
  NULLIF(COUNT(DISTINCT u1.item_id) + COUNT(DISTINCT u2.item_id) - COUNT(CASE WHEN u1.item_id = u2.item_id THEN 1 END), 0) as similarity_score
FROM interaction_events u1
JOIN interaction_events u2 ON u1.user_id < u2.user_id
WHERE u1.event_type IN ('like', 'super_vote', 'save', 'purchase')
  AND u2.event_type IN ('like', 'super_vote', 'save', 'purchase')
GROUP BY u1.user_id, u2.user_id
HAVING COUNT(CASE WHEN u1.item_id = u2.item_id THEN 1 END) >= 3; -- At least 3 items in common

-- Trending items view
CREATE OR REPLACE VIEW trending_items AS
SELECT 
  item_type,
  item_id,
  COUNT(*) as total_interactions,
  COUNT(CASE WHEN event_type = 'super_vote' THEN 1 END) as super_votes,
  COUNT(CASE WHEN event_type = 'like' THEN 1 END) as likes,
  COUNT(CASE WHEN event_type = 'share' THEN 1 END) as shares,
  -- Trending score (weighted by recency and super votes)
  COUNT(*) * (1 + COUNT(CASE WHEN event_type = 'super_vote' THEN 1 END) * 2) * 
  (1 + EXTRACT(EPOCH FROM (NOW() - MAX(created_at))) / 3600) as trending_score
FROM interaction_events 
WHERE created_at >= NOW() - INTERVAL '24 hours'
  AND event_type IN ('like', 'super_vote', 'share', 'save')
GROUP BY item_type, item_id
HAVING COUNT(*) >= 3
ORDER BY trending_score DESC;

-- =====================================================
-- FUNCTIONS FOR RECOMMENDATIONS
-- =====================================================

-- Function to get personalized recommendations
CREATE OR REPLACE FUNCTION get_personalized_recommendations(
  target_user_id UUID,
  item_limit INTEGER DEFAULT 20
)
RETURNS TABLE (
  item_type TEXT,
  item_id UUID,
  recommendation_score DECIMAL,
  recommendation_reason TEXT
) AS $$
BEGIN
  RETURN QUERY
  WITH user_profile AS (
    SELECT style_vector, category_preferences, brand_preferences
    FROM user_taste_profiles 
    WHERE user_id = target_user_id
  ),
  similar_users AS (
    SELECT user2_id as similar_user_id, similarity_score
    FROM user_similarity 
    WHERE user1_id = target_user_id
    ORDER BY similarity_score DESC
    LIMIT 50
  ),
  collaborative_items AS (
    SELECT 
      ie.item_type,
      ie.item_id,
      AVG(su.similarity_score) * COUNT(*) as collab_score
    FROM similar_users su
    JOIN interaction_events ie ON su.similar_user_id = ie.user_id
    WHERE ie.event_type IN ('like', 'super_vote', 'save')
      AND ie.created_at >= NOW() - INTERVAL '30 days'
      AND NOT EXISTS (
        SELECT 1 FROM interaction_events existing 
        WHERE existing.user_id = target_user_id 
        AND existing.item_id = ie.item_id
      )
    GROUP BY ie.item_type, ie.item_id
  ),
  content_based_items AS (
    SELECT 
      if_table.item_type,
      if_table.item_id,
      if_table.engagement_score * 0.7 as content_score
    FROM item_features if_table
    WHERE if_table.created_at >= NOW() - INTERVAL '7 days'
  )
  
  -- Combine collaborative and content-based recommendations
  SELECT 
    COALESCE(c.item_type, cb.item_type) as item_type,
    COALESCE(c.item_id, cb.item_id) as item_id,
    (COALESCE(c.collab_score, 0) + COALESCE(cb.content_score, 0)) as recommendation_score,
    CASE 
      WHEN c.item_id IS NOT NULL AND cb.item_id IS NOT NULL THEN 'hybrid'
      WHEN c.item_id IS NOT NULL THEN 'collaborative'
      ELSE 'content_based'
    END as recommendation_reason
  FROM collaborative_items c
  FULL OUTER JOIN content_based_items cb ON c.item_id = cb.item_id
  ORDER BY recommendation_score DESC
  LIMIT item_limit;
END;
$$ LANGUAGE plpgsql;

-- Function to update user taste profile based on interactions
CREATE OR REPLACE FUNCTION update_user_taste_profile(target_user_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO user_taste_profiles (user_id, last_updated, confidence_score)
  VALUES (target_user_id, NOW(), 0.1)
  ON CONFLICT (user_id) DO UPDATE SET
    -- Update preferences based on recent interactions
    category_preferences = (
      SELECT jsonb_object_agg(category, interaction_count::decimal / total_interactions)
      FROM (
        SELECT 
          if_table.category,
          COUNT(*) as interaction_count,
          SUM(COUNT(*)) OVER () as total_interactions
        FROM interaction_events ie
        JOIN item_features if_table ON ie.item_id = if_table.item_id
        WHERE ie.user_id = target_user_id
          AND ie.event_type IN ('like', 'super_vote', 'save')
          AND ie.created_at >= NOW() - INTERVAL '90 days'
          AND if_table.category IS NOT NULL
        GROUP BY if_table.category
      ) cat_stats
    ),
    confidence_score = LEAST(1.0, 
      (SELECT COUNT(*)::decimal / 100 FROM interaction_events 
       WHERE user_id = target_user_id AND event_type IN ('like', 'super_vote', 'save'))
    ),
    last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS FOR ANALYTICS
-- =====================================================

-- Update super vote stats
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

-- Auto-update user taste profiles
CREATE OR REPLACE FUNCTION trigger_taste_profile_update()
RETURNS TRIGGER AS $$
BEGIN
  -- Update taste profile asynchronously (in a real app, this would be queued)
  IF NEW.event_type IN ('like', 'super_vote', 'save', 'purchase') THEN
    PERFORM update_user_taste_profile(NEW.user_id);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_taste_profile_trigger
  AFTER INSERT ON interaction_events
  FOR EACH ROW EXECUTE FUNCTION trigger_taste_profile_update();

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Super votes indexes
CREATE INDEX idx_super_votes_user_id ON super_votes(user_id);
CREATE INDEX idx_super_votes_post_id ON super_votes(post_id);
CREATE INDEX idx_super_votes_product_id ON super_votes(product_id);
CREATE INDEX idx_super_votes_created_at ON super_votes(created_at DESC);

-- Analytics indexes
CREATE INDEX idx_interaction_events_user_item ON interaction_events(user_id, item_type, item_id);
CREATE INDEX idx_interaction_events_created_at ON interaction_events(created_at DESC);
CREATE INDEX idx_user_taste_profiles_user_id ON user_taste_profiles(user_id);
CREATE INDEX idx_item_features_type_id ON item_features(item_type, item_id);

-- Search indexes
CREATE INDEX idx_search_events_user_id ON search_events(user_id);
CREATE INDEX idx_search_events_query ON search_events USING gin(to_tsvector('english', query));

-- Business metrics indexes
CREATE INDEX idx_daily_metrics_date ON daily_metrics(date DESC);
CREATE INDEX idx_product_performance_product_date ON product_performance(product_id, date DESC);

-- =====================================================
-- RLS POLICIES FOR NEW TABLES
-- =====================================================

-- Enable RLS
ALTER TABLE super_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE vote_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_taste_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE item_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE interaction_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE search_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_ltv ENABLE ROW LEVEL SECURITY;

-- Super votes policies
CREATE POLICY "Users can view super votes" ON super_votes FOR SELECT USING (true);
CREATE POLICY "Users can create super votes" ON super_votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own super votes" ON super_votes FOR UPDATE USING (auth.uid() = user_id);

-- User taste profiles policies
CREATE POLICY "Users can view own taste profile" ON user_taste_profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "System can manage taste profiles" ON user_taste_profiles FOR ALL USING (true);

-- Interaction events policies
CREATE POLICY "Users can create interaction events" ON interaction_events FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can view own interactions" ON interaction_events FOR SELECT USING (auth.uid() = user_id);

-- Search events policies
CREATE POLICY "Users can create search events" ON search_events FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Users can view own searches" ON search_events FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);

-- Business metrics (admin only)
CREATE POLICY "Admin can view business metrics" ON daily_metrics FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND user_type = 'admin')
);

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON user_similarity TO authenticated;
GRANT SELECT ON trending_items TO authenticated;

