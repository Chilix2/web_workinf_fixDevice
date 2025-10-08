# Home Feed IA & Interaction Map

## Overview
This document defines the information architecture and interaction patterns for the Home Feed, covering the three-state system (S0/S1/S2) and all user interactions.

---

## State Definitions

### S0 (Initial View)
- **Purpose:** Discovery and preview
- **Layout:** StoryBar + PostCard peek (70% visible)
- **Interactions:** Swipe up to enter S1, tap to enter S1
- **Content:** StoryBar + first post preview

### S1 (Feed View)
- **Purpose:** Full feed experience
- **Layout:** Edge-to-edge posts with overlays
- **Interactions:** Vertical scroll, gestures, actions
- **Content:** Full posts with engagement UI

### S2 (Detail View)
- **Purpose:** Focused content consumption
- **Layout:** Fullscreen content with minimal UI
- **Interactions:** Horizontal swipes, tap to exit
- **Content:** Media + basic controls

---

## Layout Architecture

### S0 Layout Structure
```
┌─────────────────────────────────────┐
│ Status Bar (Safe Area)              │
├─────────────────────────────────────┤
│ StoryBar (20% height)               │
│ ┌─────┐ ┌─────┐ ┌─────┐ ┌───┐      │
│ │  A  │ │  B  │ │  C  │ │...│      │
│ └─────┘ └─────┘ └─────┘ └───┘      │
├─────────────────────────────────────┤
│ PostCard Preview (70% height)       │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │        Media Content            │ │
│ │                                 │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│ (Rounded corners, 20px radius)     │
└─────────────────────────────────────┘
```

### S1 Layout Structure
```
┌─────────────────────────────────────┐
│ Status Bar (Safe Area)              │
├─────────────────────────────────────┤
│ MiniStoryBar (Optional)             │
│ ┌─────┐ ┌─────┐ ┌─────┐            │
│ │  A  │ │  B  │ │  C  │            │
│ └─────┘ └─────┘ └─────┘            │
├─────────────────────────────────────┤
│ Full PostCard (100% height)         │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │        Media Content            │ │
│ │                                 │ │
│ │                                 │ │
│ │  ┌─────────────────────────────┐ │ │
│ │  │ Creator Info + Follow       │ │ │
│ │  └─────────────────────────────┘ │ │
│ │                                 │ │
│ │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ │ │
│ │  │ Like│ │Comment│ │Share│ │Save│ │ │
│ │  └─────┘ └─────┘ └─────┘ └─────┘ │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### S2 Layout Structure
```
┌─────────────────────────────────────┐
│ Status Bar (Safe Area)              │
├─────────────────────────────────────┤
│ Fullscreen Media (100% height)      │
│ ┌─────────────────────────────────┐ │
│ │                                 │ │
│ │                                 │ │
│ │        Media Content            │ │
│ │                                 │ │
│ │                                 │ │
│ │                                 │ │
│ │                                 │ │
│ │                                 │ │
│ └─────────────────────────────────┘ │
│ Minimal UI Overlay (Bottom)        │
│ ┌─────────────────────────────────┐ │
│ │ [←] [Play] [→] [Exit]           │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

---

## Card Types & Props

### PostCard
```typescript
interface PostCardProps {
  post: Post;
  user: User;
  viewState: 'initial' | 'fullscreen' | 'content-only';
  isActive: boolean;
  onUserPress: () => void;
  onUpvote: (postId: string) => void;
  onDownvote: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onFollow: (userId: string) => void;
  onToggleMute: () => void;
  contentOpacity?: Animated.Value;
  transitionProgress?: SharedValue;
}
```

### ChallengeSpotlightCard
```typescript
interface ChallengeSpotlightCardProps {
  challenge: Challenge;
  onPress: () => void;
  onJoin: () => void;
  position: 'top' | 'middle' | 'bottom';
  isActive: boolean;
}
```

### DesignerIntroCard
```typescript
interface DesignerIntroCardProps {
  designer: Designer;
  onFollow: () => void;
  onViewProfile: () => void;
  onViewCollection: () => void;
  isActive: boolean;
}
```

### MOQCard Overlay
```typescript
interface MOQCardProps {
  postId: string;
  current: number;
  target: number;
  onVote: () => void;
  onShop: () => void;
  isVisible: boolean;
}
```

### StoryTeaser
```typescript
interface StoryTeaserProps {
  story: Story;
  onPress: () => void;
  isSeen: boolean;
  isActive: boolean;
}
```

---

## Gesture Mapping

### S0 (Initial View) Gestures
| Gesture | Action | Target | Feedback |
|---------|--------|--------|----------|
| **Swipe Up** | Enter S1 | PostCard | Smooth transition |
| **Tap Center** | Enter S1 | PostCard | Immediate transition |
| **Tap Story** | Open Story | StoryBar | Navigate to story viewer |
| **Tap Profile** | Open Profile | StoryBar | Navigate to profile |
| **Pull Down** | Refresh | PostCard | Pull-to-refresh animation |

