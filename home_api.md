# Home Feed API & Data Contracts

## Overview
This document defines the API endpoints, data contracts, and database schema for the Home Feed system. All endpoints are designed for high performance and real-time updates.

---

## Database Schema

### Core Tables

#### feed_index
```sql
CREATE TABLE feed_index (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id),
  user_id UUID NOT NULL REFERENCES users(id),
  type VARCHAR(20) NOT NULL CHECK (type IN ('post', 'challenge', 'promo', 'community_win')),
  rank INTEGER NOT NULL,
  score DECIMAL(10,4) NOT NULL DEFAULT 0.0,
  decay_at TIMESTAMP WITH TIME ZONE NOT NULL,
  region VARCHAR(10) NOT NULL DEFAULT 'global',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_feed_index_user_rank ON feed_index(user_id, rank);
CREATE INDEX idx_feed_index_type ON feed_index(type);
CREATE INDEX idx_feed_index_decay ON feed_index(decay_at);
CREATE INDEX idx_feed_index_region ON feed_index(region);
```

#### post_metrics_daily
```sql
CREATE TABLE post_metrics_daily (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id),
  date DATE NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  watch_ms BIGINT NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0,
  shares INTEGER NOT NULL DEFAULT 0,
  dc_votes INTEGER NOT NULL DEFAULT 0,
  moq_votes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id, date)
);

CREATE INDEX idx_post_metrics_daily_post_date ON post_metrics_daily(post_id, date);
CREATE INDEX idx_post_metrics_daily_date ON post_metrics_daily(date);
```

#### user_feed_state
```sql
CREATE TABLE user_feed_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  last_seen_post_id UUID REFERENCES posts(id),
  mute_preferences JSONB NOT NULL DEFAULT '{}',
  seen_story_ids UUID[] NOT NULL DEFAULT '{}',
  content_preferences JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

CREATE INDEX idx_user_feed_state_user ON user_feed_state(user_id);
```

#### moq_progress
```sql
CREATE TABLE moq_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id),
  current INTEGER NOT NULL DEFAULT 0,
  target INTEGER NOT NULL DEFAULT 100,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'expired')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(post_id)
);

CREATE INDEX idx_moq_progress_post ON moq_progress(post_id);
CREATE INDEX idx_moq_progress_status ON moq_progress(status);
```

#### signals
```sql
CREATE TABLE signals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  post_id UUID REFERENCES posts(id),
  type VARCHAR(50) NOT NULL CHECK (type IN ('view', 'like', 'comment', 'share', 'follow', 'vote', 'mute_toggle', 'scroll', 'pause', 'resume')),
  properties JSONB NOT NULL DEFAULT '{}',
  device_info JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_signals_user ON signals(user_id);
CREATE INDEX idx_signals_post ON signals(post_id);
CREATE INDEX idx_signals_type ON signals(type);
CREATE INDEX idx_signals_created_at ON signals(created_at);
```

---

## API Endpoints

### Feed Endpoints

#### GET /api/feed
Get personalized feed with pagination and filtering.

**Query Parameters:**
```typescript
interface FeedQueryParams {
  cursor?: string;           // Pagination cursor
  limit?: number;           // Items per page (default: 10, max: 50)
  blend?: ContentBlendConfig; // Content distribution
  region?: string;          // User region (default: 'global')
  include_metrics?: boolean; // Include engagement metrics
}
```

**Response:**
```typescript
interface FeedResponse {
  posts: FeedPost[];
  cursor: string | null;
  has_more: boolean;
  total_count: number;
  blend_config: ContentBlendConfig;
  user_state: UserFeedState;
}

interface FeedPost {
  id: string;
  type: 'post' | 'challenge' | 'promo' | 'community_win';
  user: {
    id: string;
    username: string;
    avatar: string;
    is_verified: boolean;
    is_designer: boolean;
  };
  content: {
    media_url: string;
    media_type: 'image' | 'video';
    thumbnail_url?: string;
    duration?: number;
    aspect_ratio: number;
  };
  engagement: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
    is_liked: boolean;
    is_saved: boolean;
  };
  commerce: {
    moq_progress?: {
      current: number;
      target: number;
      status: string;
    };
    dc_votes: number;
    has_voted: boolean;
    shop_the_look?: {
      products: Product[];
      cta_text: string;
    };
  };
  challenge?: {
    id: string;
    title: string;
    description: string;
    reward: string;
    deadline: string;
    participants: number;
  };
  created_at: string;
  updated_at: string;
}
```

