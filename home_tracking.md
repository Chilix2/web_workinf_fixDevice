# Home Feed Tracking & Experiment Plan

## Overview
This document defines the analytics events, A/B testing framework, and performance monitoring for the Home Feed. All tracking is designed to measure engagement, commerce, and performance metrics.

---

## Event Tracking

### Core Events

#### Feed Events
```typescript
interface FeedEvents {
  'feed_opened': {
    user_id: string;
    session_id: string;
    timestamp: string;
    source: 'app_launch' | 'notification' | 'deep_link' | 'background_refresh';
    previous_screen?: string;
  };
  
  'post_impression': {
    post_id: string;
    user_id: string;
    position: number;
    card_type: 'post' | 'challenge' | 'promo' | 'community_win';
    timestamp: string;
    session_id: string;
  };
  
  'post_50_visible': {
    post_id: string;
    user_id: string;
    visibility_percentage: number;
    time_to_visible: number;
    timestamp: string;
    session_id: string;
  };
  
  'feed_scroll': {
    user_id: string;
    direction: 'up' | 'down';
    velocity: number;
    position: number;
    timestamp: string;
    session_id: string;
  };
  
  'feed_refresh': {
    user_id: string;
    pull_distance: number;
    new_posts_count: number;
    timestamp: string;
    session_id: string;
  };
}
```

#### Video Events
```typescript
interface VideoEvents {
  'video_started': {
    post_id: string;
    user_id: string;
    video_url: string;
    quality: 'low' | 'medium' | 'high';
    autoplay: boolean;
    timestamp: string;
    session_id: string;
  };
  
  'video_paused': {
    post_id: string;
    user_id: string;
    pause_position: number;
    total_duration: number;
    pause_reason: 'user_action' | 'visibility' | 'network' | 'battery';
    timestamp: string;
    session_id: string;
  };
  
  'video_resumed': {
    post_id: string;
    user_id: string;
    resume_position: number;
    total_duration: number;
    timestamp: string;
    session_id: string;
  };
  
  'video_completed': {
    post_id: string;
    user_id: string;
    total_watch_time: number;
    completion_percentage: number;
    timestamp: string;
    session_id: string;
  };
  
  'mute_toggled': {
    post_id: string;
    user_id: string;
    muted: boolean;
    timestamp: string;
    session_id: string;
  };
  
  'video_quality_changed': {
    post_id: string;
    user_id: string;
    old_quality: string;
    new_quality: string;
    reason: 'network' | 'user' | 'battery';
    timestamp: string;
    session_id: string;
  };
}
```

#### Engagement Events
```typescript
interface EngagementEvents {
  'dbltap_like': {
    post_id: string;
    user_id: string;
    position: { x: number; y: number };
    animation_duration: number;
    timestamp: string;
    session_id: string;
  };
  
  'like_button_pressed': {
    post_id: string;
    user_id: string;
    liked: boolean;
    timestamp: string;
    session_id: string;
  };
  
  'comment_opened': {
    post_id: string;
    user_id: string;
    comment_count: number;
    timestamp: string;
    session_id: string;
  };
  
  'comment_submitted': {
    post_id: string;
    user_id: string;
    comment_length: number;
    timestamp: string;
    session_id: string;
  };
  
  'share_clicked': {
    post_id: string;
    user_id: string;
    share_method: 'native' | 'copy_link' | 'social';
    timestamp: string;
    session_id: string;
  };
  
  'save_clicked': {
    post_id: string;
    user_id: string;
    saved: boolean;
    timestamp: string;
    session_id: string;
  };
  
  'follow_clicked': {
    user_id: string;
    target_user_id: string;
    followed: boolean;
    timestamp: string;
    session_id: string;
  };
}
```