### S1 (Feed View) Gestures
| Gesture | Action | Target | Feedback |
|---------|--------|--------|----------|
| **Swipe Up** | Next Post | PostCard | Smooth scroll |
| **Swipe Down** | Previous Post | PostCard | Smooth scroll |
| **Swipe Left** | Profile | PostCard | Navigate to creator |
| **Swipe Right** | Back to S0 | PostCard | Return to initial |
| **Double Tap** | Like | PostCard | Heart burst animation |
| **Single Tap** | Mute/Unmute | Video | Mute icon overlay |
| **Long Press** | Quick Actions | PostCard | Action sheet |
| **Pinch** | Enter S2 | PostCard | Zoom transition |

### S2 (Detail View) Gestures
| Gesture | Action | Target | Feedback |
|---------|--------|--------|----------|
| **Swipe Left** | Profile | Media | Navigate to creator |
| **Swipe Right** | Back to S1 | Media | Return to feed |
| **Double Tap** | Like | Media | Heart burst animation |
| **Single Tap** | Exit S2 | Media | Return to S1 |
| **Long Press** | Quick Actions | Media | Action sheet |
| **Pinch** | Zoom | Media | Scale content |

---

## Edge-to-Edge Rules

### Safe Area Usage
- **Status Bar:** Only for UI chrome (StoryBar, close buttons)
- **Content:** Full edge-to-edge for media
- **Bottom:** Tab bar area for engagement UI

### Rounded Corners
- **S0 PostCard:** 20px radius (top corners only)
- **S1 PostCard:** 20px radius (all corners)
- **S2 Media:** No rounded corners (fullscreen)
- **Overlays:** 24px radius (all corners)

### Z-Index Hierarchy
```
10000: Close buttons, exit overlays
1000:  Action sheets, modals
100:   Engagement UI, action buttons
50:    StoryBar, MiniStoryBar
10:    PostCard content
1:     Background elements
```

---

## Content Blend Rules

### Default Distribution
- **70%** Regular posts (user content)
- **10%** Challenge cards (F1-style)
- **10%** Designer promos (collections)
- **10%** Community wins (highlights)

### Tunable Parameters
```typescript
interface ContentBlendConfig {
  regularPosts: number;    // 0.7
  challenges: number;      // 0.1
  designerPromos: number;  // 0.1
  communityWins: number;   // 0.1
  maxConsecutive: number;  // 3
  minGap: number;         // 2
}
```

### Content Prioritization
1. **User Engagement:** Recent posts from followed users
2. **Trending Content:** High-performing posts
3. **Challenges:** Active challenges with rewards
4. **Designer Content:** Verified designer posts
5. **Community Highlights:** Featured user content

---

## Interaction States

### Loading States
- **Skeleton:** PostCard with shimmer effect
- **Buffering:** Video with loading indicator
- **Error:** Fallback image with retry button
- **Empty:** No content message with refresh

### Error States
- **Network Error:** Retry button with offline message
- **Content Error:** Fallback image with error message
- **Auth Error:** Login prompt with redirect
- **Server Error:** Generic error with support contact

### Success States
- **Like Success:** Heart animation + haptic
- **Follow Success:** Button state change + haptic
- **Comment Success:** Comment count update
- **Share Success:** Share sheet confirmation

---

## Accessibility Features

### Screen Reader Support
- **PostCard:** "Post by [username], [likes] likes, [comments] comments"
- **StoryBar:** "Story from [username], [seen/unseen]"
- **Actions:** "Like button, [count] likes"
- **Navigation:** "Swipe up for next post, swipe down for previous"

### Focus Management
- **Tab Order:** StoryBar → PostCard → Actions
- **Focus Indicators:** High contrast outlines
- **Skip Links:** Jump to main content
- **Announcements:** State changes announced

### Motor Accessibility
- **Tap Targets:** Minimum 44px × 44px
- **Gesture Alternatives:** Button alternatives for all gestures
- **Timing:** No time-based interactions
- **Error Prevention:** Confirmation for destructive actions

---

## Performance Considerations

### Memory Management
- **Unload Offscreen:** Remove videos >2 posts away
- **Image Optimization:** WebP format, multiple sizes
- **Video Quality:** Adaptive based on network
- **Cache Limits:** Max 50 posts in memory

### Rendering Optimization
- **Lazy Loading:** Load content on demand
- **Virtual Scrolling:** Only render visible posts
- **Image Preloading:** Next 2 posts prefetched
- **Animation Performance:** Use native driver

### Network Optimization
- **Prefetching:** Next 2 posts loaded in background
- **Compression:** Gzip for all API responses
- **CDN:** Images served from CDN
- **Caching:** Aggressive caching for static content

---

## Implementation Notes

### Gesture Conflicts
- **Resolution:** Gesture priority system
- **Fallbacks:** Button alternatives for all gestures
- **Testing:** Comprehensive gesture testing
- **Documentation:** Clear gesture documentation

### State Management
- **Centralized:** Zustand store for feed state
- **Persistence:** Local storage for user preferences
- **Sync:** Real-time updates for engagement
- **Offline:** Queue actions for when online

### Testing Strategy
- **Unit Tests:** Individual component testing
- **Integration Tests:** Gesture flow testing
- **E2E Tests:** Complete user journey testing
- **Performance Tests:** Load and stress testing