#### POST /api/feed/signals
Batch submit user interaction signals.

**Request Body:**
```typescript
interface SignalsRequest {
  signals: Signal[];
  device_info: DeviceInfo;
  session_id: string;
}

interface Signal {
  post_id?: string;
  type: string;
  properties: Record<string, any>;
  timestamp: string;
}

interface DeviceInfo {
  platform: 'ios' | 'android' | 'web';
  version: string;
  screen_size: string;
  network_type: 'wifi' | 'cellular' | 'unknown';
  app_version: string;
}
```

**Response:**
```typescript
interface SignalsResponse {
  processed: number;
  failed: number;
  errors: string[];
}
```

#### GET /api/feed/moq/:postId
Get MOQ progress for a specific post.

**Response:**
```typescript
interface MOQResponse {
  post_id: string;
  current: number;
  target: number;
  status: 'active' | 'completed' | 'expired';
  progress_percentage: number;
  time_remaining?: string;
  rewards: {
    completion_dc: number;
    participation_dc: number;
  };
}
```

---

## Data Contracts

### Content Blend Configuration
```typescript
interface ContentBlendConfig {
  regular_posts: number;      // 0.7
  challenges: number;         // 0.1
  designer_promos: number;    // 0.1
  community_wins: number;     // 0.1
  max_consecutive: number;    // 3
  min_gap: number;           // 2
  boost_factors: {
    designer: number;        // 2.0
    verified: number;        // 1.5
    trending: number;        // 1.3
  };
}
```

### User Feed State
```typescript
interface UserFeedState {
  user_id: string;
  last_seen_post_id?: string;
  mute_preferences: {
    videos_muted: boolean;
    autoplay_enabled: boolean;
    sound_effects: boolean;
  };
  seen_story_ids: string[];
  content_preferences: {
    categories: string[];
    designers: string[];
    challenges: string[];
    excluded_types: string[];
  };
  engagement_history: {
    total_likes: number;
    total_comments: number;
    total_shares: number;
    total_dc_votes: number;
  };
}
```

### Post Metrics
```typescript
interface PostMetrics {
  post_id: string;
  date: string;
  views: number;
  watch_ms: number;
  likes: number;
  comments: number;
  shares: number;
  dc_votes: number;
  moq_votes: number;
  engagement_rate: number;
  completion_rate: number;
  revenue_generated: number;
}
```

### Challenge Data
```typescript
interface Challenge {
  id: string;
  title: string;
  description: string;
  image_url: string;
  reward: {
    type: 'dc_points' | 'physical' | 'digital';
    amount: number;
    description: string;
  };
  participants: number;
  deadline: string;
  status: 'active' | 'completed' | 'cancelled';
  rules: string[];
  prizes: Prize[];
  created_by: string;
  created_at: string;
}
```

### Product Data
```typescript
interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: string;
  image_url: string;
  product_url: string;
  availability: 'in_stock' | 'out_of_stock' | 'pre_order';
  sizes: string[];
  colors: string[];
  tags: string[];
}
```

---

## Real-time Updates

### WebSocket Events
```typescript
interface WebSocketEvents {
  'feed:new_post': {
    post: FeedPost;
    position: number;
  };
  'feed:post_updated': {
    post_id: string;
    updates: Partial<FeedPost>;
  };
  'feed:engagement_update': {
    post_id: string;
    engagement: Partial<Engagement>;
  };
  'feed:moq_update': {
    post_id: string;
    moq_progress: MOQProgress;
  };
  'feed:challenge_update': {
    challenge_id: string;
    updates: Partial<Challenge>;
  };
}
```

### Server-Sent Events
```typescript
interface SSEEvents {
  'feed:metrics': {
    post_id: string;
    metrics: PostMetrics;
  };
  'feed:notifications': {
    type: 'like' | 'comment' | 'follow' | 'challenge';
    data: any;
  };
  'feed:system': {
    type: 'maintenance' | 'update' | 'announcement';
    message: string;
  };
}
```

---

## Performance Optimizations