#### Commerce Events
```typescript
interface CommerceEvents {
  'dc_vote_cast': {
    post_id: string;
    user_id: string;
    dc_cost: number;
    dc_balance_after: number;
    timestamp: string;
    session_id: string;
  };
  
  'moq_progress_seen': {
    post_id: string;
    user_id: string;
    current: number;
    target: number;
    progress_percentage: number;
    timestamp: string;
    session_id: string;
  };
  
  'moq_vote_cast': {
    post_id: string;
    user_id: string;
    vote_cost: number;
    current_progress: number;
    target_progress: number;
    timestamp: string;
    session_id: string;
  };
  
  'shop_the_look_opened': {
    post_id: string;
    user_id: string;
    products_count: number;
    timestamp: string;
    session_id: string;
  };
  
  'product_clicked': {
    post_id: string;
    user_id: string;
    product_id: string;
    product_name: string;
    price: number;
    timestamp: string;
    session_id: string;
  };
  
  'challenge_card_opened': {
    challenge_id: string;
    user_id: string;
    challenge_title: string;
    reward: string;
    participants: number;
    timestamp: string;
    session_id: string;
  };
  
  'challenge_joined': {
    challenge_id: string;
    user_id: string;
    challenge_title: string;
    timestamp: string;
    session_id: string;
  };
}
```

#### Navigation Events
```typescript
interface NavigationEvents {
  'profile_opened_swipe': {
    user_id: string;
    target_user_id: string;
    swipe_direction: 'left' | 'right';
    timestamp: string;
    session_id: string;
  };
  
  'profile_opened_tap': {
    user_id: string;
    target_user_id: string;
    timestamp: string;
    session_id: string;
  };
  
  'story_opened': {
    user_id: string;
    story_user_id: string;
    story_count: number;
    timestamp: string;
    session_id: string;
  };
  
  'fullscreen_entered': {
    post_id: string;
    user_id: string;
    entry_method: 'pinch' | 'long_press' | 'tap';
    timestamp: string;
    session_id: string;
  };
  
  'fullscreen_exited': {
    post_id: string;
    user_id: string;
    exit_method: 'swipe' | 'tap' | 'back_button';
    time_spent: number;
    timestamp: string;
    session_id: string;
  };
}
```

### Event Properties

#### Common Properties
```typescript
interface CommonEventProperties {
  user_id: string;
  session_id: string;
  timestamp: string;
  device_info: {
    platform: 'ios' | 'android' | 'web';
    version: string;
    screen_size: string;
    network_type: 'wifi' | 'cellular' | 'unknown';
    app_version: string;
  };
  location?: {
    country: string;
    region: string;
    city: string;
  };
  experiment_context: {
    [key: string]: string;
  };
}
```

#### Performance Properties
```typescript
interface PerformanceProperties {
  fps_bucket: 'high' | 'medium' | 'low';
  memory_usage: number;
  battery_level: number;
  network_speed: 'fast' | 'medium' | 'slow';
  load_time: number;
  render_time: number;
}
```

---

## A/B Testing Framework

### Experiment Configuration
```typescript
interface ExperimentConfig {
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  traffic_allocation: number; // 0-1
  variants: ExperimentVariant[];
  success_metrics: string[];
  guardrail_metrics: string[];
}

interface ExperimentVariant {
  name: string;
  traffic_allocation: number; // 0-1
  config: Record<string, any>;
  is_control: boolean;
}
```

### Active Experiments

#### FEED_AUTOPLAY_THRESHOLD
```typescript
const autoplayExperiment: ExperimentConfig = {
  name: 'FEED_AUTOPLAY_THRESHOLD',
  description: 'Test different autoplay visibility thresholds',
  start_date: '2024-01-15',
  end_date: '2024-02-15',
  traffic_allocation: 0.5,
  variants: [
    {
      name: 'control',
      traffic_allocation: 0.25,
      config: { threshold: 0.5 },
      is_control: true
    },
    {
      name: 'low_threshold',
      traffic_allocation: 0.25,
      config: { threshold: 0.4 },
      is_control: false
    },
    {
      name: 'high_threshold',
      traffic_allocation: 0.25,
      config: { threshold: 0.6 },
      is_control: false
    }
  ],
  success_metrics: ['avg_watch_time', 'completion_rate'],
  guardrail_metrics: ['battery_usage', 'data_usage']
};
```

