-- =====================================================
-- 07-ANALYTICS.SQL
-- =====================================================
-- Analytics System: Business intelligence, user behavior tracking, and metrics
-- Dependencies: 01-core-users.sql (profiles table)
-- Run Order: 7th (after notifications)

-- =====================================================
-- TABLES
-- =====================================================

-- Analytics events (user behavior tracking)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  session_id UUID,
  
  -- Event details
  event_name TEXT NOT NULL,
  event_category TEXT,
  event_properties JSONB DEFAULT '{}',
  
  -- Context
  platform TEXT CHECK (platform IN ('ios', 'android', 'web')),
  app_version TEXT,
  device_info JSONB,
  
  -- Location
  country TEXT,
  city TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily metrics (aggregated daily statistics)
CREATE TABLE IF NOT EXISTS public.daily_metrics (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE UNIQUE NOT NULL,
  
  -- User metrics
  new_users INTEGER DEFAULT 0,
  active_users INTEGER DEFAULT 0,
  total_users INTEGER DEFAULT 0,
  
  -- Content metrics
  new_posts INTEGER DEFAULT 0,
  new_stories INTEGER DEFAULT 0,
  total_likes INTEGER DEFAULT 0,
  total_comments INTEGER DEFAULT 0,
  
  -- Engagement metrics
  total_views INTEGER DEFAULT 0,
  total_shares INTEGER DEFAULT 0,
  total_saves INTEGER DEFAULT 0,
  
  -- E-commerce metrics
  total_orders INTEGER DEFAULT 0,
  total_revenue DECIMAL(12,2) DEFAULT 0,
  average_order_value DECIMAL(10,2) DEFAULT 0,
  
  -- Challenge metrics
  active_challenges INTEGER DEFAULT 0,
  challenge_entries INTEGER DEFAULT 0,
  challenge_votes INTEGER DEFAULT 0,
  
  -- Created timestamp
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product performance tracking
CREATE TABLE IF NOT EXISTS public.product_performance (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  product_id UUID NOT NULL, -- Will reference products table when available
  designer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- Performance metrics
  views_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  orders_count INTEGER DEFAULT 0,
  revenue DECIMAL(12,2) DEFAULT 0,
  
  -- Conversion metrics
  view_to_like_rate DECIMAL(5,4) DEFAULT 0,
  view_to_save_rate DECIMAL(5,4) DEFAULT 0,
  view_to_order_rate DECIMAL(5,4) DEFAULT 0,
  
  -- Date tracking
  date DATE NOT NULL,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(product_id, date)
);

-- User lifetime value tracking
CREATE TABLE IF NOT EXISTS public.user_ltv (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  
  -- LTV metrics
  total_spent DECIMAL(12,2) DEFAULT 0,
  order_count INTEGER DEFAULT 0,
  average_order_value DECIMAL(10,2) DEFAULT 0,
  first_order_date TIMESTAMPTZ,
  last_order_date TIMESTAMPTZ,
  
  -- Engagement metrics
  total_likes INTEGER DEFAULT 0,
  total_comments INTEGER DEFAULT 0,
  total_posts INTEGER DEFAULT 0,
  total_stories INTEGER DEFAULT 0,
  
  -- Retention metrics
  days_since_signup INTEGER DEFAULT 0,
  days_since_last_activity INTEGER DEFAULT 0,
  activity_streak INTEGER DEFAULT 0,
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

-- Function to track analytics event
CREATE OR REPLACE FUNCTION track_event(
  event_name TEXT,
  event_category TEXT DEFAULT NULL,
  event_properties JSONB DEFAULT '{}',
  platform TEXT DEFAULT NULL,
  app_version TEXT DEFAULT NULL,
  device_info JSONB DEFAULT NULL,
  country TEXT DEFAULT NULL,
  city TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  event_id UUID;
  current_user_id UUID;
  session_id UUID;
BEGIN
  -- Get current user ID
  current_user_id := auth.uid();
  
  -- Generate session ID (simplified - in production, you'd track this properly)
  session_id := gen_random_uuid();
  
  -- Insert event
  INSERT INTO analytics_events (
    user_id,
    session_id,
    event_name,
    event_category,
    event_properties,
    platform,
    app_version,
    device_info,
    country,
    city
  )
  VALUES (
    current_user_id,
    session_id,
    event_name,
    event_category,
    event_properties,
    platform,
    app_version,
    device_info,
    country,
    city
  )
  RETURNING id INTO event_id;
  
  RETURN event_id;
END;
$$ LANGUAGE plpgsql;

-- Function to update daily metrics
CREATE OR REPLACE FUNCTION update_daily_metrics()
RETURNS void AS $$
BEGIN
  -- Insert or update daily metrics for today
  INSERT INTO daily_metrics (
    date,
    new_users,
    active_users,
    total_users,
    new_posts,
    new_stories,
    total_likes,
    total_comments,
    total_views,
    total_shares,
    total_saves,
    total_orders,
    total_revenue,
    average_order_value,
    active_challenges,
    challenge_entries,
    challenge_votes
  )
  VALUES (
    CURRENT_DATE,
    (SELECT COUNT(*) FROM profiles WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(DISTINCT user_id) FROM analytics_events WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM profiles),
    (SELECT COUNT(*) FROM posts WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM stories WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM likes WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM comments WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM analytics_events WHERE event_name = 'view' AND DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM analytics_events WHERE event_name = 'share' AND DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM saves WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COALESCE(AVG(total_amount), 0) FROM orders WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM challenges WHERE status = 'active' AND CURRENT_DATE BETWEEN start_date AND end_date),
    (SELECT COUNT(*) FROM challenge_entries WHERE DATE(created_at) = CURRENT_DATE),
    (SELECT COUNT(*) FROM challenge_votes WHERE DATE(created_at) = CURRENT_DATE)
  )
  ON CONFLICT (date) DO UPDATE SET
    new_users = EXCLUDED.new_users,
    active_users = EXCLUDED.active_users,
    total_users = EXCLUDED.total_users,
    new_posts = EXCLUDED.new_posts,
    new_stories = EXCLUDED.new_stories,
    total_likes = EXCLUDED.total_likes,
    total_comments = EXCLUDED.total_comments,
    total_views = EXCLUDED.total_views,
    total_shares = EXCLUDED.total_shares,
    total_saves = EXCLUDED.total_saves,
    total_orders = EXCLUDED.total_orders,
    total_revenue = EXCLUDED.total_revenue,
    average_order_value = EXCLUDED.average_order_value,
    active_challenges = EXCLUDED.active_challenges,
    challenge_entries = EXCLUDED.challenge_entries,
    challenge_votes = EXCLUDED.challenge_votes,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to update user LTV
CREATE OR REPLACE FUNCTION update_user_ltv(user_id UUID)
RETURNS void AS $$
BEGIN
  INSERT INTO user_ltv (
    user_id,
    total_spent,
    order_count,
    average_order_value,
    first_order_date,
    last_order_date,
    total_likes,
    total_comments,
    total_posts,
    total_stories,
    days_since_signup,
    days_since_last_activity,
    activity_streak
  )
  SELECT 
    user_id,
    COALESCE(SUM(total_amount), 0),
    COUNT(*),
    COALESCE(AVG(total_amount), 0),
    MIN(created_at),
    MAX(created_at),
    (SELECT COUNT(*) FROM likes WHERE likes.user_id = user_ltv.user_id),
    (SELECT COUNT(*) FROM comments WHERE comments.user_id = user_ltv.user_id),
    (SELECT COUNT(*) FROM posts WHERE posts.user_id = user_ltv.user_id),
    (SELECT COUNT(*) FROM stories WHERE stories.user_id = user_ltv.user_id),
    EXTRACT(DAY FROM NOW() - p.created_at),
    EXTRACT(DAY FROM NOW() - COALESCE(
      (SELECT MAX(created_at) FROM analytics_events WHERE analytics_events.user_id = user_ltv.user_id),
      p.created_at
    )),
    0 -- Simplified activity streak calculation
  FROM orders o
  JOIN profiles p ON p.id = user_id
  WHERE o.user_id = user_id
  GROUP BY user_id, p.created_at
  ON CONFLICT (user_id) DO UPDATE SET
    total_spent = EXCLUDED.total_spent,
    order_count = EXCLUDED.order_count,
    average_order_value = EXCLUDED.average_order_value,
    first_order_date = EXCLUDED.first_order_date,
    last_order_date = EXCLUDED.last_order_date,
    total_likes = EXCLUDED.total_likes,
    total_comments = EXCLUDED.total_comments,
    total_posts = EXCLUDED.total_posts,
    total_stories = EXCLUDED.total_stories,
    days_since_signup = EXCLUDED.days_since_signup,
    days_since_last_activity = EXCLUDED.days_since_last_activity,
    activity_streak = EXCLUDED.activity_streak,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

-- Function to get user engagement score
CREATE OR REPLACE FUNCTION get_user_engagement_score(user_id UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
  score DECIMAL(5,2);
BEGIN
  SELECT 
    COALESCE(
      (
        (COALESCE(ltv.total_likes, 0) * 0.1) +
        (COALESCE(ltv.total_comments, 0) * 0.2) +
        (COALESCE(ltv.total_posts, 0) * 0.3) +
        (COALESCE(ltv.total_stories, 0) * 0.2) +
        (COALESCE(ltv.order_count, 0) * 0.2)
      ), 0
    )
  INTO score
  FROM user_ltv ltv
  WHERE ltv.user_id = get_user_engagement_score.user_id;
  
  RETURN score;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Trigger to update timestamps
CREATE TRIGGER update_daily_metrics_updated_at
  BEFORE UPDATE ON daily_metrics
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_performance_updated_at
  BEFORE UPDATE ON product_performance
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_ltv_updated_at
  BEFORE UPDATE ON user_ltv
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- INDEXES
-- =====================================================

-- Analytics events indexes
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_name ON analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_events_category ON analytics_events(event_category);

-- Daily metrics indexes
CREATE INDEX IF NOT EXISTS idx_daily_metrics_date ON daily_metrics(date DESC);
CREATE INDEX IF NOT EXISTS idx_daily_metrics_active_users ON daily_metrics(active_users DESC);

-- Product performance indexes
CREATE INDEX IF NOT EXISTS idx_product_performance_product_id ON product_performance(product_id);
CREATE INDEX IF NOT EXISTS idx_product_performance_designer_id ON product_performance(designer_id);
CREATE INDEX IF NOT EXISTS idx_product_performance_date ON product_performance(date DESC);
CREATE INDEX IF NOT EXISTS idx_product_performance_revenue ON product_performance(revenue DESC);

-- User LTV indexes
CREATE INDEX IF NOT EXISTS idx_user_ltv_total_spent ON user_ltv(total_spent DESC);
CREATE INDEX IF NOT EXISTS idx_user_ltv_order_count ON user_ltv(order_count DESC);
CREATE INDEX IF NOT EXISTS idx_user_ltv_activity_streak ON user_ltv(activity_streak DESC);

-- =====================================================
-- RLS POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_performance ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_ltv ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- ANALYTICS EVENTS RLS POLICIES
-- =====================================================

-- Users can view their own analytics events
CREATE POLICY "Users can view own analytics events"
  ON analytics_events FOR SELECT
  USING (user_id = auth.uid());

-- Users can create analytics events for themselves
CREATE POLICY "Users can create own analytics events"
  ON analytics_events FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admins can view all analytics events
CREATE POLICY "Admins can view all analytics events"
  ON analytics_events FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- DAILY METRICS RLS POLICIES
-- =====================================================

-- Admins can view daily metrics
CREATE POLICY "Admins can view daily metrics"
  ON daily_metrics FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- Admins can update daily metrics
CREATE POLICY "Admins can update daily metrics"
  ON daily_metrics FOR UPDATE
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
-- PRODUCT PERFORMANCE RLS POLICIES
-- =====================================================

-- Designers can view performance for their products
CREATE POLICY "Designers can view own product performance"
  ON product_performance FOR SELECT
  USING (designer_id = auth.uid());

-- Admins can view all product performance
CREATE POLICY "Admins can view all product performance"
  ON product_performance FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- USER LTV RLS POLICIES
-- =====================================================

-- Users can view their own LTV data
CREATE POLICY "Users can view own LTV data"
  ON user_ltv FOR SELECT
  USING (user_id = auth.uid());

-- Admins can view all LTV data
CREATE POLICY "Admins can view all LTV data"
  ON user_ltv FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles p
      WHERE p.id = auth.uid()
        AND p.user_type = 'admin'
    )
  );

-- =====================================================
-- VIEWS FOR REPORTING
-- =====================================================

-- View for user engagement summary
CREATE OR REPLACE VIEW user_engagement_summary AS
SELECT 
  p.id,
  p.username,
  p.user_type,
  p.created_at as signup_date,
  COALESCE(ltv.total_spent, 0) as total_spent,
  COALESCE(ltv.order_count, 0) as order_count,
  COALESCE(ltv.total_likes, 0) as total_likes,
  COALESCE(ltv.total_comments, 0) as total_comments,
  COALESCE(ltv.total_posts, 0) as total_posts,
  COALESCE(ltv.total_stories, 0) as total_stories,
  COALESCE(ltv.activity_streak, 0) as activity_streak,
  COALESCE(ltv.days_since_last_activity, 0) as days_since_last_activity
FROM profiles p
LEFT JOIN user_ltv ltv ON p.id = ltv.user_id;

-- View for product performance summary
CREATE OR REPLACE VIEW product_performance_summary AS
SELECT 
  pp.product_id,
  pp.designer_id,
  p.username as designer_name,
  pp.views_count,
  pp.likes_count,
  pp.saves_count,
  pp.shares_count,
  pp.orders_count,
  pp.revenue,
  pp.view_to_like_rate,
  pp.view_to_save_rate,
  pp.view_to_order_rate,
  pp.date
FROM product_performance pp
JOIN profiles p ON pp.designer_id = p.id;

-- View for daily metrics summary
CREATE OR REPLACE VIEW daily_metrics_summary AS
SELECT 
  date,
  new_users,
  active_users,
  total_users,
  new_posts,
  new_stories,
  total_likes,
  total_comments,
  total_orders,
  total_revenue,
  CASE 
    WHEN total_orders > 0 THEN total_revenue / total_orders 
    ELSE 0 
  END as average_order_value,
  active_challenges,
  challenge_entries,
  challenge_votes
FROM daily_metrics
ORDER BY date DESC;

