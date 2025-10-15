# StoryBar Debug Color Guide

## Purpose
This file documents the debug colors applied to the StoryBar component to help identify which elements are causing visual issues (like black bars blocking touches).

## Color Legend

### Component Hierarchy (Outside to Inside)

1. **🔴 RED** - `container` (Main StoryBar container)
   - Path: `Reanimated.View` with `styles.container`
   - This is the outermost container that wraps everything

2. **🟣 PURPLE** - `header` (Header area with "Yours", notification bell, profile icon)
   - Path: `View` with `styles.header`
   - Contains the top navigation elements

3. **🟢 GREEN** - `scrollViewStyle` (FlatList itself)
   - Path: `FlatList` with `style={styles.scrollViewStyle}`
   - The scrollable list container

4. **🔵 BLUE** - `scrollContent` (FlatList contentContainerStyle)
   - Path: `FlatList` with `contentContainerStyle={styles.scrollContent}`
   - The container that wraps all story items

5. **🟡 YELLOW** - `storyItemContainer` (Individual story container)
   - Path: `View` with `styles.storyItemContainer`
   - Each story's outer container (including padding and spacing)

6. **🟣 MAGENTA** - `storyItemContent` (Story content wrapper)
   - Path: `View` with `styles.storyItemContent`
   - Wraps the avatar and username areas

7. **🔵 CYAN** - `avatarTouchArea` (Avatar touch area)
   - Path: `TouchableOpacity` with `styles.avatarTouchArea`
   - The touchable area around the avatar

8. **🟠 ORANGE** - `usernameTouchArea` (Username touch area)
   - Path: `TouchableOpacity` with `styles.usernameTouchArea`
   - The touchable area around the username

## Debug Instructions

### How to Use These Colors:

1. **Run the app** and navigate to the home screen
2. **Observe the story bar** - you should see multiple colored overlays
3. **Scroll horizontally** through the stories
4. **Look for any color appearing as a "black bar"** or blocking touches

### What to Look For:

- **If you see a specific color blocking the bottom half** when scrolling:
  - That color identifies the problematic component
  - Check that component's `minHeight`, `height`, `paddingVertical`, or `marginBottom`
  
- **If colors extend beyond expected bounds**:
  - Check `overflow` property (should be 'visible' for parent containers)
  - Check if `position: 'absolute'` is accidentally set

- **If touch areas don't respond**:
  - The colored overlays show which component might be capturing touches
  - Check `zIndex` or `elevation` properties
  - Verify `pointerEvents` is not set to 'none'

### Common Issues:

1. **BLUE (scrollContent) extends too far down** 
   - The FlatList's contentContainerStyle has extra padding/height
   
2. **YELLOW (storyItemContainer) creates bars**
   - Individual story containers have `minHeight: 120` which might be too tall
   
3. **MAGENTA (storyItemContent) blocks touches**
   - The content wrapper shouldn't have a fixed background - should be transparent

## Reverting to Production

Once debugging is complete, change all `rgba(...)` colors back to:
- Main `container`: `'#000000'` (solid black)
- All nested components: `'transparent'`

### Quick Revert Script:
```bash
# In StoryBar.tsx, replace:
# - rgba(255, 0, 0, 0.3) → #000000 (container)
# - rgba(128, 0, 128, 0.3) → transparent (header)
# - rgba(0, 255, 0, 0.3) → transparent (scrollViewStyle)
# - rgba(0, 0, 255, 0.3) → transparent (scrollContent)
# - rgba(255, 255, 0, 0.3) → transparent (storyItemContainer)
# - rgba(255, 0, 255, 0.3) → transparent (storyItemContent)
# - rgba(0, 255, 255, 0.3) → transparent (avatarTouchArea)
# - rgba(255, 165, 0, 0.3) → transparent (usernameTouchArea)
```

## Current Status
- **Date**: October 15, 2025
- **Status**: Debug colors enabled
- **Purpose**: Identify which component creates black bar during horizontal scrolling
- **Next Step**: Once issue identified, revert colors to production values

## Notes
- All colors use `rgba` with `0.3` alpha (30% opacity) so you can see overlapping layers
- The original black background is only needed on the main `container`
- All nested components should be transparent to avoid creating visual artifacts