#### FEED_CONTENT_BLEND
```typescript
const contentBlendExperiment: ExperimentConfig = {
  name: 'FEED_CONTENT_BLEND',
  description: 'Test different content distribution ratios',
  start_date: '2024-01-15',
  end_date: '2024-02-15',
  traffic_allocation: 0.3,
  variants: [
    {
      name: 'control',
      traffic_allocation: 0.15,
      config: { 
        regular_posts: 0.7,
        challenges: 0.1,
        designer_promos: 0.1,
        community_wins: 0.1
      },
      is_control: true
    },
    {
      name: 'challenge_heavy',
      traffic_allocation: 0.15,
      config: { 
        regular_posts: 0.6,
        challenges: 0.2,
        designer_promos: 0.1,
        community_wins: 0.1
      },
      is_control: false
    }
  ],
  success_metrics: ['engagement_rate', 'challenge_participation'],
  guardrail_metrics: ['user_satisfaction', 'retention_rate']
};
```

#### FEED_MOQ_TARGET
```typescript
const moqTargetExperiment: ExperimentConfig = {
  name: 'FEED_MOQ_TARGET',
  description: 'Test different MOQ target values',
  start_date: '2024-01-15',
  end_date: '2024-02-15',
  traffic_allocation: 0.4,
  variants: [
    {
      name: 'control',
      traffic_allocation: 0.2,
      config: { target: 100 },
      is_control: true
    },
    {
      name: 'low_target',
      traffic_allocation: 0.1,
      config: { target: 75 },
      is_control: false
    },
    {
      name: 'high_target',
      traffic_allocation: 0.1,
      config: { target: 150 },
      is_control: false
    }
  ],
  success_metrics: ['moq_completion_rate', 'dc_votes_per_post'],
  guardrail_metrics: ['user_engagement', 'revenue_per_user']
};
```

### Experiment Assignment
```typescript
interface ExperimentAssignment {
  user_id: string;
  experiment_name: string;
  variant_name: string;
  assigned_at: string;
  config: Record<string, any>;
}

// Assignment algorithm
function assignUserToExperiment(
  user_id: string,
  experiment: ExperimentConfig
): ExperimentAssignment {
  const hash = hashUserId(user_id);
  const bucket = hash % 100;
  
  let cumulative = 0;
  for (const variant of experiment.variants) {
    cumulative += variant.traffic_allocation * 100;
    if (bucket < cumulative) {
      return {
        user_id,
        experiment_name: experiment.name,
        variant_name: variant.name,
        assigned_at: new Date().toISOString(),
        config: variant.config
      };
    }
  }
  
  // Fallback to control
  return {
    user_id,
    experiment_name: experiment.name,
    variant_name: 'control',
    assigned_at: new Date().toISOString(),
    config: experiment.variants[0].config
  };
}
```

---

## Key Performance Indicators (KPIs)

### Engagement KPIs
```typescript
interface EngagementKPIs {
  avg_watch_time_per_post: number;        // Target: 15+ seconds
  like_rate: number;                      // Target: 8-12%
  comment_rate: number;                   // Target: 2-4%
  share_rate: number;                     // Target: 1-3%
  follow_rate: number;                    // Target: 1-2%
  completion_rate: number;                // Target: 70%+
  engagement_rate: number;                // Target: 15%+
}
```

### Commerce KPIs
```typescript
interface CommerceKPIs {
  dc_votes_per_post: number;              // Target: 0.5-1.0
  moq_completion_rate: number;            // Target: 15-25%
  challenge_participation_rate: number;   // Target: 5-10%
  shop_the_look_ctr: number;              // Target: 2-5%
  revenue_per_user: number;               // Target: $0.50+
  conversion_rate: number;                // Target: 2-5%
}
```

### Performance KPIs
```typescript
interface PerformanceKPIs {
  time_to_first_playable_frame: number;   // Target: <1.2s
  average_fps: number;                    // Target: >55fps
  memory_usage_mb: number;                // Target: <150MB
  crash_rate: number;                     // Target: <0.1%
  error_rate: number;                     // Target: <1%
  load_time: number;                      // Target: <2s
}
```