### Caching Strategy
```typescript
interface CacheConfig {
  feed_posts: {
    ttl: 300; // 5 minutes
    max_size: 1000;
    strategy: 'lru';
  };
  user_state: {
    ttl: 3600; // 1 hour
    max_size: 10000;
    strategy: 'lru';
  };
  metrics: {
    ttl: 900; // 15 minutes
    max_size: 5000;
    strategy: 'lru';
  };
}
```

### Database Indexes
```sql
-- Composite indexes for common queries
CREATE INDEX idx_feed_user_type_rank ON feed_index(user_id, type, rank);
CREATE INDEX idx_signals_user_type_time ON signals(user_id, type, created_at);
CREATE INDEX idx_metrics_post_date ON post_metrics_daily(post_id, date);

-- Partial indexes for active content
CREATE INDEX idx_feed_active ON feed_index(rank) WHERE decay_at > NOW();
CREATE INDEX idx_moq_active ON moq_progress(post_id) WHERE status = 'active';
```

### Query Optimization
```sql
-- Feed query with optimized joins
SELECT 
  p.*,
  u.username,
  u.avatar,
  u.is_verified,
  u.is_designer,
  pm.views,
  pm.likes,
  pm.comments,
  pm.shares,
  mp.current as moq_current,
  mp.target as moq_target
FROM feed_index fi
JOIN posts p ON fi.post_id = p.id
JOIN users u ON p.user_id = u.id
LEFT JOIN post_metrics_daily pm ON p.id = pm.post_id AND pm.date = CURRENT_DATE
LEFT JOIN moq_progress mp ON p.id = mp.post_id
WHERE fi.user_id = $1
  AND fi.rank >= $2
  AND fi.decay_at > NOW()
ORDER BY fi.rank
LIMIT $3;
```

---

## Error Handling

### Error Codes
```typescript
enum FeedErrorCodes {
  INVALID_CURSOR = 'FEED_INVALID_CURSOR',
  RATE_LIMITED = 'FEED_RATE_LIMITED',
  CONTENT_NOT_FOUND = 'FEED_CONTENT_NOT_FOUND',
  INVALID_BLEND_CONFIG = 'FEED_INVALID_BLEND_CONFIG',
  SIGNAL_PROCESSING_FAILED = 'FEED_SIGNAL_PROCESSING_FAILED',
  MOQ_NOT_FOUND = 'FEED_MOQ_NOT_FOUND',
  CHALLENGE_EXPIRED = 'FEED_CHALLENGE_EXPIRED',
  INSUFFICIENT_DC = 'FEED_INSUFFICIENT_DC',
  USER_NOT_FOUND = 'FEED_USER_NOT_FOUND',
  PERMISSION_DENIED = 'FEED_PERMISSION_DENIED'
}
```

### Error Response Format
```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    request_id: string;
    timestamp: string;
  };
}
```

---

## Rate Limiting

### Rate Limits
```typescript
interface RateLimits {
  feed_requests: {
    window: '1m';
    limit: 60;
    burst: 100;
  };
  signal_submissions: {
    window: '1m';
    limit: 1000;
    burst: 2000;
  };
  moq_votes: {
    window: '1h';
    limit: 100;
    burst: 200;
  };
  dc_votes: {
    window: '1h';
    limit: 50;
    burst: 100;
  };
}
```

### Rate Limit Headers
```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1640995200
X-RateLimit-Window: 60
```

---

## Monitoring & Analytics

### Key Metrics
```typescript
interface FeedMetrics {
  requests_per_second: number;
  average_response_time: number;
  error_rate: number;
  cache_hit_rate: number;
  active_users: number;
  posts_per_minute: number;
  engagement_rate: number;
  conversion_rate: number;
}
```

### Health Checks
```typescript
interface HealthCheck {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    database: 'ok' | 'slow' | 'error';
    cache: 'ok' | 'slow' | 'error';
    external_apis: 'ok' | 'slow' | 'error';
    queue: 'ok' | 'slow' | 'error';
  };
  response_time: number;
  timestamp: string;
}
```

---

## Security Considerations

### Authentication
- JWT tokens with 24-hour expiration
- Refresh tokens for long-term sessions
- Rate limiting per user and IP
- Input validation and sanitization

### Data Protection
- PII encryption at rest
- Secure API key management
- GDPR compliance for EU users
- Data retention policies

### Content Security
- Image/video content scanning
- Spam detection and prevention
- User reporting and moderation
- Content policy enforcement

