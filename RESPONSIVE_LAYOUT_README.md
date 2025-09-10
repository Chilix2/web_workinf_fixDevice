# 🎯 Responsive Layout System

## Overview
This document describes the new responsive layout system implemented for the home feed and how to apply it to other tabs for consistent screen division across the app.

## 📱 Layout Structure

### Screen Division (excluding home navigation bar):
- **1/3 (33.33%)**: Story bar container - responsive to screen size
- **2/3 (66.67%)**: Content area - with TikTok-style scroll behavior
- **Home navigation bar**: Fixed at bottom (78px height)

### Key Features:
- ✅ **Responsive Design**: Adapts to different screen sizes
- ✅ **Pure TikTok Scroll Behavior**: Story bar slides up and disappears when scrolling down
- ✅ **Maintains Current Styling**: All story bar styling (corner radius, spacing, etc.) preserved
- ✅ **Reusable System**: Can be implemented across different tabs
- ✅ **Smooth Animations**: Proper timing and easing for professional feel

## 🚀 Implementation

### 1. Import the Hook
```typescript
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
```

### 2. Use the Hook
```typescript
const { storyBarHeight, contentHeight, postHeight } = useResponsiveLayout();
```

### 3. Apply to Components
```typescript
// Story Bar Container
<View style={{ height: storyBarHeight }}>
  <StoryBar />
</View>

// Content Area
<View style={{ height: contentHeight }}>
  <FlatList />
</View>
```

## 📋 Complete Example

### Home Tab Implementation
```typescript
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';

export default function HomePage() {
  const { storyBarHeight, contentHeight, postHeight } = useResponsiveLayout();
  
  return (
    <View style={styles.container}>
      {/* Story Bar - 1/3 of available screen height */}
      <Animated.View style={[styles.storyBarContainer, { height: storyBarHeight }]}>
        <StoryBar />
      </Animated.View>
      
      {/* Content Area - 2/3 of available screen height */}
      <Animated.View style={[styles.contentContainer, { height: contentHeight }]}>
        <FlatList
          data={posts}
          renderItem={renderPost}
          getItemLayout={(_, index) => ({
            length: postHeight,
            offset: postHeight * index,
            index,
          })}
          snapToInterval={postHeight}
        />
      </Animated.View>
    </View>
  );
}
```

### Community Tab Implementation
```typescript
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';

export default function CommunityScreen() {
  const { storyBarHeight, contentHeight } = useResponsiveLayout();
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Story Bar - 1/3 of available screen height */}
      <View style={{ height: storyBarHeight }}>
        <StoryBar />
      </View>
      
      {/* Content Area - 2/3 of available screen height */}
      <View style={{ height: contentHeight }}>
        <CommunityPage />
      </View>
    </SafeAreaView>
  );
}
```

## 🎨 Pure TikTok-Style Scroll Behavior

### Implementation Details:
- **Scroll Threshold**: 20px down triggers story bar hiding
- **Animation Duration**: 400ms for content slide, 300ms for opacity
- **Story Bar Behavior**: Slides up and fades out when scrolling down
- **Return Behavior**: Reappears when scrolling back to top
- **No Fullscreen State**: Pure scroll-based animation without state management

### Code Example:
```typescript
onScroll={(event) => {
  const offsetY = event.nativeEvent.contentOffset.y;
  
  // Hide story bar when scrolling down
  if (offsetY > 20) {
    contentTranslateY.value = withTiming(-storyBarHeight, { duration: 400 });
    storyBarOpacity.value = withTiming(0, { duration: 300 });
  }
  
  // Show story bar when scrolling to top
  if (offsetY <= 0) {
    contentTranslateY.value = withTiming(0, { duration: 400 });
    storyBarOpacity.value = withTiming(1, { duration: 300 });
  }
}}
```

## 🔧 Customization

### Adjusting Ratios
Modify the `useResponsiveLayout` hook to change the division:

```typescript
// Current: 1/3 story, 2/3 content
const storyHeight = Math.floor(screenHeight / 3);
const contentHeight = Math.floor(screenHeight * 2 / 3);

// Custom: 1/4 story, 3/4 content
const storyHeight = Math.floor(screenHeight / 4);
const contentHeight = Math.floor(screenHeight * 3 / 4);
```

### Animation Timing
Adjust the animation durations for different feels:

```typescript
// Fast animations
contentTranslateY.value = withTiming(-storyBarHeight, { duration: 200 });
storyBarOpacity.value = withTiming(0, { duration: 150 });

// Slow animations
contentTranslateY.value = withTiming(-storyBarHeight, { duration: 600 });
storyBarOpacity.value = withTiming(0, { duration: 500 });
```

## 📱 Responsive Behavior

### Screen Size Adaptation:
- **Portrait Mode**: Standard 1/3 + 2/3 division
- **Landscape Mode**: Automatically adjusts to new dimensions
- **Tablet Mode**: Scales proportionally to larger screens
- **Dynamic Updates**: Responds to screen rotation and size changes

### Safe Area Handling:
- **Top Safe Area**: Included in calculations
- **Bottom Safe Area**: Excluded (handled by navigation bar)
- **Side Safe Areas**: Automatically handled by width calculations

## 🎯 Best Practices

### 1. Always Use the Hook
```typescript
// ✅ Good
const { storyBarHeight, contentHeight } = useResponsiveLayout();

// ❌ Bad
const storyHeight = Math.floor(height / 3);
```

### 2. Apply Heights Consistently
```typescript
// ✅ Good
<View style={{ height: storyBarHeight }}>
<View style={{ height: contentHeight }}>

// ❌ Bad
<View style={{ flex: 1 }}>
<View style={{ flex: 2 }}>
```

### 3. Handle Scroll Behavior
```typescript
// ✅ Good - TikTok-style behavior
onScroll={(event) => {
  const offsetY = event.nativeEvent.contentOffset.y;
  if (offsetY > 20) hideStoryBar();
  if (offsetY <= 0) showStoryBar();
}}

// ❌ Bad - No scroll behavior
// Missing onScroll handler
```

## 🐛 Troubleshooting

### Common Issues:

#### 1. Story Bar Not Hiding
- Check if `storyBarOpacity` is properly animated
- Verify scroll threshold (20px) is being met
- Ensure scroll event handler is properly configured

#### 2. Layout Not Responsive
- Verify `useResponsiveLayout` hook is imported and used
- Check if screen dimensions are updating correctly
- Ensure heights are applied as inline styles

#### 3. Animations Not Smooth
- Adjust animation durations (400ms for content, 300ms for opacity)
- Check if `withTiming` is properly configured
- Verify animation values are being updated correctly

### Debug Steps:
1. Console log the layout values: `console.log({ storyBarHeight, contentHeight, postHeight })`
2. Check screen dimensions: `console.log(Dimensions.get('window'))`
3. Verify scroll offset: `console.log('Scroll offset:', offsetY)`
4. Monitor animation values: `console.log('Animation values:', { contentTranslateY: contentTranslateY.value, storyBarOpacity: storyBarOpacity.value })`

## 🔄 Migration Guide

### From Old Layout:
```typescript
// Old way
const STORY_BAR_HEIGHT = Math.floor(height / 3) - 20;
const POST_HEIGHT = height;

// New way
const { storyBarHeight, contentHeight, postHeight } = useResponsiveLayout();
```

### Update Styles:
```typescript
// Old way
storyBarContainer: { height: STORY_BAR_HEIGHT }
contentContainer: { flex: 1 }

// New way
storyBarContainer: { /* height applied inline */ }
contentContainer: { /* height applied inline */ }
```

## 📚 Additional Resources

- **Hook Location**: `hooks/useResponsiveLayout.ts`
- **Home Implementation**: `app/(tabs)/home.tsx`
- **Story Bar Component**: `components/ui/StoryBar.tsx`
- **Theme System**: `constants/themes.ts`

---

**🎉 The responsive layout system is now ready to use across all tabs for consistent, professional UI behavior!**