### User Experience KPIs
```typescript
interface UserExperienceKPIs {
  user_satisfaction_score: number;        // Target: 4.5+
  net_promoter_score: number;             // Target: 50+
  retention_rate_7d: number;              // Target: 70%+
  retention_rate_30d: number;             // Target: 40%+
  session_duration: number;               // Target: 10+ minutes
  posts_per_session: number;              // Target: 20+
}
```

---

## Analytics Implementation

### Event Tracking Service
```typescript
class AnalyticsService {
  private events: AnalyticsEvent[] = [];
  private batchSize = 50;
  private flushInterval = 5000; // 5 seconds
  
  track(event: AnalyticsEvent): void {
    this.events.push({
      ...event,
      timestamp: new Date().toISOString(),
      session_id: this.getSessionId(),
      user_id: this.getUserId()
    });
    
    if (this.events.length >= this.batchSize) {
      this.flush();
    }
  }
  
  private async flush(): Promise<void> {
    if (this.events.length === 0) return;
    
    const eventsToSend = [...this.events];
    this.events = [];
    
    try {
      await fetch('/api/analytics/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: eventsToSend })
      });
    } catch (error) {
      console.error('Failed to send analytics events:', error);
      // Re-queue events for retry
      this.events.unshift(...eventsToSend);
    }
  }
  
  private getSessionId(): string {
    // Get or create session ID
    return sessionStorage.getItem('session_id') || 
           this.generateSessionId();
  }
  
  private getUserId(): string {
    // Get user ID from auth context
    return this.authService.getCurrentUserId();
  }
}
```

### Performance Monitoring
```typescript
class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  
  startTiming(name: string): void {
    performance.mark(`${name}-start`);
  }
  
  endTiming(name: string): void {
    performance.mark(`${name}-end`);
    performance.measure(name, `${name}-start`, `${name}-end`);
    
    const measure = performance.getEntriesByName(name)[0];
    this.metrics.push({
      name,
      duration: measure.duration,
      timestamp: new Date().toISOString()
    });
  }
  
  trackFPS(): void {
    let lastTime = performance.now();
    let frameCount = 0;
    
    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();
      
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        
        this.metrics.push({
          name: 'fps',
          value: fps,
          timestamp: new Date().toISOString()
        });
        
        frameCount = 0;
        lastTime = currentTime;
      }
      
      requestAnimationFrame(measureFPS);
    };
    
    requestAnimationFrame(measureFPS);
  }
  
  trackMemory(): void {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.metrics.push({
        name: 'memory_usage',
        value: memory.usedJSHeapSize / 1024 / 1024, // MB
        timestamp: new Date().toISOString()
      });
    }
  }
}
```

---

## Data Pipeline

### Real-time Processing
```typescript
interface RealTimeProcessor {
  processEvent(event: AnalyticsEvent): void;
  updateKPIs(event: AnalyticsEvent): void;
  triggerAlerts(event: AnalyticsEvent): void;
  updateExperiments(event: AnalyticsEvent): void;
}
```

### Batch Processing
```typescript
interface BatchProcessor {
  processDailyMetrics(): Promise<void>;
  updateUserSegments(): Promise<void>;
  calculateExperimentResults(): Promise<void>;
  generateReports(): Promise<void>;
}
```

### Data Storage
```typescript
interface DataStorage {
  events: AnalyticsEvent[];
  metrics: PerformanceMetric[];
  experiments: ExperimentResult[];
  user_segments: UserSegment[];
  reports: AnalyticsReport[];
}
```

---

## Privacy & Compliance

### Data Collection
- **Consent Management:** GDPR-compliant consent collection
- **Data Minimization:** Only collect necessary data
- **Anonymization:** PII anonymization for analytics
- **Retention:** Data retention policies (90 days for events)

### User Rights
- **Data Export:** Users can export their data
- **Data Deletion:** Users can request data deletion
- **Opt-out:** Users can opt out of analytics
- **Transparency:** Clear privacy policy and data usage

### Security
- **Encryption:** All data encrypted in transit and at rest
- **Access Control:** Role-based access to analytics data
- **Audit Logs:** Complete audit trail of data access
- **Compliance:** SOC 2, GDPR, CCPA compliance

